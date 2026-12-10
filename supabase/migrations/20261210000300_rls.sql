-- =====================================================================
-- ObraMap · Migración 3: Row Level Security por rol
-- Roles: anónimo, usuario Básico, Plus, Premium, relevador (pendiente /
-- habilitado), administrador y super administrador.
-- Las reglas finas (qué columnas puede cambiar cada uno) están en los
-- triggers de la migración 2.
-- =====================================================================

-- Activar RLS en todas las tablas de public
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Catálogos: lectura pública, escritura de administradores
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['provincias', 'departamentos', 'tipos_obra', 'etapas', 'motivos_rechazo',
                           'profesiones', 'planes', 'configuracion', 'textos_legales', 'versiones_legales',
                           'tandas_moderacion'] loop
    execute format('create policy "%s: lectura" on public.%I for select to anon, authenticated using (true)', t, t);
    execute format('create policy "%s: admin escribe" on public.%I for all to authenticated using (public.es_admin()) with check (public.es_admin())', t, t);
  end loop;
end $$;

create policy "historial_valores: admin" on public.historial_valores
  for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "historial_precios_planes: admin" on public.historial_precios_planes
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------------------------------------------------------------------
-- Perfiles y datos de cuenta
-- ---------------------------------------------------------------------
create policy "perfiles: ver el propio o admin" on public.perfiles
  for select to authenticated using (id = auth.uid() or public.es_admin());
create policy "perfiles: editar el propio o admin" on public.perfiles
  for update to authenticated using (id = auth.uid() or public.es_admin())
  with check (id = auth.uid() or public.es_admin());
create policy "perfiles: borrar solo super admin" on public.perfiles
  for delete to authenticated using (public.es_super_admin());

create policy "relevadores: ver el propio o admin" on public.relevadores
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "relevadores: editar el propio o admin" on public.relevadores
  for update to authenticated using (perfil_id = auth.uid() or public.es_admin())
  with check (perfil_id = auth.uid() or public.es_admin());
create policy "relevadores: admin crea y borra" on public.relevadores
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

do $$
declare t text;
begin
  foreach t in array array['profesionales', 'empresas', 'organismos'] loop
    execute format('create policy "%s: ver el propio o admin" on public.%I for select to authenticated using (perfil_id = auth.uid() or public.es_admin())', t, t);
    execute format('create policy "%s: crear el propio" on public.%I for insert to authenticated with check (perfil_id = auth.uid() or public.es_admin())', t, t);
    execute format('create policy "%s: editar el propio o admin" on public.%I for update to authenticated using (perfil_id = auth.uid() or public.es_admin()) with check (perfil_id = auth.uid() or public.es_admin())', t, t);
    execute format('create policy "%s: admin borra" on public.%I for delete to authenticated using (public.es_admin())', t, t);
  end loop;
end $$;

create policy "verificaciones: ver la propia o admin" on public.verificaciones
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "verificaciones: pedir la propia" on public.verificaciones
  for insert to authenticated with check (perfil_id = auth.uid() and estado = 'pendiente');
create policy "verificaciones: admin resuelve" on public.verificaciones
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "documentos_verificacion: ver propios o admin" on public.documentos_verificacion
  for select to authenticated using (public.es_admin() or exists (
    select 1 from public.verificaciones v where v.id = verificacion_id and v.perfil_id = auth.uid()));
create policy "documentos_verificacion: subir propios" on public.documentos_verificacion
  for insert to authenticated with check (exists (
    select 1 from public.verificaciones v where v.id = verificacion_id and v.perfil_id = auth.uid()
      and v.estado in ('pendiente', 'esperando')));
create policy "documentos_verificacion: admin borra" on public.documentos_verificacion
  for delete to authenticated using (public.es_admin());

-- ---------------------------------------------------------------------
-- Obras, avances y fotos
-- ---------------------------------------------------------------------
-- Lectura de la tabla completa (ficha completa). El mapa básico y el
-- mapa del relevador usan las vistas v_obras_publicas y v_obras_relevador.
create policy "obras: ficha completa Plus/Premium" on public.obras
  for select to authenticated using (estado = 'aprobada' and not oculta and public.tiene_plan_pago());
create policy "obras: el relevador ve las suyas" on public.obras
  for select to authenticated using (relevador_id = auth.uid());
create policy "obras: la empresa ve las reclamadas" on public.obras
  for select to authenticated using (empresa_id = auth.uid());
create policy "obras: admin ve todo" on public.obras
  for select to authenticated using (public.es_admin());

create policy "obras: relevador habilitado carga" on public.obras
  for insert to authenticated with check (
    (relevador_id = auth.uid() and public.es_relevador_habilitado()) or public.es_admin());
create policy "obras: editar (relevador, empresa o admin)" on public.obras
  for update to authenticated
  using ((relevador_id = auth.uid() and estado = 'pendiente') or empresa_id = auth.uid() or public.es_admin())
  with check ((relevador_id = auth.uid()) or empresa_id = auth.uid() or public.es_admin());
create policy "obras: borrar pendiente propia o admin" on public.obras
  for delete to authenticated using ((relevador_id = auth.uid() and estado = 'pendiente') or public.es_admin());

create policy "avances: bitácora Plus/Premium" on public.avances
  for select to authenticated using (estado = 'aprobada' and public.tiene_plan_pago()
    and exists (select 1 from public.obras o where o.id = obra_id and o.estado = 'aprobada' and not o.oculta));
create policy "avances: el relevador ve los suyos" on public.avances
  for select to authenticated using (relevador_id = auth.uid());
create policy "avances: admin ve todo" on public.avances
  for select to authenticated using (public.es_admin());
create policy "avances: relevador habilitado carga" on public.avances
  for insert to authenticated with check (
    (relevador_id = auth.uid() and public.es_relevador_habilitado()) or public.es_admin());
create policy "avances: relevador edita pendientes o admin" on public.avances
  for update to authenticated using ((relevador_id = auth.uid() and estado = 'pendiente') or public.es_admin())
  with check (relevador_id = auth.uid() or public.es_admin());
create policy "avances: borrar pendiente propio o admin" on public.avances
  for delete to authenticated using ((relevador_id = auth.uid() and estado = 'pendiente') or public.es_admin());

create policy "fotos: Plus/Premium ven las vigentes de obras aprobadas" on public.fotos
  for select to authenticated using (visible and reemplazada_por is null and public.tiene_plan_pago()
    and exists (select 1 from public.obras o where o.id = obra_id and o.estado = 'aprobada' and not o.oculta)
    and (avance_id is null or exists (select 1 from public.avances a where a.id = avance_id and a.estado = 'aprobada')));
create policy "fotos: quien las subió" on public.fotos
  for select to authenticated using (subida_por = auth.uid());
create policy "fotos: admin ve todas las versiones" on public.fotos
  for select to authenticated using (public.es_admin());
create policy "fotos: relevador habilitado sube" on public.fotos
  for insert to authenticated with check (
    (subida_por = auth.uid() and public.es_relevador_habilitado()) or public.es_admin());
create policy "fotos: relevador reemplaza mientras está pendiente o admin" on public.fotos
  for update to authenticated using (public.es_admin() or (subida_por = auth.uid() and (
    (avance_id is null and exists (select 1 from public.obras o
       where o.id = obra_id and o.relevador_id = auth.uid() and o.estado = 'pendiente'))
    or (avance_id is not null and exists (select 1 from public.avances a
       where a.id = avance_id and a.relevador_id = auth.uid() and a.estado = 'pendiente')))))
  with check (public.es_admin() or subida_por = auth.uid());
create policy "fotos: solo admin borra" on public.fotos
  for delete to authenticated using (public.es_admin());

create policy "liquidaciones: ver la propia o admin" on public.liquidaciones
  for select to authenticated using (relevador_id = auth.uid() or public.es_admin());
create policy "liquidaciones: admin escribe" on public.liquidaciones
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------------------------------------------------------------------
-- Portal
-- ---------------------------------------------------------------------
create policy "favoritos: los propios" on public.favoritos
  for all to authenticated using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());

create policy "alertas: ver y borrar las propias" on public.alertas
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "alertas: crear con Plus/Premium" on public.alertas
  for insert to authenticated with check (perfil_id = auth.uid() and public.tiene_plan_pago());
create policy "alertas: editar con Plus/Premium" on public.alertas
  for update to authenticated using (perfil_id = auth.uid())
  with check (perfil_id = auth.uid() and public.tiene_plan_pago());
create policy "alertas: borrar las propias" on public.alertas
  for delete to authenticated using (perfil_id = auth.uid());

-- Suscripciones y pagos: los escribe el webhook de pagos (service_role)
-- o un administrador; el usuario solo los lee.
create policy "suscripciones: ver la propia o admin" on public.suscripciones
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "suscripciones: admin escribe" on public.suscripciones
  for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "pagos: ver los propios o admin" on public.pagos
  for select to authenticated using (public.es_admin() or exists (
    select 1 from public.suscripciones s where s.id = suscripcion_id and s.perfil_id = auth.uid()));
create policy "pagos: admin escribe" on public.pagos
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Reclamos: solo Premium. Pedidos de retiro: cualquiera, con o sin cuenta.
create policy "solicitudes: reclamo Premium" on public.solicitudes
  for insert to authenticated with check (clase = 'reclamo' and perfil_id = auth.uid()
    and public.plan_actual() = 'premium' and estado = 'nueva');
create policy "solicitudes: retiro con cuenta" on public.solicitudes
  for insert to authenticated with check (clase = 'retiro' and perfil_id = auth.uid() and estado = 'nueva');
create policy "solicitudes: retiro sin cuenta" on public.solicitudes
  for insert to anon with check (clase = 'retiro' and perfil_id is null and estado = 'nueva');
create policy "solicitudes: ver las propias o admin" on public.solicitudes
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "solicitudes: admin resuelve" on public.solicitudes
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "solicitud_adjuntos: ver propios o admin" on public.solicitud_adjuntos
  for select to authenticated using (public.es_admin() or exists (
    select 1 from public.solicitudes s where s.id = solicitud_id and s.perfil_id = auth.uid()));
create policy "solicitud_adjuntos: subir a la propia" on public.solicitud_adjuntos
  for insert to authenticated with check (exists (
    select 1 from public.solicitudes s where s.id = solicitud_id and s.perfil_id = auth.uid()));

create policy "notas_internas: admin" on public.notas_internas
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "meta_ads: pedir con Plus/Premium" on public.solicitudes_meta_ads
  for insert to authenticated with check (perfil_id = auth.uid() and public.tiene_plan_pago() and estado = 'nueva');
create policy "meta_ads: ver las propias o admin" on public.solicitudes_meta_ads
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "meta_ads: admin gestiona" on public.solicitudes_meta_ads
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "destacados: pedir con Premium" on public.destacados
  for insert to authenticated with check (perfil_id = auth.uid() and public.plan_actual() = 'premium'
    and estado = 'solicitud');
create policy "destacados: ver los propios o admin" on public.destacados
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "destacados: editar la solicitud propia" on public.destacados
  for update to authenticated using (perfil_id = auth.uid() and estado = 'solicitud')
  with check (perfil_id = auth.uid() and estado = 'solicitud');
create policy "destacados: admin gestiona" on public.destacados
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------------------------------------------------------------------
-- Legales, actividad y avisos
-- ---------------------------------------------------------------------
create policy "aceptaciones: las propias" on public.aceptaciones_legales
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "aceptaciones: aceptar" on public.aceptaciones_legales
  for insert to authenticated with check (perfil_id = auth.uid());

create policy "actividad: admin" on public.actividad
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "avisos: ver los propios" on public.avisos
  for select to authenticated using (perfil_id = auth.uid() or public.es_admin());
create policy "avisos: marcar leído" on public.avisos
  for update to authenticated using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
create policy "avisos: admin crea" on public.avisos
  for insert to authenticated with check (public.es_admin());

-- ---------------------------------------------------------------------
-- Permisos de vistas y funciones
-- ---------------------------------------------------------------------
revoke all on public.v_obras_publicas, public.v_obras_relevador, public.v_directorio,
              public.v_destacados_activos, public.v_observatorio_basico from anon, authenticated;
grant select on public.v_obras_publicas, public.v_directorio, public.v_destacados_activos,
                public.v_observatorio_basico to anon, authenticated;
grant select on public.v_obras_relevador to authenticated;

revoke execute on function public.generar_liquidaciones(date) from public, anon;
revoke execute on function public.sumarme_como_relevador(text, integer) from public, anon;
revoke execute on function public.reemplazar_foto(uuid, text, text) from public, anon;
revoke execute on function public.obras_cercanas(double precision, double precision, integer) from public, anon;
grant execute on function public.generar_liquidaciones(date) to authenticated;
grant execute on function public.sumarme_como_relevador(text, integer) to authenticated;
grant execute on function public.reemplazar_foto(uuid, text, text) to authenticated;
grant execute on function public.obras_cercanas(double precision, double precision, integer) to authenticated;
