# ObraMap · Portal web (diseño, primera tanda)

Proyecto Next.js 16 + Tailwind CSS 4 con el diseño de las primeras pantallas del portal web.
Es el punto de partida para programar en Antigravity: componentes React reales, con datos de muestra.

## Cómo verlo
```bash
npm install
npm run dev     # http://localhost:3000
```

## Pantallas
| Ruta | Pantalla | Módulo del documento guía |
|---|---|---|
| `/` | Inicio | 1. Inicio |
| `/obras` | Obras: grilla con filtros simples e interruptor "Mostrar mapa" | 2. Obras |
| `/obras/1048` | Ficha pública de obra (Básico vs Plus/Premium) | 3. Ficha pública |
| `/planes` | Planes y suscripción | 13. Planes / Gestión de suscripciones |
| `/ingresar` | Ingresar con email o Google, recuperar contraseña | Inicio de sesión |
| `/registro` | Crear cuenta: público general (2 pasos) o profesional / empresa / organismo (3 pasos, formulario según tipo) | 13. Registro |
| `/destacados` | Desarrollos destacados (patrocinados), filtros y "Solicitar destacado" | 10. Destacados |
| `/alertas` | Alertas por zona: crear, pausar, editar, borrar; vista Básico bloqueada | 7. Alertas |
| `/sumate` | Sumate: beneficios para Profesionales, Desarrolladores y Organismos; cada bloque lleva a Crear cuenta con el tipo elegido | Registro |
| `/observatorio` | Indicadores y gráficos; Básico con gráficos borrosos | 8. Observatorio |
| `/meta-ads` | Solicitud de campaña (Plus y Premium) | 12. Meta Ads |
| `/mi-cuenta` | Perfil, Plan y recibos, Favoritos, Alertas, Producción (relevador) y Desarrollador (empresa: reclamos, info comercial, destacado). Acepta `?tab=` | 14. Mi cuenta y 9. Desarrolladores |
| `/directorio/[id]` | Perfil público de profesional o empresa | 11. Profesionales |
| `/retiro` | Pedir retiro de una obra (`?obra=`) | 3. Ficha |
| `/legales/[doc]` | Términos, privacidad y consentimiento (texto de muestra) | Legales |
| `/directorio` | Directorio: profesionales, desarrolladores y organismos (pestañas) | 11. Profesionales + organismos + empresas |

Las demás rutas del menú (observatorio, soy desarrollador, Mi cuenta, etc.). Las herramientas del desarrollador (reclamar obra, carga comercial, solicitar destacado) van en su Mi cuenta, con acceso desde "Soy desarrollador" en el menú. todavía no existen: se diseñan en las próximas tandas.

## Imágenes
Los prompts y nombres de archivo de cada imagen están en `IMAGENES.md`. Al cargarlas en `public/img/`, poner `USAR_FOTOS = true` en `src/lib/data.ts`.

## Estructura
- `src/app/globals.css`: tokens de diseño (colores de marca, tipografías, radios, sombras). Ver `DESIGN.md`.
- `src/components/ui.tsx`: botones, insignias, tarjetas, encabezados de sección y `PlanLock` (bloqueo de contenido Plus/Premium).
- `src/components/site-header.tsx` / `site-footer.tsx`: menú superior y pie.
- `src/components/obras-map.tsx`: mapa **ilustrado** para el diseño. En producción se reemplaza por el mapa real (Google Maps, Mapbox u OpenStreetMap) con los mismos marcadores.
- `src/components/obra-art.tsx`: ilustraciones que ocupan el lugar de las fotos. En producción, `<Image>` con la foto principal.
- `src/lib/data.ts`: datos de muestra (tipos de obra, etapas, departamentos, planes). En producción vienen de la API.
- `src/app/obras/[id]/plan-view.tsx`: barra amarilla "Vista de diseño" para alternar Básico / Plus. **No va en producción**: el plan sale de la sesión.

## Vista estática
`EXPORT=1 npm run build` genera `out/` (solo para la vista previa del diseño).
