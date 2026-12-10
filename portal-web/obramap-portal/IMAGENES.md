# ObraMap · Prompts para las imágenes del portal

Cada imagen tiene su archivo de destino. Generala, guardala con ese nombre en `public/img/...`
y poné `USAR_FOTOS = true` en `src/lib/data.ts`: las ilustraciones de muestra se reemplazan solas.

Los prompts están en inglés porque la mayoría de los generadores (Midjourney, DALL·E, Firefly, Ideogram, Gemini)
dan mejores resultados así. Arriba de cada uno va en español qué es y dónde va.

## Reglas para todas
- Estilo fotográfico realista, luz natural, colores limpios. Nada de texto, carteles legibles, logos ni marcas de agua.
- Personas solo de lejos o de espaldas, sin caras reconocibles.
- Formato **JPG o WebP**, calidad 80, menos de 400 KB cada una.
- Agregá al final de cada prompt (si el generador lo acepta) el negativo:
  `--no text, letters, logos, watermark, signature, people faces, distorted buildings`

---

## 1. Inicio · Imagen del encabezado (opcional)
**Archivo:** `public/img/inicio/hero.jpg` · **Tamaño:** 2400 × 1200 (2:1)
Hoy el encabezado usa una ilustración propia de marca. Si preferís foto, esta va a la derecha con el texto encima a la izquierda, así que el lado izquierdo tiene que quedar oscuro y limpio.

```
Wide cinematic photo of Mendoza city, Argentina, at blue hour, seen from a slightly elevated angle. Mid-rise residential buildings under construction with two yellow tower cranes, the snow-capped Andes mountains in the background, tree-lined streets. Deep navy blue sky gradient (#002955 to #01559a), left third of the frame darker and empty for overlay text. Realistic, sharp, professional real-estate photography, 2:1 aspect ratio.
```

## 2. Fotos de obras (tarjetas, listado, mapa y ficha)
**Tamaño:** 1600 × 1000 (16:10). Simulan la foto que saca un relevador desde la vereda, así que van a la altura de los ojos, de día.
Base común para pegar al final de cada prompt:
`street-level photo taken from the sidewalk in Mendoza, Argentina, sunny day, clear sky, sycamore trees and irrigation ditch (acequia) along the curb, Andes mountains faintly visible in the distance, realistic smartphone photo quality, 16:10`

| Archivo | Obra de muestra | Prompt |
|---|---|---|
| `public/img/obras/1048.jpg` | Complejo de departamentos · Estructura | `Construction site of a three-block low-rise apartment complex, concrete structure with columns and first-floor slab finished, rebar visible, a yellow tower crane, wooden formwork, fenced with green mesh` |
| `public/img/obras/1047.jpg` | Edificio · Mampostería | `Eight-story residential building under construction, concrete frame with red brick masonry walls being filled in on the lower floors, scaffolding on the facade, construction elevator` |
| `public/img/obras/1046.jpg` | Local comercial · Terminaciones | `Single-story commercial storefront almost finished, large glass windows being installed, fresh plaster walls, workers' ladder, materials on the sidewalk` |
| `public/img/obras/1045.jpg` | Barrio cerrado · Excavación | `Large plot of land for a gated community at early stage, excavator digging foundations, mounds of dirt, perimeter wall partially built, survey stakes` |
| `public/img/obras/1044.jpg` | Casa · Cimientos | `Residential lot with concrete foundations and starter rebar for a single-family house, foundation trenches, bags of cement, small concrete mixer` |
| `public/img/obras/1043.jpg` | Edificio · Terreno preparado | `Empty urban lot cleared and leveled for a new building between two existing houses, construction fence with blank panels, a small site office container` |
| `public/img/obras/1042.jpg` | Dúplex · Finalizada | `Brand-new modern two-story duplex just finished, white and grey facade, wooden details, small front garden with young plants, no construction elements` |
| `public/img/obras/1041.jpg` | Complejo comercial · Estructura | `Large commercial complex under construction, steel and concrete structure, wide spans, mobile crane, construction workers far away wearing helmets` |
| `public/img/obras/1040.jpg` | PH · Terminaciones | `Small three-unit townhouse (PH) in final finishing stage, facade being painted, aluminum windows installed, scaffolding coming down` |

## 3. Galería de la ficha (fotos adicionales de la obra 1048)
**Archivos:** `public/img/obras/1048-2.jpg` y `public/img/obras/1048-3.jpg` · **Tamaño:** 1600 × 1000
```
Same three-block apartment complex construction site in Chacras de Coria, Mendoza, seen from the corner of the street at a different angle, concrete structure and first-floor slab, yellow tower crane, late afternoon warm light, realistic smartphone photo, 16:10
```
```
Close-up of the same apartment complex construction: concrete columns, rebar and formwork on the first floor, workers far away with helmets and high-visibility vests, realistic smartphone photo, 16:10
```

## 4. Desarrollos destacados (patrocinados)
**Tamaño:** 1600 × 1000. Son renders que aportaría el desarrollador, por eso se ven terminados.

`public/img/destacados/terrazas-de-chacras.jpg`
```
Architectural 3D render of a modern three-story residential complex with terraces and glass balconies, white and light grey facade with wooden slats, lush gardens with olive trees, Andes mountains in the background, golden hour, Chacras de Coria Mendoza style, photorealistic, 16:10
```
`public/img/destacados/torre-san-martin.jpg`
```
Architectural 3D render of a slim twelve-story residential tower on a tree-lined avenue, contemporary facade with balconies and glass railings, ground-floor retail, blue hour lighting with warm interior lights, photorealistic, 16:10
```

`public/img/destacados/paseo-tirasso.jpg`
```
Architectural 3D render of a modern single-story commercial strip with 16 glass-front retail units, wooden canopy, parking lot with young trees in front, Mendoza Argentina, sunny afternoon, photorealistic, 16:10
```
`public/img/destacados/barrio-los-olivos.jpg`
```
Aerial architectural render of a gated residential community with contemporary one and two-story houses, olive trees, green common areas and a clubhouse, Andes mountains in the background, golden hour, photorealistic, 16:10
```

## 5. Bloque "Sumate como relevador" (opcional)
**Archivo:** `public/img/inicio/relevador.jpg` · **Tamaño:** 1200 × 900 (4:3). Hoy hay un celular ilustrado; si querés foto:
```
Person seen from behind holding a smartphone up to photograph a building under construction across the street, Mendoza Argentina, sunny day, trees, construction crane in the background, shallow depth of field focused on the phone, realistic, 4:3
```

## 6. Imagen para compartir en redes (Open Graph)
**Archivo:** `public/og.jpg` · **Tamaño:** 1200 × 630
```
Clean aerial view of a city grid with several construction sites marked by glowing green location pins, Andes mountains on the horizon, navy blue color grading (#002955), lots of empty space on the left, realistic, 1200x630
```
(Después se le suma el logo de ObraMap encima en Canva o Figma.)
