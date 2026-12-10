# ObraMap · App del relevador (Expo)

App móvil (Android e iOS) solo para relevadores: ingreso y registro, mapa de obras de solo lectura,
registro de obras y avances con GPS y fotos, modo sin conexión, Mis relevamientos y Mi cuenta.
Sin compras ni funciones pagas (las suscripciones viven en el portal web).

Especificación: documento "ObraMap · Detalle de funcionalidades". Si hay diferencias, manda el documento.

## Cómo probarla

```bash
npm install
npx expo start        # escaneá el QR con Expo Go (Android) o la cámara (iOS)
npx expo start --web  # en el navegador
```

Requiere Node 20+ y Expo Go de la última versión (el proyecto usa Expo SDK 58).

## Tecnología

- Expo SDK 58 + Expo Router (rutas en `src/app/`).
- NativeWind 4 (Tailwind 3) para estilos: mismos tokens que el portal y el administrador web (`tailwind.config.js`).
- Fuentes: Poppins (títulos) e Inter (textos) con `@expo-google-fonts`. En React Native cada peso es una
  familia: `font-display`, `font-display-semi`, `font-display-x`, `font-sans`, `font-medium`, `font-semibold`, `font-bold`.
- Íconos: `lucide-react-native` (los mismos del portal).
- Ya instalados para las próximas tandas: `react-native-maps`, `expo-location`, `expo-image-picker`,
  `expo-image-manipulator` (optimizar fotos) y `@react-native-community/netinfo` (sin conexión).
  Para publicar en Android, `react-native-maps` necesita una API key de Google Maps en `app.json`.

## Estructura

```
src/app/
  _layout.tsx          fuentes, estado global y navegación
  index.tsx            entrada: sin sesión → /ingresar; con sesión → /mapa
  ingresar.tsx         ingreso (email y contraseña o Google)
  registro.tsx         registro de relevador (con zona de trabajo y alias de cobro)
  recuperar.tsx        recuperar contraseña
  pendiente.tsx        "Tu cuenta está pendiente de habilitación"
  (tabs)/              menú inferior: Mapa · Registrar · Mis relevamientos · Mi cuenta
src/components/ui.tsx  componentes base (botones, campos, selector, avisos, barra superior…)
src/lib/data.ts        listas configurables y datos de muestra (en producción, de la API)
src/lib/store.tsx      sesión, conexión y estado de la cuenta (fuera / pendiente / habilitado)
```

## Reglas de diseño

- Azul marino #002955 (barras), verde #07b231 (acción principal), azul #01559a (enlaces e información),
  ámbar #f5b301 (pendiente / en revisión), rojo #d93a3a (errores).
- Botones píldora de 52 px (acción principal), campos de 48 px con radio 12, tarjetas con radio 16.
- Cada pantalla contempla estados de error por campo, cargando y vacío.
- Español rioplatense.

## Pantallas

| Ruta | Pantalla |
|---|---|
| `/ingresar` | Ingreso con email y contraseña o Google |
| `/registro` | Registro de relevador (datos, zona de trabajo, alias de cobro, términos) |
| `/recuperar` | Recuperar contraseña |
| `/pendiente` | Cuenta pendiente de habilitación (tras el registro y al tocar Registrar sin habilitación) |
| `/mapa` | Mapa de obras de solo lectura (aprobadas verde, en revisión ámbar, propias con aro azul); sin conexión muestra la lista de obras cercanas |
| `/obra/[id]` | Detalle de obra (sin fotos completas, profesional ni empresa) |
| `/registrar` | Registrar obra en 3 pasos: ubicación GPS, datos, fotos (1 a 5); aviso "Ya existe una obra cercana" a menos de 50 m |
| `/avance/[id]` | Agregar avance (solo etapas posteriores a la actual, 1 a 5 fotos) |
| `/relevamientos` | Mis relevamientos: estado, motivo de rechazo, acumulado del mes, a confirmar y próxima revisión |
| `/cuenta` | Mi cuenta: datos, alias, zona, valores vigentes, descarga sin conexión, legales, cerrar sesión |

Lógica pendiente para programar: API real (sesión, obras, envíos), cola de envíos sin conexión en almacenamiento local
con sincronización automática, descarga de obras de la zona y subida de fotos a la nube.

## Vista previa online

`bash preview/make.sh` exporta la app para web y la arma dentro de un marco de celular en `preview/out/`.
Muestra: cualquier email entra a la app; la contraseña `error` simula datos incorrectos.
