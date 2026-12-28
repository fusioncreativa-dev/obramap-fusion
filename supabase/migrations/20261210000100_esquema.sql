-- =====================================================================
-- ObraMap · Migración 1: esquema (tipos, tablas, índices)
-- Fuente: lib/data.ts de app-movil, portal-web y admin-web + documento
-- de funcionalidades (decisiones al 04/12/2026).
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos (enums). Las listas que edita el administrador (tipos de obra,
-- etapas, motivos, profesiones) NO son enums: son tablas de catálogo.
-- ---------------------------------------------------------------------
create type public.rol_admin           as enum ('super_admin', 'admin');
create type public.estado_admin        as enum ('activo', 'invitado', 'suspendido');
create type public.tipo_cuenta         as enum ('publico', 'profesional', 'empresa', 'organismo');
create type public.estado_cuenta       as enum ('activo', 'verificacion', 'bloqueado');
create type public.proveedor_login     as enum ('email', 'google');
create type public.estado_relevador    as enum ('pendiente', 'habilitado', 'suspendido', 'bloqueado');
create type public.plan_id             as enum ('basico', 'plus', 'premium');
create type public.estado_suscripcion  as enum ('pendiente', 'activa', 'cancela', 'cancelada', 'vencida');
create type public.estado_pago         as enum ('pagado', 'rechazado', 'pendiente', 'reintegrado');
create type public.estado_moderacion   as enum ('pendiente', 'aprobada', 'rechazada', 'duplicada');
create type public.cartel_obra         as enum ('tecnico', 'comercial', 'ambos', 'ninguno');
create type public.grupo_etapa         as enum ('proximas', 'construccion', 'finalizadas');
create type public.estado_verificacion as enum ('pendiente', 'esperando', 'aprobado', 'rechazado');
create type public.clase_solicitud     as enum ('reclamo', 'retiro');
create type public.estado_solicitud    as enum ('nueva', 'gestion', 'aceptada', 'rechazada');
create type public.estado_ads          as enum ('nueva', 'cotizada', 'curso', 'terminada', 'descartada');
create type public.estado_destacado    as enum ('solicitud', 'programado', 'activo', 'finalizado', 'rechazado');
create type public.estado_liquidacion  as enum ('abierta', 'cerrada', 'pagada');
create type public.ambito_motivo       as enum ('obra', 'registro');

-- ---------------------------------------------------------------------
-- Utilidad: actualizado_en automático
-- ---------------------------------------------------------------------
create or replace function public.tg_actualizado_en()
returns trigger language plpgsql as $$
begin
  new.actualizado_en := now();
  return new;
end $$;

-- =====================================================================
-- CATÁLOGOS (Administrador web › Listas, Valores, Planes)
-- =====================================================================
create table public.provincias (
  id      smallint generated always as identity primary key,
  nombre  text not null unique,
  activa  boolean not null default false   -- se empieza por Mendoza
);

create table public.departamentos (
  id            integer generated always as identity primary key,
  provincia_id  smallint not null references public.provincias(id),
  nombre        text not null,
  unique (provincia_id, nombre)
);

create table public.tipos_obra (
  id               smallint generated always as identity primary key,
  nombre           text not null unique,
  activo           boolean not null default true,
  orden            smallint not null default 0,
  -- Valor que cobra el relevador por una obra aprobada de este tipo (ARS).
  valor_relevador  integer not null default 0 check (valor_relevador >= 0),
  creado_en        timestamptz not null default now()
);

create table public.etapas (
  id         smallint generated always as identity primary key,
  nombre     text not null unique,
  -- El orden importa: un avance solo puede ir a una etapa con orden mayor.
  -- 'Desconocido' usa orden 0.
  orden      smallint not null unique,
  grupo      public.grupo_etapa not null,
  activo     boolean not null default true
);

create table public.motivos_rechazo (
  id      smallint generated always as identity primary key,
  ambito  public.ambito_motivo not null,
  nombre  text not null,
  activo  boolean not null default true,
  orden   smallint not null default 0,
  unique (ambito, nombre)
);

create table public.profesiones (
  id      smallint generated always as identity primary key,
  nombre  text not null unique,
  activo  boolean not null default true,
  orden   smallint not null default 0
);

-- Precios de los planes (editables; rigen desde el siguiente cobro).
create table public.planes (
  id              public.plan_id primary key,
  nombre          text not null,
  precio_mensual  integer not null check (precio_mensual >= 0),  -- ARS
  beneficios      text[] not null default '{}',
  actualizado_en  timestamptz not null default now()
);

create table public.historial_precios_planes (
  id              bigint generated always as identity primary key,
  plan            public.plan_id not null references public.planes(id),
  precio_anterior integer,
  precio_nuevo    integer not null,
  rige_desde      date not null,
  cambiado_por    uuid,
  creado_en       timestamptz not null default now()
);

-- Parámetros generales (clave/valor). Ver migración de datos iniciales.
create table public.configuracion (
  clave           text primary key,
  valor           jsonb not null,
  descripcion     text,
  actualizado_en  timestamptz not null default now(),
  actualizado_por uuid
);

create table public.historial_valores (
  id         bigint generated always as identity primary key,
  cambio     text not null,               -- "Edificio: $5.000 → $6.000"
  rige_desde date not null,
  cambiado_por uuid,
  creado_en  timestamptz not null default now()
);

-- =====================================================================
-- CUENTAS
-- =====================================================================
-- Un perfil por usuario de Supabase Auth (portal, app y administrador).
create table public.perfiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  nombre           text not null default '',
  email            text not null,
  telefono         text,
  tipo_cuenta      public.tipo_cuenta not null default 'publico',
  estado           public.estado_cuenta not null default 'activo',
  motivo_bloqueo   text,
  proveedor        public.proveedor_login not null default 'email',
  departamento_id  integer references public.departamentos(id),   -- zona
  avatar_path      text,
  -- Administración (null = no es administrador)
  rol_admin        public.rol_admin,
  estado_admin     public.estado_admin,
  -- Relevador es un rol adicional de la cuenta (ver tabla relevadores)
  es_relevador     boolean not null default false,
  ultima_conexion  timestamptz,
  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now(),
  constraint admin_coherente check ((rol_admin is null) = (estado_admin is null))
);
create index perfiles_tipo_idx on public.perfiles (tipo_cuenta);
create index perfiles_admin_idx on public.perfiles (rol_admin) where rol_admin is not null;
create trigger perfiles_actualizado before update on public.perfiles
  for each row execute function public.tg_actualizado_en();

-- Datos propios del relevador (se registra desde la app; carga obras
-- solo cuando un administrador lo habilita).
create table public.relevadores (
  perfil_id        uuid primary key references public.perfiles(id) on delete cascade,
  alias_cobro      text not null,          -- alias o CBU para transferencias
  departamento_id  integer references public.departamentos(id),
  estado           public.estado_relevador not null default 'pendiente',
  motivo_bloqueo   text,
  habilitado_por   uuid references public.perfiles(id),
  habilitado_en    timestamptz,
  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now()
);
create trigger relevadores_actualizado before update on public.relevadores
  for each row execute function public.tg_actualizado_en();

create table public.profesionales (
  perfil_id              uuid primary key references public.perfiles(id) on delete cascade,
  profesion_id           smallint not null references public.profesiones(id),
  titulo                 text,
  matricula              text not null,
  colegio                text,
  vencimiento_matricula  date,
  especialidades         text[] not null default '{}',
  zonas                  integer[] not null default '{}',   -- ids de departamentos
  web                    text,
  whatsapp               text,             -- visible en perfil verificado (Plus/Premium)
  descripcion            text,
  verificado             boolean not null default false,
  actualizado_en         timestamptz not null default now()
);
create trigger profesionales_actualizado before update on public.profesionales
  for each row execute function public.tg_actualizado_en();

create table public.empresas (
  perfil_id         uuid primary key references public.perfiles(id) on delete cascade,
  razon_social      text not null,
  nombre_comercial  text,
  cargo             text,                 -- cargo de quien registra
  cuit              text,
  web               text,
  whatsapp          text,
  descripcion       text,
  logo_path         text,
  verificada        boolean not null default false,
  actualizado_en    timestamptz not null default now()
);
create trigger empresas_actualizado before update on public.empresas
  for each row execute function public.tg_actualizado_en();

-- Organismos: siempre figuran en el directorio, sin importar el plan.
create table public.organismos (
  perfil_id           uuid primary key references public.perfiles(id) on delete cascade,
  nombre              text not null,
  tipo_organismo      text,               -- municipio, colegio, ente, etc.
  nivel               text,               -- municipal, provincial, nacional
  email_institucional text,
  web                 text,
  descripcion         text,
  verificado          boolean not null default false,
  actualizado_en      timestamptz not null default now()
);
create trigger organismos_actualizado before update on public.organismos
  for each row execute function public.tg_actualizado_en();

-- Verificación de profesionales, empresas y organismos (plazo 7 días).
create table public.verificaciones (
  id               uuid primary key default gen_random_uuid(),
  codigo           text unique,           -- V-118 (lo pone un trigger)
  perfil_id        uuid not null references public.perfiles(id) on delete cascade,
  tipo_cuenta      public.tipo_cuenta not null check (tipo_cuenta <> 'publico'),
  estado           public.estado_verificacion not null default 'pendiente',
  motivo_id        smallint references public.motivos_rechazo(id),
  motivo_texto     text,
  nota_interna     text,
  vence_respuesta  date not null default (current_date + 7),
  revisado_por     uuid references public.perfiles(id),
  revisado_en      timestamptz,
  creado_en        timestamptz not null default now()
);
create index verificaciones_estado_idx on public.verificaciones (estado, creado_en);
create index verificaciones_perfil_idx on public.verificaciones (perfil_id);

create table public.documentos_verificacion (
  id               uuid primary key default gen_random_uuid(),
  verificacion_id  uuid not null references public.verificaciones(id) on delete cascade,
  storage_path     text not null,        -- bucket documentos-verificacion
  nombre           text not null,
  etiqueta         text,                 -- "Constancia de matrícula"
  mime             text,
  bytes            integer,
  creado_en        timestamptz not null default now()
);

-- =====================================================================
-- OBRAS, AVANCES Y FOTOS
-- =====================================================================
create sequence public.obra_codigo_seq start 1050;

-- Revisión cada 15 días: cada tanda agrupa lo que se resolvió en ese lapso.
create table public.tandas_moderacion (
  id       integer generated always as identity primary key,
  desde    date not null,
  hasta    date not null,
  cerrada  boolean not null default false,
  unique (desde, hasta),
  check (hasta >= desde)
);

create table public.obras (
  id                   uuid primary key default gen_random_uuid(),
  codigo               text unique,           -- OB-1050, se asigna al aprobar
  -- Id generado en el teléfono: hace idempotente la sincronización sin conexión.
  id_local             uuid not null default gen_random_uuid(),
  relevador_id         uuid not null references public.perfiles(id),
  tipo_obra_id         smallint not null references public.tipos_obra(id),
  etapa_id             smallint not null references public.etapas(id),
  cartel               public.cartel_obra not null default 'ninguno',
  direccion            text not null,
  provincia_id         smallint not null references public.provincias(id),
  departamento_id      integer references public.departamentos(id),
  localidad            text,
  lat                  double precision not null check (lat between -90 and 90),
  lng                  double precision not null check (lng between -180 and 180),
  precision_gps_m      real,
  nota                 text,                  -- observaciones del relevador
  -- Datos que se ven en la ficha completa (Plus/Premium)
  profesional_texto    text,                  -- tal como figura en el cartel
  empresa_texto        text,
  profesional_id       uuid references public.perfiles(id),
  empresa_id           uuid references public.perfiles(id),  -- empresa que la reclamó
  info_comercial       jsonb,                 -- cargada por la empresa (Premium)
  -- Moderación
  estado               public.estado_moderacion not null default 'pendiente',
  motivo_id            smallint references public.motivos_rechazo(id),
  motivo_texto         text,                  -- visible para el relevador
  duplicada_de         uuid references public.obras(id),
  revisada_por         uuid references public.perfiles(id),
  revisada_en          timestamptz,
  tanda_id             integer references public.tandas_moderacion(id),
  monto_relevador      integer,               -- se congela al aprobar
  -- Visibilidad: una obra Finalizada sigue visible hasta que se oculta a mano
  oculta               boolean not null default false,
  oculta_motivo        text,
  -- Sin conexión
  cargada_sin_conexion boolean not null default false,
  registrada_en        timestamptz not null default now(),   -- hora del teléfono
  sincronizada_en      timestamptz not null default now(),
  creado_en            timestamptz not null default now(),
  actualizado_en       timestamptz not null default now(),   -- alta o último avance aprobado
  unique (relevador_id, id_local)
);
create index obras_estado_idx     on public.obras (estado, creado_en);
create index obras_relevador_idx  on public.obras (relevador_id, creado_en desc);
create index obras_geo_idx        on public.obras (lat, lng);
create index obras_depto_idx      on public.obras (departamento_id) where estado = 'aprobada';
create index obras_tipo_etapa_idx on public.obras (tipo_obra_id, etapa_id) where estado = 'aprobada';
create trigger obras_actualizado_trg before update on public.obras
  for each row when (old.estado is distinct from new.estado
                     or old.etapa_id is distinct from new.etapa_id)
  execute function public.tg_actualizado_en();

-- Avances: registros propios. El avance inicial va incluido en la obra.
create table public.avances (
  id               uuid primary key default gen_random_uuid(),
  codigo           text unique,            -- A-311 (lo pone un trigger)
  id_local         uuid not null default gen_random_uuid(),
  obra_id          uuid not null references public.obras(id) on delete cascade,
  relevador_id     uuid not null references public.perfiles(id),
  etapa_anterior_id smallint not null references public.etapas(id),
  etapa_id         smallint not null references public.etapas(id),
  nota             text,
  lat              double precision,
  lng              double precision,
  estado           public.estado_moderacion not null default 'pendiente',
  motivo_id        smallint references public.motivos_rechazo(id),
  motivo_texto     text,
  revisada_por     uuid references public.perfiles(id),
  revisada_en      timestamptz,
  tanda_id         integer references public.tandas_moderacion(id),
  monto_relevador  integer,
  cargada_sin_conexion boolean not null default false,
  registrada_en    timestamptz not null default now(),
  creado_en        timestamptz not null default now(),
  unique (relevador_id, id_local)
);
create index avances_obra_idx   on public.avances (obra_id, creado_en desc);
create index avances_estado_idx on public.avances (estado, creado_en);
create index avances_relevador_idx on public.avances (relevador_id, creado_en desc);

-- Fotos con versiones: nunca se borran al reemplazar u ocultar.
-- Tope: 5 fotos vigentes por obra y 5 por avance (configuracion.max_fotos).
create table public.fotos (
  id              uuid primary key default gen_random_uuid(),
  obra_id         uuid not null references public.obras(id) on delete cascade,
  avance_id       uuid references public.avances(id) on delete cascade,
  storage_path    text not null unique,   -- bucket fotos-obras: {obra_id}/{id}.jpg
  miniatura_path  text,                   -- bucket fotos-miniaturas (pública)
  orden           smallint not null default 0,
  es_principal    boolean not null default false,
  visible         boolean not null default true,     -- el admin puede ocultarla
  reemplazada_por uuid references public.fotos(id),  -- versión anterior => no null
  ancho           integer,
  alto            integer,
  bytes           integer,
  subida_por      uuid not null references public.perfiles(id),
  subida_en       timestamptz not null default now(),
  nota            text                    -- p. ej. motivo de ocultamiento
);
create index fotos_obra_idx   on public.fotos (obra_id) where reemplazada_por is null;
create index fotos_avance_idx on public.fotos (avance_id) where avance_id is not null;
create unique index fotos_una_principal on public.fotos (obra_id)
  where es_principal and reemplazada_por is null and avance_id is null;

-- Liquidación a relevadores: corte mensual.
create table public.liquidaciones (
  id            uuid primary key default gen_random_uuid(),
  relevador_id  uuid not null references public.perfiles(id),
  periodo       date not null,          -- primer día del mes liquidado
  corte         date not null,
  cant_obras    integer not null default 0,
  cant_avances  integer not null default 0,
  total         integer not null default 0,   -- ARS
  estado        public.estado_liquidacion not null default 'abierta',
  pagar_antes   date,
  pagado_en     timestamptz,
  pagado_por    uuid references public.perfiles(id),
  comprobante   text,
  creado_en     timestamptz not null default now(),
  unique (relevador_id, periodo)
);

-- =====================================================================
-- PORTAL: favoritos, alertas, suscripciones
-- =====================================================================
create table public.favoritos (
  perfil_id  uuid not null references public.perfiles(id) on delete cascade,
  obra_id    uuid not null references public.obras(id) on delete cascade,
  creado_en  timestamptz not null default now(),
  primary key (perfil_id, obra_id)
);

-- Alertas por zona con filtros (Plus/Premium). Solo email, con cada publicación.
create table public.alertas (
  id               uuid primary key default gen_random_uuid(),
  perfil_id        uuid not null references public.perfiles(id) on delete cascade,
  nombre           text,
  departamento_ids integer[] not null default '{}',
  tipo_obra_ids    smallint[] not null default '{}',
  etapa_ids        smallint[] not null default '{}',
  activa           boolean not null default true,
  creado_en        timestamptz not null default now()
);
create index alertas_perfil_idx on public.alertas (perfil_id);

-- Suscripciones: se contratan solo desde el portal. Sin prorrateo.
create table public.suscripciones (
  id               uuid primary key default gen_random_uuid(),
  perfil_id        uuid not null references public.perfiles(id) on delete cascade,
  plan             public.plan_id not null check (plan <> 'basico'),
  estado           public.estado_suscripcion not null default 'pendiente',
  precio           integer not null,             -- precio vigente al cobrar
  desde            date not null default current_date,
  vigente_hasta    date,                         -- fin del período pagado
  proximo_cobro    date,
  proveedor        text not null default 'mercadopago',
  proveedor_ref    text unique,                  -- id de preapproval
  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now()
);
create unique index suscripcion_vigente_unica on public.suscripciones (perfil_id)
  where estado in ('pendiente', 'activa', 'cancela');
create trigger suscripciones_actualizado before update on public.suscripciones
  for each row execute function public.tg_actualizado_en();

create table public.pagos (
  id              uuid primary key default gen_random_uuid(),
  suscripcion_id  uuid not null references public.suscripciones(id) on delete cascade,
  fecha           timestamptz not null default now(),
  monto           integer not null,
  estado          public.estado_pago not null,
  proveedor_ref   text unique,
  recibo_path     text,               -- recibo digital (sin AFIP), bucket recibos
  creado_en       timestamptz not null default now()
);
create index pagos_suscripcion_idx on public.pagos (suscripcion_id, fecha desc);

-- =====================================================================
-- SOLICITUDES: reclamos de obra (Premium) y pedidos de retiro (portal)
-- =====================================================================
create table public.solicitudes (
  id           uuid primary key default gen_random_uuid(),
  codigo       text unique,             -- R-021 / P-013 (lo pone un trigger)
  clase        public.clase_solicitud not null,
  obra_id      uuid not null references public.obras(id) on delete cascade,
  perfil_id    uuid references public.perfiles(id),   -- null: retiro sin cuenta
  nombre       text not null,
  detalle      text,                    -- empresa y cargo / relación con la obra
  email        text not null,
  telefono     text,
  mensaje      text not null,
  estado       public.estado_solicitud not null default 'nueva',
  resolucion   text,                    -- visible para quien la envió
  resuelta_por uuid references public.perfiles(id),
  resuelta_en  timestamptz,
  creado_en    timestamptz not null default now()
);
create index solicitudes_clase_estado_idx on public.solicitudes (clase, estado, creado_en);

create table public.solicitud_adjuntos (
  id            uuid primary key default gen_random_uuid(),
  solicitud_id  uuid not null references public.solicitudes(id) on delete cascade,
  storage_path  text not null,          -- bucket adjuntos-solicitudes
  nombre        text not null,
  mime          text,
  bytes         integer,
  creado_en     timestamptz not null default now()
);

-- Notas internas del equipo (reclamos, retiros, Meta Ads, destacados).
create table public.notas_internas (
  id          bigint generated always as identity primary key,
  entidad     text not null check (entidad in ('solicitud', 'meta_ads', 'destacado', 'verificacion', 'perfil')),
  entidad_id  uuid not null,
  texto       text not null,
  autor_id    uuid not null references public.perfiles(id),
  creado_en   timestamptz not null default now()
);
create index notas_entidad_idx on public.notas_internas (entidad, entidad_id);

-- Meta Ads: formulario de solicitud (solo Plus y Premium). Se cotiza aparte.
create table public.solicitudes_meta_ads (
  id               uuid primary key default gen_random_uuid(),
  codigo           text unique,
  perfil_id        uuid not null references public.perfiles(id) on delete cascade,
  cliente          text not null,
  contacto         text not null,
  email            text not null,
  telefono         text,
  rubro            text,
  objetivo         text not null,
  duracion         text not null,
  tiene_videos     boolean not null default false,
  tiene_imagenes   boolean not null default false,
  desarrollo       text,
  descripcion      text not null,
  estado           public.estado_ads not null default 'nueva',
  cotizacion       integer,
  inicio           date,
  fin              date,
  creado_en        timestamptz not null default now()
);

-- Desarrollos destacados (Premium, 1 activo). Los activa un administrador.
create table public.destacados (
  id            uuid primary key default gen_random_uuid(),
  codigo        text unique,
  perfil_id     uuid not null references public.perfiles(id) on delete cascade,
  obra_id       uuid references public.obras(id) on delete set null,
  nombre        text not null,
  unidades      text,
  precio        text,
  entrega       text,
  detalle       text,
  imagen_path   text,                   -- bucket destacados (pública)
  comentario    text,
  estado        public.estado_destacado not null default 'solicitud',
  inicio        date,
  fin           date,
  vistas        integer not null default 0,
  contactos     integer not null default 0,
  creado_en     timestamptz not null default now()
);
create unique index destacado_activo_unico on public.destacados (perfil_id)
  where estado = 'activo';

-- =====================================================================
-- LEGALES Y ACTIVIDAD
-- =====================================================================
create table public.textos_legales (
  id      text primary key,          -- terminos, privacidad, consentimiento
  titulo  text not null,
  donde   text
);

create table public.versiones_legales (
  id             bigint generated always as identity primary key,
  texto_id       text not null references public.textos_legales(id) on delete cascade,
  version        text not null,
  contenido      text not null,
  publicado_en   timestamptz not null default now(),
  publicado_por  uuid references public.perfiles(id),
  unique (texto_id, version)
);

create table public.aceptaciones_legales (
  perfil_id    uuid not null references public.perfiles(id) on delete cascade,
  version_id   bigint not null references public.versiones_legales(id),
  aceptado_en  timestamptz not null default now(),
  primary key (perfil_id, version_id)
);

-- Registro de acciones del equipo (inicio del administrador).
create table public.actividad (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.perfiles(id),
  accion      text not null,           -- 'obra.aprobada', 'relevador.habilitado'…
  entidad     text,
  entidad_id  uuid,
  detalle     jsonb,
  creado_en   timestamptz not null default now()
);
create index actividad_fecha_idx on public.actividad (creado_en desc);

-- Avisos para el usuario (estado de su reclamo, verificación, obra rechazada).
create table public.avisos (
  id         bigint generated always as identity primary key,
  perfil_id  uuid not null references public.perfiles(id) on delete cascade,
  titulo     text not null,
  cuerpo     text,
  enlace     text,
  leido      boolean not null default false,
  creado_en  timestamptz not null default now()
);
create index avisos_perfil_idx on public.avisos (perfil_id, leido, creado_en desc);
