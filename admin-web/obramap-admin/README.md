# ObraMap · Administrador web (diseño, tandas 1 a 6)

Proyecto Next.js 16 + Tailwind CSS 4 con el diseño del administrador web de ObraMap para el equipo de Inversiones Mendoza.
Usa el mismo sistema de diseño que el portal (`DESIGN.md`, `src/app/globals.css`). Componentes React reales con datos de muestra, listos para conectar a la API en Antigravity.

## Cómo verlo
```bash
npm install
npm run dev     # http://localhost:3000
```

## Pantallas
| Ruta | Pantalla | Qué se puede hacer |
|---|---|---|
| `/ingresar` | Ingreso | Email y contraseña, recuperar contraseña. Sin registro: las cuentas las crea el Super administrador. |
| `/` | Inicio / tablero | Pendientes de moderación, relevadores por habilitar, liquidación por pagar, ingresos, obras aprobadas por semana, calendario de la quincena, otras solicitudes y actividad del equipo. |
| `/moderacion` | Cola de moderación | Tanda quincenal con avance. Filtros (obras nuevas, avances, posibles duplicadas, departamento, búsqueda). Detalle con fotos (hasta 5), datos, mapa de obras cercanas (80 m) y comparación de avances. Acciones: **Aprobar**, **Rechazar con motivo**, **Duplicada** (elegir obra existente, cuál prevalece, conservar fotos como versiones), **Corregir** (guardar o guardar y aprobar). Deshacer en la sesión. |
| `/relevadores` | Relevadores | Pendientes de habilitación (habilitar o rechazar con motivo), habilitados (alias de cobro visible y copiable, actividad del mes, bloquear con motivo), bloqueados (desbloquear) y **liquidación mensual** (corte mensual, detalle por tipo de obra y avances, marcar pagado, copiar para planilla, valores vigentes). `/relevadores#liquidacion` abre la pestaña de liquidación. |
| `/verificaciones` | Verificación de registros | Profesionales, empresas y organismos ordenados por plazo de respuesta (7 días). Datos según el tipo de cuenta, documentación, aviso de matrícula vencida o por vencer, controles a marcar antes de aprobar. Acciones: **Aprobar**, **Rechazar con motivo**, **Pedir datos** (queda "Esperando datos"). Pestañas de aprobados, rechazados y **matrículas por vencer** (avisar por email). |
| `/valores` | Valores para relevadores | Valor por obra según el tipo y por cada avance. Cambios resaltados, barra para guardar o descartar, impacto estimado sobre la última liquidación, elegir desde cuándo rigen (próximo corte o desde hoy) e historial de cambios. |
| `/reclamos` | Reclamos de obra | Desarrolladores Premium que dicen ser dueños de una obra: obra, mensaje, adjuntos, aviso si otra empresa ya la reclamó, notas internas. Se verifica por fuera; acciones: **Marcar en gestión**, **Aceptar y vincular** (la obra queda a nombre de la empresa), **Rechazar con motivo**. |
| `/retiros` | Pedidos de retiro | Pedidos del portal para sacar una obra: quién pide y su relación con la obra, motivo, adjuntos, notas internas. Acciones: **Ocultar obra** (estado Oculta, no se borra), **Rechazar con motivo**, atajo a Limpieza de fotos y **Volver a publicar** desde Resueltos. |
| `/meta-ads` | Meta Ads | Solicitudes de cuentas Plus y Premium (objetivo, duración, materiales, descripción). Recorrido: Nueva → Cotizada → En curso → Terminada (o Descartada). **Registrar cotización** (monto, se envía por fuera), **Iniciar campaña** con fechas, **Marcar terminada**, notas de seguimiento. |
| `/destacados` | Destacados | Solicitudes con vista previa de la tarjeta tal como sale en el portal (insignia Patrocinado) y requisitos (Premium, obra reclamada y vinculada, sin otro destacado activo). **Activar** desde una fecha (si es futura queda Programado) hasta una fecha o mientras tenga Premium; **Rechazar con motivo**. Pestañas de activos (vistas y contactos), programados y finalizados. |
| `/suscriptores` | Suscriptores y precios | Ingresos mensuales, cuentas por plan, altas y bajas, pagos rechazados. Lista con filtros y pagos de cada suscriptor (reenviar recibo). Pestaña **Precios**: editar Plus y Premium, impacto en ingresos, confirmación (las nuevas pagan el precio nuevo ya; las actuales desde su renovación, con aviso) e historial. |
| `/usuarios` | Usuarios y bloqueos | Todas las cuentas con buscador y filtros (tipo de cuenta, plan, solo relevadores). Detalle de la cuenta, **Bloquear con motivo** y **Desbloquear**, accesos a su suscripción, verificación o perfil de relevador. |
| `/fotos` | Limpieza de fotos | Obras con fotos para revisar (pedidos de retiro, patentes, caras) y todas las obras. Elegir qué fotos se ven en el portal (hasta 5, mínimo 1), cuál es la principal y el orden. Versiones guardadas con **Restaurar**: nunca se borra nada. **Marcar como revisada**. |
| `/listas` | Listas configurables | Tipos de obra, etapas, motivos de rechazo de obras y de registros, profesiones del directorio. Agregar, renombrar, ordenar y activar/desactivar (lo ya usado no se borra). |
| `/legales` | Textos legales | Términos, privacidad y consentimiento. Editar con vista previa, borrador, **Publicar versión** con confirmación e historial de versiones. |
| `/administradores` | Administradores | Solo Super administrador. Invitar por email, cambiar rol, suspender/reactivar, reenviar invitación. Siempre queda al menos un Super administrador activo y nadie se edita a sí mismo. |

## Roles
- **Super administrador**: todo, más alta de administradores.
- **Administrador**: todo menos crear administradores (el menú oculta "Administradores").
- La barra amarilla "Vista de diseño" (`src/components/role.tsx`) alterna los roles. **No va en producción**: el rol sale de la sesión.

## Estructura
- `src/app/(panel)/layout.tsx` + `src/components/admin-shell.tsx`: menú lateral (en celular, cajón), barra superior y `PageHeader`.
- `src/lib/nav.ts`: módulos del menú agrupados (Contenido, Usuarios, Comercial, Configuración), contadores y qué tendrá cada módulo pendiente.
- `src/lib/data.ts`: datos de muestra (envíos, obras, relevadores, valores por tipo de obra y por avance, liquidación, tanda quincenal). En producción vienen de la API.
- `src/components/admin-ui.tsx`: modal, aviso (toast), pestañas, botón copiar, estilos de formulario.
- `src/components/ui.tsx`, `logo.tsx`: los mismos del portal.
- `src/components/mini-map.tsx`: mapa **ilustrado** de cercanías. En producción, mapa real (Google Maps, Mapbox u OpenStreetMap) con las obras aprobadas en un radio de 80 m.

## Reglas que respeta
- Moderación cada 15 días; liquidación a relevadores con corte mensual.
- El relevador cobra por cada obra aprobada según su tipo y por cada avance aprobado (valores de muestra).
- Estados de obra: Pendiente, Aprobada, Rechazada, Duplicada, Oculta. Ante una duplicada prevalece la registrada primero, salvo que el administrador decida otra cosa.
- Se conservan todas las versiones de las fotos.
- Interfaz en español rioplatense.
