-- =====================================================================
-- ObraMap · Migración 2: funciones, reglas de negocio y vistas
-- =====================================================================

-- ---------------------------------------------------------------------
-- Ayudantes de rol. SECURITY DEFINER para que las políticas RLS puedan
-- consultarlos sin recursión. search_path vacío por seguridad.
-- ---------------------------------------------------------------------

-- true cuando quien ejecuta no es un usuario de la API (service_role,
-- postgres desde el editor SQL, migraciones, cron).
create or replace function public.es_sistema()
returns boolean language sql stable set search_path = '' as $$
  select current_user not in ('authenticated', 'anon');
$$;

create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol_admin is not null and estado_admin = 'activo'
  );
$$;

create or replace function public.es_super_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol_admin = 'super_admin' and estado_admin = 'activo'
  );
$$;

-- Tiene el rol relevador (pendiente o habilitado): puede ver el mapa de la app.
create or replace function public.es_relevador()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.relevadores r join public.perfiles p on p.id = r.perfil_id
    where r.perfil_id = auth.uid() and r.estado in ('pendiente', 'habilitado')
      and p.estado <> 'bloqueado'
  );
$$;

-- Habilitado por un administrador: puede cargar obras y avances.
create or replace function public.es_relevador_habilitado()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.relevadores r join public.perfiles p on p.id = r.perfil_id
    where r.perfil_id = auth.uid() and r.estado = 'habilitado' and p.estado <> 'bloqueado'
  );
$$;

-- Plan vigente de un usuario (por defecto, el que llama).
create or replace function public.plan_actual(uid uuid default auth.uid())
returns public.plan_id language sql stable security definer set search_path = '' as $$
  select coalesce((
    select s.plan from public.suscripciones s
    where s.perfil_id = uid
      and s.estado in ('activa', 'cancela')
      and (s.vigente_hasta is null or s.vigente_hasta >= current_date)
    order by case s.plan when 'premium' then 2 else 1 end desc
    limit 1
  ), 'basico'::public.plan_id);
$$;

create or replace function public.tiene_plan_pago()
returns boolean language sql stable set search_path = '' as $$
  select auth.uid() is not null and public.plan_actual() in ('plus', 'premium');
$$;

create or replace function public.config_int(p_clave text, p_defecto integer)
returns integer language sql stable security definer set search_path = '' as $$
  select coalesce((select (valor #>> '{}')::integer from public.configuracion where clave = p_clave), p_defecto);
$$;

-- ---------------------------------------------------------------------
-- Alta de usuario: crea el perfil (y el relevador, si se registró desde
-- la app). La app manda en options.data:
--   { "nombre": "...", "telefono": "...", "registro": "relevador",
--     "alias_cobro": "...", "departamento_id": 5 }
-- El portal manda { "nombre": "...", "tipo_cuenta": "profesional" }.
-- ---------------------------------------------------------------------
create or replace function public.tg_nuevo_usuario()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_tipo public.tipo_cuenta := 'publico';
  v_depto integer;
begin
  if meta ? 'tipo_cuenta' and meta->>'tipo_cuenta' in ('profesional', 'empresa', 'organismo') then
    v_tipo := (meta->>'tipo_cuenta')::public.tipo_cuenta;
  end if;
  if meta->>'departamento_id' ~ '^\d+$' then
    v_depto := (meta->>'departamento_id')::integer;
    if not exists (select 1 from public.departamentos where id = v_depto) then v_depto := null; end if;
  end if;

  insert into public.perfiles (id, email, nombre, telefono, tipo_cuenta, estado, proveedor, departamento_id)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(meta->>'nombre', meta->>'full_name', meta->>'name', ''),
    meta->>'telefono',
    v_tipo,
    (case when v_tipo = 'publico' then 'activo' else 'verificacion' end)::public.estado_cuenta,
    (case when coalesce(new.raw_app_meta_data->>'provider', 'email') = 'google' then 'google' else 'email' end)::public.proveedor_login,
    v_depto
  );

  if meta->>'registro' = 'relevador' then
    insert into public.relevadores (perfil_id, alias_cobro, departamento_id)
    values (new.id, coalesce(nullif(meta->>'alias_cobro', ''), 'sin cargar'), v_depto);
    update public.perfiles set es_relevador = true where id = new.id;
  end if;
  return new;
end $$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.tg_nuevo_usuario();

-- Si un usuario se suma como relevador desde la app con una cuenta existente.
create or replace function public.sumarme_como_relevador(p_alias_cobro text, p_departamento_id integer default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Necesitás iniciar sesión'; end if;
  insert into public.relevadores (perfil_id, alias_cobro, departamento_id)
  values (auth.uid(), p_alias_cobro, p_departamento_id)
  on conflict (perfil_id) do update set alias_cobro = excluded.alias_cobro,
    departamento_id = coalesce(excluded.departamento_id, public.relevadores.departamento_id);
  update public.perfiles set es_relevador = true where id = auth.uid();
end $$;

-- ---------------------------------------------------------------------
-- Campos protegidos: lo que un usuario común no puede tocar aunque la
-- política RLS le permita editar su fila.
-- ---------------------------------------------------------------------
create or replace function public.tg_proteger_perfil()
returns trigger language plpgsql set search_path = '' as $$
begin
  if public.es_sistema() then return new; end if;
  if (new.rol_admin is distinct from old.rol_admin or new.estado_admin is distinct from old.estado_admin)
     and not public.es_super_admin() then
    raise exception 'Solo el super administrador puede crear o cambiar administradores';
  end if;
  if not public.es_admin() then
    if new.estado is distinct from old.estado or new.motivo_bloqueo is distinct from old.motivo_bloqueo
       or new.es_relevador is distinct from old.es_relevador or new.email is distinct from old.email
       or new.tipo_cuenta is distinct from old.tipo_cuenta or new.id is distinct from old.id then
      raise exception 'No podés modificar ese dato de tu cuenta';
    end if;
  end if;
  return new;
end $$;
create trigger perfiles_proteger before update on public.perfiles
  for each row execute function public.tg_proteger_perfil();

create or replace function public.tg_proteger_relevador()
returns trigger language plpgsql set search_path = '' as $$
begin
  if public.es_sistema() or public.es_admin() then
    if new.estado = 'habilitado' and old.estado is distinct from 'habilitado' then
      new.habilitado_por := auth.uid();
      new.habilitado_en := now();
    end if;
    return new;
  end if;
  if new.estado is distinct from old.estado or new.motivo_bloqueo is distinct from old.motivo_bloqueo
     or new.habilitado_por is distinct from old.habilitado_por or new.habilitado_en is distinct from old.habilitado_en then
    raise exception 'Solo un administrador puede habilitar, suspender o bloquear relevadores';
  end if;
  return new;
end $$;
create trigger relevadores_proteger before update on public.relevadores
  for each row execute function public.tg_proteger_relevador();

create or replace function public.tg_proteger_ficha_publica()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- verificado/verificada solo lo cambia un administrador
  if public.es_sistema() or public.es_admin() then return new; end if;
  if tg_op = 'INSERT' then
    if to_jsonb(new) ? 'verificado' then new := jsonb_populate_record(new, '{"verificado": false}'); end if;
    if to_jsonb(new) ? 'verificada' then new := jsonb_populate_record(new, '{"verificada": false}'); end if;
  elsif (to_jsonb(new)->'verificado') is distinct from (to_jsonb(old)->'verificado')
     or (to_jsonb(new)->'verificada') is distinct from (to_jsonb(old)->'verificada') then
    raise exception 'La verificación la resuelve un administrador';
  end if;
  return new;
end $$;
create trigger profesionales_proteger before insert or update on public.profesionales
  for each row execute function public.tg_proteger_ficha_publica();
create trigger empresas_proteger before insert or update on public.empresas
  for each row execute function public.tg_proteger_ficha_publica();
create trigger organismos_proteger before insert or update on public.organismos
  for each row execute function public.tg_proteger_ficha_publica();

-- ---------------------------------------------------------------------
-- Códigos legibles (V-118, A-311, R-021, P-013, M-007, D-010)
-- ---------------------------------------------------------------------
create sequence public.verificacion_codigo_seq start 100;
create sequence public.avance_codigo_seq start 300;
create sequence public.reclamo_codigo_seq start 20;
create sequence public.retiro_codigo_seq start 10;
create sequence public.meta_ads_codigo_seq start 1;
create sequence public.destacado_codigo_seq start 10;

create or replace function public.tg_codigo()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.codigo is null then
    new.codigo := case tg_table_name
      when 'verificaciones' then 'V-' || lpad(nextval('public.verificacion_codigo_seq')::text, 3, '0')
      when 'avances' then 'A-' || lpad(nextval('public.avance_codigo_seq')::text, 3, '0')
      when 'solicitudes' then
        case when to_jsonb(new)->>'clase' = 'reclamo' then 'R-' || lpad(nextval('public.reclamo_codigo_seq')::text, 3, '0')
             else 'P-' || lpad(nextval('public.retiro_codigo_seq')::text, 3, '0') end
      when 'solicitudes_meta_ads' then 'M-' || lpad(nextval('public.meta_ads_codigo_seq')::text, 3, '0')
      when 'destacados' then 'D-' || lpad(nextval('public.destacado_codigo_seq')::text, 3, '0')
    end;
  end if;
  return new;
end $$;
create trigger verificaciones_codigo before insert on public.verificaciones for each row execute function public.tg_codigo();
create trigger avances_codigo before insert on public.avances for each row execute function public.tg_codigo();
create trigger solicitudes_codigo before insert on public.solicitudes for each row execute function public.tg_codigo();
create trigger meta_ads_codigo before insert on public.solicitudes_meta_ads for each row execute function public.tg_codigo();
create trigger destacados_codigo before insert on public.destacados for each row execute function public.tg_codigo();

-- ---------------------------------------------------------------------
-- Obras: alta por relevador y moderación por administrador
-- ---------------------------------------------------------------------
create or replace function public.tg_obra_guardar()
returns trigger language plpgsql set search_path = '' as $$
declare
  es_staff boolean := public.es_sistema() or public.es_admin();
begin
  if tg_op = 'INSERT' then
    if not es_staff then
      -- El relevador solo puede crear obras propias y pendientes.
      new.relevador_id := auth.uid();
      new.estado := 'pendiente';
      new.codigo := null; new.motivo_id := null; new.motivo_texto := null;
      new.duplicada_de := null; new.revisada_por := null; new.revisada_en := null;
      new.monto_relevador := null; new.oculta := false; new.oculta_motivo := null;
      new.profesional_id := null; new.empresa_id := null; new.info_comercial := null;
      new.tanda_id := null;
      new.sincronizada_en := now();
    end if;
    return new;
  end if;

  -- UPDATE
  if not es_staff then
    -- Empresa que reclamó la obra: solo puede editar la info comercial.
    if old.empresa_id = auth.uid() and old.relevador_id <> auth.uid() then
      if (to_jsonb(new) - 'info_comercial') <> (to_jsonb(old) - 'info_comercial') then
        raise exception 'Solo podés editar la información comercial de la obra';
      end if;
      return new;
    end if;
    -- Relevador: solo mientras está pendiente y sin tocar la moderación.
    if old.estado <> 'pendiente' then
      raise exception 'La obra ya fue revisada y no se puede editar';
    end if;
    if new.estado is distinct from old.estado or new.codigo is distinct from old.codigo
       or new.relevador_id is distinct from old.relevador_id or new.monto_relevador is distinct from old.monto_relevador
       or new.oculta is distinct from old.oculta or new.revisada_por is distinct from old.revisada_por
       or new.duplicada_de is distinct from old.duplicada_de or new.empresa_id is distinct from old.empresa_id
       or new.profesional_id is distinct from old.profesional_id or new.info_comercial is distinct from old.info_comercial
       or new.motivo_id is distinct from old.motivo_id or new.motivo_texto is distinct from old.motivo_texto
       or new.tanda_id is distinct from old.tanda_id then
      raise exception 'No podés modificar la moderación de la obra';
    end if;
    return new;
  end if;

  -- Administrador resolviendo la moderación
  if new.estado is distinct from old.estado and new.estado <> 'pendiente' then
    new.revisada_por := coalesce(auth.uid(), new.revisada_por);
    new.revisada_en := now();
    new.tanda_id := coalesce(new.tanda_id, (
      select id from public.tandas_moderacion where current_date between desde and hasta order by desde desc limit 1));
    if new.estado = 'aprobada' then
      if new.codigo is null then
        new.codigo := 'OB-' || nextval('public.obra_codigo_seq');
      end if;
      if new.monto_relevador is null then
        select valor_relevador into new.monto_relevador from public.tipos_obra where id = new.tipo_obra_id;
      end if;
    elsif new.estado = 'rechazada' and new.motivo_id is null and coalesce(new.motivo_texto, '') = '' then
      raise exception 'Para rechazar una obra cargá un motivo';
    elsif new.estado = 'duplicada' and new.duplicada_de is null then
      raise exception 'Indicá de qué obra es duplicada';
    end if;
  end if;
  return new;
end $$;
create trigger obras_guardar before insert or update on public.obras
  for each row execute function public.tg_obra_guardar();

-- ---------------------------------------------------------------------
-- Avances: etapa posterior a la actual; al aprobarse actualiza la obra.
-- ---------------------------------------------------------------------
-- Esquema no expuesto por la API: funciones internas que no deben poder
-- llamarse como RPC.
create schema if not exists privado;
grant usage on schema privado to authenticated;

create or replace function privado.obra_para_avance(p_obra_id uuid)
returns setof public.obras language sql stable security definer set search_path = '' as $$
  select * from public.obras where id = p_obra_id;
$$;
revoke execute on function privado.obra_para_avance(uuid) from public, anon;
grant execute on function privado.obra_para_avance(uuid) to authenticated;

create or replace function public.tg_avance_guardar()
returns trigger language plpgsql set search_path = '' as $$
declare
  es_staff boolean := public.es_sistema() or public.es_admin();
  v_obra public.obras;
  orden_actual smallint;
  orden_nuevo smallint;
begin
  -- Lectura sin RLS: el relevador puede no tener acceso a la ficha completa.
  select * into v_obra from privado.obra_para_avance(new.obra_id);
  if v_obra.id is null then raise exception 'La obra no existe'; end if;

  if tg_op = 'INSERT' then
    if v_obra.estado <> 'aprobada' then
      raise exception 'Solo se cargan avances sobre obras aprobadas';
    end if;
    new.etapa_anterior_id := v_obra.etapa_id;
    if not es_staff then
      new.relevador_id := auth.uid();
      new.estado := 'pendiente';
      new.motivo_id := null; new.motivo_texto := null; new.revisada_por := null;
      new.revisada_en := null; new.monto_relevador := null; new.tanda_id := null;
    end if;
    select orden into orden_actual from public.etapas where id = new.etapa_anterior_id;
    select orden into orden_nuevo from public.etapas where id = new.etapa_id;
    if orden_nuevo = 0 or (orden_actual > 0 and orden_nuevo <= orden_actual) then
      raise exception 'El avance tiene que ser una etapa posterior a la actual';
    end if;
    return new;
  end if;

  if not es_staff then
    if old.estado <> 'pendiente' then raise exception 'El avance ya fue revisado'; end if;
    if new.estado is distinct from old.estado or new.monto_relevador is distinct from old.monto_relevador
       or new.relevador_id is distinct from old.relevador_id or new.obra_id is distinct from old.obra_id
       or new.etapa_anterior_id is distinct from old.etapa_anterior_id
       or new.revisada_por is distinct from old.revisada_por or new.tanda_id is distinct from old.tanda_id
       or new.motivo_id is distinct from old.motivo_id or new.motivo_texto is distinct from old.motivo_texto then
      raise exception 'No podés modificar la moderación del avance';
    end if;
    return new;
  end if;

  if new.estado is distinct from old.estado and new.estado <> 'pendiente' then
    new.revisada_por := coalesce(auth.uid(), new.revisada_por);
    new.revisada_en := now();
    new.tanda_id := coalesce(new.tanda_id, (
      select id from public.tandas_moderacion where current_date between desde and hasta order by desde desc limit 1));
    if new.estado = 'aprobada' then
      new.monto_relevador := coalesce(new.monto_relevador, public.config_int('valor_avance', 0));
    elsif new.estado = 'rechazada' and new.motivo_id is null and coalesce(new.motivo_texto, '') = '' then
      raise exception 'Para rechazar un avance cargá un motivo';
    end if;
  end if;
  return new;
end $$;
create trigger avances_guardar before insert or update on public.avances
  for each row execute function public.tg_avance_guardar();

create or replace function public.tg_avance_aprobado()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.estado = 'aprobada' and old.estado is distinct from 'aprobada' then
    update public.obras set etapa_id = new.etapa_id where id = new.obra_id;
  end if;
  return new;
end $$;
create trigger avances_aprobado after update on public.avances
  for each row execute function public.tg_avance_aprobado();

-- ---------------------------------------------------------------------
-- Fotos: tope por obra/avance; reemplazo solo hasta la aprobación.
-- ---------------------------------------------------------------------
create or replace function public.tg_foto_guardar()
returns trigger language plpgsql set search_path = '' as $$
declare
  es_staff boolean := public.es_sistema() or public.es_admin();
  v_max integer := public.config_int('max_fotos', 5);
  v_vigentes integer;
  v_estado public.estado_moderacion;
begin
  if tg_op = 'INSERT' then
    if not es_staff then
      new.subida_por := auth.uid();
      if new.avance_id is null then
        select estado into v_estado from public.obras where id = new.obra_id and relevador_id = auth.uid();
      else
        select estado into v_estado from public.avances where id = new.avance_id and relevador_id = auth.uid() and obra_id = new.obra_id;
      end if;
      if v_estado is distinct from 'pendiente' then
        raise exception 'Solo podés subir fotos a tus cargas pendientes de revisión';
      end if;
    end if;
    select count(*) into v_vigentes from public.fotos
      where obra_id = new.obra_id and avance_id is not distinct from new.avance_id
        and reemplazada_por is null and visible;
    if v_vigentes >= v_max then
      raise exception 'Máximo % fotos por obra o avance', v_max;
    end if;
    return new;
  end if;

  if not es_staff then
    if new.visible is distinct from old.visible then
      raise exception 'Solo un administrador puede ocultar fotos';
    end if;
    if new.storage_path is distinct from old.storage_path or new.obra_id is distinct from old.obra_id
       or new.subida_por is distinct from old.subida_por then
      raise exception 'Para cambiar una foto subí una nueva versión';
    end if;
  end if;
  return new;
end $$;
create trigger fotos_guardar before insert or update on public.fotos
  for each row execute function public.tg_foto_guardar();

-- Reemplazar una foto: crea la versión nueva y marca la anterior.
create or replace function public.reemplazar_foto(p_foto_id uuid, p_storage_path text, p_miniatura_path text default null)
returns uuid language plpgsql set search_path = '' as $$
declare
  v_vieja public.fotos;
  v_nueva uuid := gen_random_uuid();
begin
  select * into v_vieja from public.fotos where id = p_foto_id and reemplazada_por is null;
  if v_vieja.id is null then raise exception 'La foto no existe o ya fue reemplazada'; end if;
  -- Libera el lugar en el tope antes de insertar la nueva (marca provisoria).
  update public.fotos set reemplazada_por = p_foto_id, es_principal = false where id = p_foto_id;
  insert into public.fotos (id, obra_id, avance_id, storage_path, miniatura_path, orden, es_principal, subida_por)
  values (v_nueva, v_vieja.obra_id, v_vieja.avance_id, p_storage_path, p_miniatura_path, v_vieja.orden, false, auth.uid());
  update public.fotos set reemplazada_por = v_nueva where id = p_foto_id;
  if v_vieja.es_principal then update public.fotos set es_principal = true where id = v_nueva; end if;
  return v_nueva;
end $$;

-- ---------------------------------------------------------------------
-- Aviso de obra cercana (radio en metros, por defecto configuracion.radio_cercana_m)
-- Haversine sobre lat/lng con prefiltro por caja (usa obras_geo_idx).
-- ---------------------------------------------------------------------
create or replace function public.distancia_m(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable set search_path = '' as $$
  select 2 * 6371000 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)));
$$;

create or replace function public.obras_cercanas(p_lat double precision, p_lng double precision, p_radio_m integer default null)
returns table (id uuid, codigo text, direccion text, tipo text, etapa text, estado public.estado_moderacion, distancia_m double precision)
language sql stable security definer set search_path = '' as $$
  with r as (select coalesce(p_radio_m, public.config_int('radio_cercana_m', 50))::double precision as m)
  select o.id, o.codigo, o.direccion, t.nombre, e.nombre, o.estado,
         public.distancia_m(p_lat, p_lng, o.lat, o.lng)
  from public.obras o
  join public.tipos_obra t on t.id = o.tipo_obra_id
  join public.etapas e on e.id = o.etapa_id
  cross join r
  where (public.es_relevador() or public.es_admin())
    and o.estado in ('aprobada', 'pendiente') and not o.oculta
    and o.lat between p_lat - r.m / 111000.0 and p_lat + r.m / 111000.0
    and o.lng between p_lng - r.m / (111000.0 * cos(radians(p_lat))) and p_lng + r.m / (111000.0 * cos(radians(p_lat)))
    and public.distancia_m(p_lat, p_lng, o.lat, o.lng) <= r.m
  order by 7;
$$;

-- ---------------------------------------------------------------------
-- Liquidación mensual a relevadores (la corre un administrador)
-- ---------------------------------------------------------------------
create or replace function public.generar_liquidaciones(p_periodo date)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_desde date := date_trunc('month', p_periodo)::date;
  v_hasta date := (date_trunc('month', p_periodo) + interval '1 month - 1 day')::date;
  n integer;
begin
  if auth.uid() is not null and not public.es_admin() then raise exception 'Solo administradores'; end if;
  insert into public.liquidaciones (relevador_id, periodo, corte, cant_obras, cant_avances, total, pagar_antes)
  select rel, v_desde, v_hasta, sum(o), sum(a), sum(monto), v_hasta + 10
  from (
    select relevador_id rel, 1 o, 0 a, coalesce(monto_relevador, 0) monto from public.obras
      where estado = 'aprobada' and revisada_en::date between v_desde and v_hasta
    union all
    select relevador_id, 0, 1, coalesce(monto_relevador, 0) from public.avances
      where estado = 'aprobada' and revisada_en::date between v_desde and v_hasta
  ) x group by rel
  on conflict (relevador_id, periodo) do update
    set cant_obras = excluded.cant_obras, cant_avances = excluded.cant_avances, total = excluded.total
    where public.liquidaciones.estado = 'abierta';
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------
-- Precios de planes: guarda historial (rigen desde el siguiente cobro).
-- ---------------------------------------------------------------------
create or replace function public.tg_plan_precio()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.precio_mensual is distinct from old.precio_mensual then
    insert into public.historial_precios_planes (plan, precio_anterior, precio_nuevo, rige_desde, cambiado_por)
    values (new.id, old.precio_mensual, new.precio_mensual, current_date, auth.uid());
    new.actualizado_en := now();
  end if;
  return new;
end $$;
create trigger planes_precio before update on public.planes
  for each row execute function public.tg_plan_precio();

-- ---------------------------------------------------------------------
-- Verificación aprobada: marca la ficha y activa la cuenta.
-- ---------------------------------------------------------------------
create or replace function public.tg_verificacion_resuelta()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.estado is distinct from old.estado and new.estado in ('aprobado', 'rechazado') then
    new.revisado_por := coalesce(auth.uid(), new.revisado_por);
    new.revisado_en := now();
    if new.estado = 'rechazado' and new.motivo_id is null and coalesce(new.motivo_texto, '') = '' then
      raise exception 'Para rechazar cargá un motivo';
    end if;
    if new.estado = 'aprobado' then
      update public.profesionales set verificado = true where perfil_id = new.perfil_id;
      update public.empresas set verificada = true where perfil_id = new.perfil_id;
      update public.organismos set verificado = true where perfil_id = new.perfil_id;
      update public.perfiles set estado = 'activo' where id = new.perfil_id and estado = 'verificacion';
    end if;
  end if;
  return new;
end $$;
create trigger verificaciones_resuelta before update on public.verificaciones
  for each row execute function public.tg_verificacion_resuelta();

-- Reclamo aceptado: la obra queda asociada a la empresa.
create or replace function public.tg_solicitud_resuelta()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.estado is distinct from old.estado and new.estado in ('aceptada', 'rechazada') then
    new.resuelta_por := coalesce(auth.uid(), new.resuelta_por);
    new.resuelta_en := now();
    if new.clase = 'reclamo' and new.estado = 'aceptada' and new.perfil_id is not null then
      update public.obras set empresa_id = new.perfil_id where id = new.obra_id;
    end if;
    if new.perfil_id is not null then
      insert into public.avisos (perfil_id, titulo, cuerpo)
      values (new.perfil_id,
              case new.clase when 'reclamo' then 'Tu reclamo ' else 'Tu pedido de retiro ' end
                || coalesce(new.codigo, '') || case new.estado when 'aceptada' then ' fue aprobado' else ' fue rechazado' end,
              new.resolucion);
    end if;
  end if;
  return new;
end $$;
create trigger solicitudes_resuelta before update on public.solicitudes
  for each row execute function public.tg_solicitud_resuelta();

-- =====================================================================
-- VISTAS PÚBLICAS (exponen solo columnas permitidas)
-- Son security definer a propósito: filtran por rol en el WHERE y así
-- no hace falta abrir la tabla obras completa a todos.
-- =====================================================================

-- Mapa y ficha básica del portal (cualquiera, incluso sin cuenta).
create view public.v_obras_publicas with (security_barrier = true) as
select o.id, o.codigo, t.nombre as tipo, o.tipo_obra_id, e.nombre as etapa, o.etapa_id, e.grupo,
       o.direccion, d.nombre as departamento, o.departamento_id, o.localidad, pr.nombre as provincia,
       o.lat, o.lng, o.cartel, o.actualizado_en,
       (select f.miniatura_path from public.fotos f
         where f.obra_id = o.id and f.es_principal and f.visible and f.reemplazada_por is null limit 1) as miniatura_path,
       (select count(*) from public.fotos f
         where f.obra_id = o.id and f.avance_id is null and f.visible and f.reemplazada_por is null)::int as cantidad_fotos
from public.obras o
join public.tipos_obra t on t.id = o.tipo_obra_id
join public.etapas e on e.id = o.etapa_id
join public.provincias pr on pr.id = o.provincia_id
left join public.departamentos d on d.id = o.departamento_id
where o.estado = 'aprobada' and not o.oculta;

-- Mapa de la app del relevador: aprobadas y en revisión, sin fotos
-- completas, sin profesional, empresa ni quién la cargó (salvo "mía").
create view public.v_obras_relevador with (security_barrier = true) as
select o.id, o.codigo, t.nombre as tipo, e.nombre as etapa, o.etapa_id, e.grupo, o.estado,
       o.direccion, d.nombre as departamento, o.localidad, o.lat, o.lng, o.actualizado_en,
       (o.relevador_id = auth.uid()) as mia,
       case when o.estado = 'aprobada' then
         (select f.miniatura_path from public.fotos f
           where f.obra_id = o.id and f.es_principal and f.visible and f.reemplazada_por is null limit 1)
       end as miniatura_path
from public.obras o
join public.tipos_obra t on t.id = o.tipo_obra_id
join public.etapas e on e.id = o.etapa_id
left join public.departamentos d on d.id = o.departamento_id
where o.estado in ('aprobada', 'pendiente') and not o.oculta
  and (public.es_relevador() or public.es_admin());

-- Directorio del portal: profesionales y empresas verificados y organismos.
-- El WhatsApp se muestra solo si quien figura tiene plan Plus o Premium.
create view public.v_directorio with (security_barrier = true) as
select p.id, 'profesional'::public.tipo_cuenta as tipo, p.nombre, pf.nombre as rubro, pr.titulo,
       pr.matricula, pr.vencimiento_matricula, pr.especialidades, pr.zonas, pr.web,
       case when public.plan_actual(p.id) in ('plus', 'premium') then pr.whatsapp end as whatsapp,
       pr.descripcion, p.avatar_path as imagen_path, p.departamento_id, public.plan_actual(p.id) as plan
from public.perfiles p
join public.profesionales pr on pr.perfil_id = p.id
join public.profesiones pf on pf.id = pr.profesion_id
where pr.verificado and p.estado = 'activo'
  and (pr.vencimiento_matricula is null or pr.vencimiento_matricula >= current_date)
union all
select p.id, 'empresa', coalesce(e.nombre_comercial, e.razon_social), 'Empresa desarrolladora', null,
       null, null, '{}', '{}', e.web,
       case when public.plan_actual(p.id) in ('plus', 'premium') then e.whatsapp end,
       e.descripcion, e.logo_path, p.departamento_id, public.plan_actual(p.id)
from public.perfiles p join public.empresas e on e.perfil_id = p.id
where e.verificada and p.estado = 'activo'
union all
select p.id, 'organismo', o.nombre, coalesce(o.tipo_organismo, 'Organismo'), null,
       null, null, '{}', '{}', o.web, null, o.descripcion, p.avatar_path, p.departamento_id, public.plan_actual(p.id)
from public.perfiles p join public.organismos o on o.perfil_id = p.id
where o.verificado and p.estado = 'activo';

-- Destacados vigentes (se muestran como "Patrocinado").
create view public.v_destacados_activos with (security_barrier = true) as
select d.id, d.obra_id, d.nombre, coalesce(e.nombre_comercial, e.razon_social, p.nombre) as empresa,
       d.unidades, d.precio, d.entrega, d.detalle, d.imagen_path, d.inicio, d.fin,
       o.direccion, o.localidad, dep.nombre as departamento, t.nombre as tipo, et.nombre as etapa
from public.destacados d
join public.perfiles p on p.id = d.perfil_id
left join public.empresas e on e.perfil_id = d.perfil_id
left join public.obras o on o.id = d.obra_id
left join public.departamentos dep on dep.id = o.departamento_id
left join public.tipos_obra t on t.id = o.tipo_obra_id
left join public.etapas et on et.id = o.etapa_id
where d.estado = 'activo' and (d.fin is null or d.fin >= current_date);

-- Indicadores del observatorio (los dos que ve Básico).
create view public.v_observatorio_basico as
select count(*)::int as obras_activas,
       count(*) filter (where creado_en >= date_trunc('month', now()))::int as nuevas_mes,
       count(distinct departamento_id)::int as departamentos
from public.obras where estado = 'aprobada' and not oculta;
