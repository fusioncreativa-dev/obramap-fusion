# ObraMap · Sistema de diseño (v1)

## Colores
| Token | Hex | Uso |
|---|---|---|
| `navy` | #002955 | Menú superior, pie, títulos, botón secundario |
| `blue` | #01559a | Etiqueta de tipo de obra, marcador "Próximas", enlaces de información |
| `green` | #07b231 | Acción principal, marcador "En construcción", acentos |
| `white` | #ffffff | Fondo |
| Degradado | #01559a → #002955 | Hero del inicio |
| `surface` | #f4f7fb | Bandas alternadas y listado lateral |
| `line` | #e3e9f0 | Bordes |
| `muted` | #5b6b80 | Texto secundario |
| `amber` | #f5b301 | "Patrocinado" y la vista de diseño |

## Tipografía
- Títulos: **Poppins** 600–800.
- Textos: **Inter** 400–600, 16 px base.

## Forma
- Radio de tarjetas: 16 px. Botones y filtros: píldora (999 px).
- Sombra de tarjeta suave; sombra flotante para tarjetas sobre el mapa.

## Componentes clave
- **Botones**: primario verde, secundario azul marino, contorno, fantasma, claro (sobre fondos oscuros). Alturas 36 / 44 / 52 px.
- **Etapa**: insignia con punto de color según grupo: Próximas (Terreno preparado, Excavación) azul; En construcción (Cimientos a Terminaciones) verde; Finalizadas azul marino.
- **PlanLock**: contenido desenfocado + "Disponible en los planes Plus y Premium" + botón "Ver planes".
- **Patrocinado**: insignia ámbar con estrella, siempre visible en destacados.

## Estados
- Vacío: tarjeta con borde punteado, mensaje y acción ("Limpiar filtros").
- Pendiente para las próximas tandas: cargando (esqueletos) y error.
