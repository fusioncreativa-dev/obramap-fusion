# Base de datos de ObraMap en Supabase

Las migraciones de `supabase/migrations/` crean toda la base: tablas, reglas de negocio, permisos por rol (RLS), buckets de Storage y catálogos iniciales. Se probaron completas en PostgreSQL 16 con usuarios de prueba de cada rol.

| Archivo | Qué crea |
|---|---|
| `20261210000100_esquema.sql` | Tipos (enums) y las 36 tablas con sus índices |
| `20261210000200_funciones.sql` | Funciones de rol, alta de usuarios, moderación, avances, fotos, obras cercanas, liquidación y vistas públicas |
| `20261210000300_rls.sql` | Políticas RLS de todas las tablas y permisos de vistas y funciones |
| `20261210000400_storage.sql` | 7 buckets y sus políticas |
| `20261210000500_datos_iniciales.sql` | Provincias, departamentos de Mendoza, tipos de obra con valores, etapas, motivos, profesiones, planes, parámetros y textos legales |

El modelo completo, las reglas de seguridad y el prompt para Antigravity están en el documento compartido de Claude ("ObraMap: base de datos en Supabase con Antigravity").

## Cómo aplicarlas

1. Crear el proyecto en [supabase.com](https://supabase.com) (región São Paulo, `sa-east-1`) y guardar la contraseña de la base.
2. Instalar la CLI: `npm i -g supabase` (o `npx supabase ...`).
3. Desde la raíz del repo:
   ```bash
   npx supabase login
   npx supabase init          # solo la primera vez; no toca las migraciones
   npx supabase link --project-ref <REF_DEL_PROYECTO>
   npx supabase db push       # aplica las 5 migraciones en orden
   ```
4. Crear el primer super administrador: registrarse en el portal (o en Authentication › Users) y correr en el SQL Editor:
   ```sql
   update public.perfiles set rol_admin = 'super_admin', estado_admin = 'activo'
   where email = 'correo-del-super-admin@dominio.com';
   ```
5. Generar los tipos (los usan la web y la app):
   ```bash
   npx supabase gen types typescript --linked > supabase/database.types.ts
   ```

## Reglas para cambios futuros

- Nunca editar una migración ya aplicada: crear una nueva con `npx supabase migration new <nombre>`.
- Probar en local con `npx supabase start` y `npx supabase db reset` (requiere Docker).
- Después de cada cambio, revisar los avisos de seguridad (Advisors) del panel de Supabase.

## Web unificada

El portal y el administrador viven en un solo proyecto Next.js. Usan un solo cliente de Supabase (`@supabase/ssr`) y una sola sesión. Las rutas del administrador van bajo un prefijo propio (por ejemplo `/admin`), protegidas por un middleware que exige `perfiles.rol_admin` con `estado_admin = 'activo'`. La seguridad real la da RLS: el middleware solo ordena la navegación. En Authentication › URL Configuration alcanza con la URL del sitio web y el esquema de la app (`obramap://`).
