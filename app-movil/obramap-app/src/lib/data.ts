/**
 * Datos de muestra de la app del relevador. En producción vienen de la API
 * (los mismos datos que usan el portal y el administrador web).
 * Fecha de referencia del diseño: 4 de diciembre de 2026.
 */
import type { ImageSourcePropType } from "react-native";

/* ---------- Listas configurables (se editan en el administrador web › Listas) ---------- */

export const TIPOS_OBRA = [
  "Casa", "Edificio", "Dúplex", "PH", "Complejo de departamentos", "Barrio abierto",
  "Barrio cerrado", "Complejo comercial", "Local comercial", "Desconocido",
] as const;

export const ETAPAS = [
  "Terreno preparado", "Excavación", "Cimientos", "Estructura",
  "Mampostería", "Terminaciones", "Finalizada", "Desconocido",
] as const;

export const CARTELES = ["Técnico", "Comercial", "Ambos", "Ninguno"] as const;

/** 18 departamentos de Mendoza (se completan solos desde el GPS y se pueden editar). */
export const DEPARTAMENTOS = [
  "Capital", "General Alvear", "Godoy Cruz", "Guaymallén", "Junín", "La Paz", "Las Heras",
  "Lavalle", "Luján de Cuyo", "Maipú", "Malargüe", "Rivadavia", "San Carlos", "San Martín",
  "San Rafael", "Santa Rosa", "Tunuyán", "Tupungato",
] as const;

export type TipoObra = (typeof TIPOS_OBRA)[number];
export type Etapa = (typeof ETAPAS)[number];
export type Cartel = (typeof CARTELES)[number];
export type Departamento = (typeof DEPARTAMENTOS)[number];

/** Etapas que puede elegir un avance: solo las posteriores a la actual. */
export function etapasPosteriores(actual: Etapa): Etapa[] {
  const orden = ETAPAS.filter((e) => e !== "Desconocido");
  if (actual === "Desconocido") return orden;
  return orden.slice(orden.indexOf(actual) + 1);
}

/** Tope de fotos por obra y por avance (documento guía). */
export const MAX_FOTOS = 5;
/** Distancia para el aviso "Ya existe una obra cercana". */
export const RADIO_CERCANA_M = 50;

/* ---------- Fotos de muestra ---------- */

export const FOTOS: Record<string, ImageSourcePropType> = {
  "1040": require("../../assets/img/obras/1040.jpg"),
  "1041": require("../../assets/img/obras/1041.jpg"),
  "1042": require("../../assets/img/obras/1042.jpg"),
  "1043": require("../../assets/img/obras/1043.jpg"),
  "1044": require("../../assets/img/obras/1044.jpg"),
  "1045": require("../../assets/img/obras/1045.jpg"),
  "1046": require("../../assets/img/obras/1046.jpg"),
  "1047": require("../../assets/img/obras/1047.jpg"),
  "1048": require("../../assets/img/obras/1048.jpg"),
  "1048-2": require("../../assets/img/obras/1048-2.jpg"),
  "1048-3": require("../../assets/img/obras/1048-3.jpg"),
};

/* ---------- Obras del mapa (aprobadas y en revisión) ---------- */

export type EstadoMapa = "aprobada" | "revision";

export type ObraMapa = {
  id: string;
  codigo: string;
  direccion: string;
  departamento: string;
  localidad: string;
  tipo: TipoObra;
  etapa: Etapa;
  estado: EstadoMapa;
  /** Última actualización (alta o último avance aprobado). */
  actualizada: string;
  lat: number;
  lng: number;
  /** Posición en el mapa ilustrado de la vista previa web (0 a 100). */
  x: number;
  y: number;
  /** Distancia a la ubicación actual, en metros (calculada en el teléfono). */
  distancia: number;
  /** Cargada por el relevador que usa la app. */
  mia?: boolean;
  /** Miniatura chica (no se muestran fotos completas en la app). */
  foto?: string;
};

export const OBRAS: ObraMapa[] = [
  { id: "1048", codigo: "OB-1048", direccion: "Viamonte 4520", departamento: "Luján de Cuyo", localidad: "Chacras de Coria", tipo: "Complejo de departamentos", etapa: "Estructura", estado: "aprobada", actualizada: "12/11/2026", lat: -33.0012, lng: -68.8771, x: 30, y: 70, distancia: 35, mia: true, foto: "1048" },
  { id: "1045", codigo: "OB-1045", direccion: "Lateral Acceso Sur 7800", departamento: "Luján de Cuyo", localidad: "Carrodilla", tipo: "Barrio cerrado", etapa: "Excavación", estado: "aprobada", actualizada: "25/11/2026", lat: -32.979, lng: -68.853, x: 52, y: 62, distancia: 420, mia: true, foto: "1045" },
  { id: "1047", codigo: "OB-1047", direccion: "Av. San Martín 1320", departamento: "Godoy Cruz", localidad: "Godoy Cruz", tipo: "Edificio", etapa: "Mampostería", estado: "aprobada", actualizada: "03/09/2026", lat: -32.9265, lng: -68.8442, x: 47, y: 42, distancia: 1850, foto: "1047" },
  { id: "1044", codigo: "OB-1044", direccion: "Ozamis 950", departamento: "Maipú", localidad: "Maipú", tipo: "Casa", etapa: "Cimientos", estado: "aprobada", actualizada: "24/11/2026", lat: -32.98, lng: -68.79, x: 80, y: 58, distancia: 6400, foto: "1044" },
  { id: "1043", codigo: "OB-1043", direccion: "Belgrano 1150", departamento: "Capital", localidad: "Ciudad", tipo: "Edificio", etapa: "Terreno preparado", estado: "aprobada", actualizada: "22/11/2026", lat: -32.8895, lng: -68.8458, x: 50, y: 18, distancia: 7900, foto: "1043" },
  { id: "1046", codigo: "OB-1046", direccion: "Bandera de los Andes 6100", departamento: "Guaymallén", localidad: "Villa Nueva", tipo: "Local comercial", etapa: "Terminaciones", estado: "aprobada", actualizada: "21/09/2026", lat: -32.8987, lng: -68.7915, x: 72, y: 26, distancia: 8300, foto: "1046" },
  { id: "1042", codigo: "OB-1042", direccion: "Paso de los Andes 2200", departamento: "Las Heras", localidad: "El Challao", tipo: "Dúplex", etapa: "Finalizada", estado: "aprobada", actualizada: "20/07/2026", lat: -32.8571, lng: -68.8722, x: 26, y: 12, distancia: 11200, foto: "1042" },
  { id: "1041", codigo: "OB-1041", direccion: "Calle Tirasso 3400", departamento: "Guaymallén", localidad: "Rodeo de la Cruz", tipo: "Complejo comercial", etapa: "Estructura", estado: "aprobada", actualizada: "18/10/2026", lat: -32.921, lng: -68.748, x: 86, y: 34, distancia: 9600, foto: "1041" },
  { id: "1040", codigo: "OB-1040", direccion: "Emilio Civit 640", departamento: "Capital", localidad: "Ciudad", tipo: "PH", etapa: "Terminaciones", estado: "aprobada", actualizada: "15/09/2026", lat: -32.893, lng: -68.853, x: 36, y: 24, distancia: 7600, foto: "1040" },
  // En revisión: no muestran quién las cargó.
  { id: "E-2291", codigo: "En revisión", direccion: "Av. San Martín 1290", departamento: "Godoy Cruz", localidad: "Godoy Cruz", tipo: "Edificio", etapa: "Excavación", estado: "revision", actualizada: "04/12/2026", lat: -32.9268, lng: -68.8445, x: 44, y: 46, distancia: 1880 },
  { id: "E-2286", codigo: "En revisión", direccion: "Paso de los Andes 2410", departamento: "Las Heras", localidad: "El Challao", tipo: "Complejo de departamentos", etapa: "Terreno preparado", estado: "revision", actualizada: "02/12/2026", lat: -32.8575, lng: -68.8725, x: 20, y: 16, distancia: 11300 },
  { id: "E-2289", codigo: "En revisión", direccion: "Mitre 2875", departamento: "Maipú", localidad: "Gutiérrez", tipo: "Casa", etapa: "Cimientos", estado: "revision", actualizada: "03/12/2026", lat: -32.9601, lng: -68.7902, x: 76, y: 48, distancia: 5200 },
  { id: "E-2295", codigo: "En revisión", direccion: "Pueyrredón 1890", departamento: "Luján de Cuyo", localidad: "Chacras de Coria", tipo: "Casa", etapa: "Cimientos", estado: "revision", actualizada: "04/12/2026", lat: -33.0021, lng: -68.8792, x: 22, y: 78, distancia: 260, mia: true },
];

export const getObra = (id: string) => OBRAS.find((o) => o.id === id);

/* ---------- Relevador que usa la app ---------- */

export const USUARIO = {
  nombre: "Sofía Aguirre",
  email: "sofia.aguirre@mail.com",
  telefono: "261 555-0142",
  zona: "Luján de Cuyo" as Departamento,
  alias: "sofi.aguirre.mp",
  desde: "02/06/2026",
};

/** Persona de ejemplo con la cuenta pendiente de habilitación. */
export const USUARIO_PENDIENTE = {
  nombre: "Nicolás Herrera",
  email: "nico.herrera@mail.com",
  telefono: "261 555-0104",
  zona: "Capital" as Departamento,
  alias: "nico.herrera.mp",
  desde: "02/12/2026",
};

/* ---------- Valores y revisiones ---------- */

/** Valores de muestra (se editan en el administrador web › Valores para relevadores). */
export const VALOR_OBRA: Record<TipoObra, number> = {
  "Casa": 2500, "Edificio": 6000, "Dúplex": 3000, "PH": 3000, "Complejo de departamentos": 6000,
  "Barrio abierto": 5000, "Barrio cerrado": 5000, "Complejo comercial": 5000, "Local comercial": 3500, "Desconocido": 1500,
};
export const VALOR_AVANCE = 1200;

/** Revisión cada 15 días; liquidación con corte mensual. */
export const REVISION = { proxima: "15/12/2026", proximaLarga: "lunes 15 de diciembre", corte: "31/12/2026", mes: "diciembre" };

export const pesos = (n: number) => "$" + n.toLocaleString("es-AR");

export const distanciaTexto = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`);

/* ---------- Mis relevamientos (obras y avances cargados por el relevador) ---------- */

export type EstadoEnvio = "pendiente" | "aprobada" | "rechazada" | "duplicada" | "sincronizar";

export const ESTADO_ENVIO: Record<EstadoEnvio, { label: string; tone: "amber" | "green" | "danger" | "gray" | "blue" }> = {
  pendiente: { label: "Pendiente", tone: "amber" },
  aprobada: { label: "Aprobada", tone: "green" },
  rechazada: { label: "Rechazada", tone: "danger" },
  duplicada: { label: "Duplicada", tone: "gray" },
  sincronizar: { label: "Por sincronizar", tone: "blue" },
};

export type Envio = {
  id: string;
  clase: "obra" | "avance";
  /** Código de la obra: OB-XXX cuando ya existe; las nuevas lo reciben al aprobarse. */
  codigo?: string;
  obraId?: string;
  direccion: string;
  localidad: string;
  tipo: TipoObra;
  etapa: Etapa;
  etapaAnterior?: Etapa;
  fecha: string;
  estado: EstadoEnvio;
  fotos: number;
  motivo?: string;
  /** Fecha de la revisión que lo resolvió. */
  revisada?: string;
};

export const ENVIOS: Envio[] = [
  { id: "E-2295", clase: "obra", obraId: "E-2295", direccion: "Pueyrredón 1890", localidad: "Chacras de Coria", tipo: "Casa", etapa: "Cimientos", fecha: "04/12/2026", estado: "pendiente", fotos: 4 },
  { id: "A-311", clase: "avance", codigo: "OB-1048", obraId: "1048", direccion: "Viamonte 4520", localidad: "Chacras de Coria", tipo: "Complejo de departamentos", etapa: "Mampostería", etapaAnterior: "Estructura", fecha: "03/12/2026", estado: "pendiente", fotos: 3 },
  { id: "A-305", clase: "avance", codigo: "OB-1045", obraId: "1045", direccion: "Lateral Acceso Sur 7800", localidad: "Carrodilla", tipo: "Barrio cerrado", etapa: "Cimientos", etapaAnterior: "Excavación", fecha: "02/12/2026", estado: "pendiente", fotos: 2 },
  { id: "OB-1045", clase: "obra", codigo: "OB-1045", obraId: "1045", direccion: "Lateral Acceso Sur 7800", localidad: "Carrodilla", tipo: "Barrio cerrado", etapa: "Excavación", fecha: "25/11/2026", estado: "aprobada", fotos: 5, revisada: "01/12/2026" },
  { id: "OB-1049", clase: "obra", codigo: "OB-1049", direccion: "Terrada 1530", localidad: "Perdriel", tipo: "Casa", etapa: "Estructura", fecha: "22/11/2026", estado: "aprobada", fotos: 3, revisada: "01/12/2026" },
  { id: "A-298", clase: "avance", codigo: "OB-1048", obraId: "1048", direccion: "Viamonte 4520", localidad: "Chacras de Coria", tipo: "Complejo de departamentos", etapa: "Estructura", etapaAnterior: "Cimientos", fecha: "20/11/2026", estado: "aprobada", fotos: 4, revisada: "01/12/2026" },
  { id: "E-2270", clase: "obra", direccion: "Brandsen 1200", localidad: "Mayor Drummond", tipo: "Casa", etapa: "Terreno preparado", fecha: "24/11/2026", estado: "rechazada", fotos: 1, revisada: "01/12/2026", motivo: "Fotos borrosas o insuficientes: no se ve la obra desde la calle." },
  { id: "E-2268", clase: "obra", direccion: "Viamonte 4530", localidad: "Chacras de Coria", tipo: "Complejo de departamentos", etapa: "Estructura", fecha: "18/11/2026", estado: "duplicada", fotos: 2, revisada: "01/12/2026", motivo: "Ya estaba registrada como OB-1048." },
];

export const valorEnvio = (e: Envio) => (e.clase === "avance" ? VALOR_AVANCE : VALOR_OBRA[e.tipo]);

/** Grupo de etapa (mismo criterio que el portal): colores de las insignias de etapa. */
export type GrupoEtapa = "proximas" | "construccion" | "finalizadas";
export function grupoDeEtapa(e: Etapa): GrupoEtapa {
  if (e === "Terreno preparado" || e === "Excavación") return "proximas";
  if (e === "Finalizada") return "finalizadas";
  return "construccion";
}
