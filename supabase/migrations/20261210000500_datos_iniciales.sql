-- =====================================================================
-- ObraMap · Migración 5: datos iniciales (catálogos y parámetros)
-- Van en una migración (no en seed.sql) porque también hacen falta en
-- producción. Todo se puede editar después desde el administrador web.
-- =====================================================================

insert into public.provincias (nombre, activa) values
  ('Mendoza', true), ('Buenos Aires', false), ('Catamarca', false), ('Chaco', false), ('Chubut', false),
  ('Ciudad Autónoma de Buenos Aires', false), ('Córdoba', false), ('Corrientes', false), ('Entre Ríos', false),
  ('Formosa', false), ('Jujuy', false), ('La Pampa', false), ('La Rioja', false), ('Misiones', false),
  ('Neuquén', false), ('Río Negro', false), ('Salta', false), ('San Juan', false), ('San Luis', false),
  ('Santa Cruz', false), ('Santa Fe', false), ('Santiago del Estero', false),
  ('Tierra del Fuego, Antártida e Islas del Atlántico Sur', false), ('Tucumán', false);

insert into public.departamentos (provincia_id, nombre)
select (select id from public.provincias where nombre = 'Mendoza'), d
from unnest(array['Capital', 'General Alvear', 'Godoy Cruz', 'Guaymallén', 'Junín', 'La Paz', 'Las Heras',
  'Lavalle', 'Luján de Cuyo', 'Maipú', 'Malargüe', 'Rivadavia', 'San Carlos', 'San Martín',
  'San Rafael', 'Santa Rosa', 'Tunuyán', 'Tupungato']) as d;

insert into public.tipos_obra (nombre, orden, valor_relevador) values
  ('Casa', 1, 2500), ('Edificio', 2, 6000), ('Dúplex', 3, 3000), ('PH', 4, 3000),
  ('Complejo de departamentos', 5, 6000), ('Barrio abierto', 6, 5000), ('Barrio cerrado', 7, 5000),
  ('Complejo comercial', 8, 5000), ('Local comercial', 9, 3500), ('Desconocido', 10, 1500);

insert into public.etapas (nombre, orden, grupo) values
  ('Desconocido', 0, 'construccion'),
  ('Terreno preparado', 1, 'proximas'), ('Excavación', 2, 'proximas'),
  ('Cimientos', 3, 'construccion'), ('Estructura', 4, 'construccion'),
  ('Mampostería', 5, 'construccion'), ('Terminaciones', 6, 'construccion'),
  ('Finalizada', 7, 'finalizadas');

insert into public.motivos_rechazo (ambito, nombre, orden) values
  ('obra', 'Fotos borrosas o insuficientes', 1),
  ('obra', 'La ubicación no coincide con las fotos', 2),
  ('obra', 'No es una obra en construcción', 3),
  ('obra', 'Datos incompletos o incorrectos', 4),
  ('obra', 'Fotos de internet o de terceros', 5),
  ('obra', 'Otro motivo', 6),
  ('registro', 'La matrícula no figura en el padrón', 1),
  ('registro', 'La documentación no es legible', 2),
  ('registro', 'Los datos no coinciden con la documentación', 3),
  ('registro', 'CUIT inválido o no corresponde a la empresa', 4),
  ('registro', 'No acredita representar al organismo', 5),
  ('registro', 'Otro motivo', 6);

insert into public.profesiones (nombre, orden) values
  ('Arquitectos', 1), ('Ingenieros', 2), ('Maestro Mayor de Obras', 3), ('Agrimensores', 4), ('Escribanos', 5);

insert into public.planes (id, nombre, precio_mensual, beneficios) values
  ('basico', 'Básico', 0, array['Mapa de obras y datos básicos de la ficha', 'Favoritos',
    'Resumen mensual por email de obras nuevas', 'Indicadores generales del observatorio']),
  ('plus', 'Plus', 79000, array['Todo lo de Básico', 'Ficha completa: fotos, bitácora, profesional y empresa',
    'Observatorio completo', 'Alertas por zona', 'Perfil verificado con WhatsApp', 'Solicitud de campañas en Meta Ads']),
  ('premium', 'Premium', 119000, array['Todo lo de Plus',
    'Herramientas de desarrollador: reclamar obras y cargar información comercial', '1 desarrollo destacado activo']);

insert into public.configuracion (clave, valor, descripcion) values
  ('valor_avance', '1200', 'Monto único que cobra el relevador por cada avance aprobado (ARS)'),
  ('max_fotos', '5', 'Tope de fotos vigentes por obra y por avance'),
  ('radio_cercana_m', '50', 'Distancia del aviso "Ya existe una obra cercana" (metros)'),
  ('plazo_verificacion_dias', '7', 'Plazo de respuesta de una verificación'),
  ('dias_entre_revisiones', '15', 'La moderación se hace cada 15 días'),
  ('dia_pago_liquidacion', '10', 'Día del mes siguiente en que se paga la liquidación');

insert into public.textos_legales (id, titulo, donde) values
  ('terminos', 'Términos y condiciones', 'Registro del portal y de la app, pie del portal'),
  ('privacidad', 'Política de privacidad', 'Registro del portal y de la app, pie del portal'),
  ('consentimiento', 'Consentimiento de uso de imágenes', 'Registro de relevadores en la app');

insert into public.versiones_legales (texto_id, version, contenido) values
  ('terminos', '1.0', 'Texto pendiente de carga desde el administrador web.'),
  ('privacidad', '1.0', 'Texto pendiente de carga desde el administrador web.'),
  ('consentimiento', '1.0', 'Texto pendiente de carga desde el administrador web.');

-- Primera tanda de moderación (después las crea el administrador o un cron).
insert into public.tandas_moderacion (desde, hasta) values
  (date_trunc('month', current_date)::date, (date_trunc('month', current_date) + interval '14 days')::date);
