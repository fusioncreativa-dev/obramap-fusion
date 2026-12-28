/**
 * Datos de muestra para el diseño. En producción vienen de la API.
 * Solo se muestran obras en estado "Aprobada" (regla del documento guía).
 */

/**
 * Cambiar a true cuando estén las imágenes de IMAGENES.md en public/img/.
 * Mientras tanto se muestran ilustraciones de muestra.
 */
export const USAR_FOTOS = true;
/** Foto del encabezado del inicio. Poner "" para volver a la ilustración. */
export const HERO_IMG = "/img/inicio/hero.jpg";

export const fotoObra = (id: string, n = 1) => `/img/obras/${id}${n > 1 ? `-${n}` : ""}.jpg`;

export const TIPOS_OBRA = [
  "Casa", "Edificio", "Dúplex", "PH", "Complejo de departamentos", "Barrio abierto",
  "Barrio cerrado", "Complejo comercial", "Local comercial", "Desconocido",
] as const;

export const ETAPAS = [
  "Terreno preparado", "Excavación", "Cimientos", "Estructura",
  "Mampostería", "Terminaciones", "Finalizada", "Desconocido",
] as const;

export const DEPARTAMENTOS = [
  "Capital", "Godoy Cruz", "Guaymallén", "Las Heras", "Luján de Cuyo", "Maipú",
] as const;

export const PROVINCIAS = ["Mendoza", "San Juan", "Córdoba", "Buenos Aires", "Santa Fe", "Neuquén"] as const;

export type TipoObra = (typeof TIPOS_OBRA)[number];
export type Etapa = (typeof ETAPAS)[number];

/** Agrupación de etapas para los filtros rápidos y el color del marcador. */
export type GrupoEtapa = "proximas" | "construccion" | "finalizadas";
export const GRUPOS: Record<GrupoEtapa, { label: string; color: string; bg: string; text: string }> = {
  proximas: { label: "Próximas", color: "#01559a", bg: "bg-blue-50", text: "text-blue" },
  construccion: { label: "En construcción", color: "#07b231", bg: "bg-green-50", text: "text-green-600" },
  finalizadas: { label: "Finalizadas", color: "#002955", bg: "bg-surface", text: "text-navy" },
};
export function grupoDeEtapa(e: Etapa): GrupoEtapa {
  if (e === "Terreno preparado" || e === "Excavación") return "proximas";
  if (e === "Finalizada") return "finalizadas";
  return "construccion";
}

export type Avance = { fecha: string; etapa: Etapa; nota?: string };

export type Obra = {
  id: string;
  direccion: string;
  departamento: (typeof DEPARTAMENTOS)[number];
  localidad: string;
  tipo: TipoObra;
  etapa: Etapa;
  actualizada: string;
  /** Posición en el mapa ilustrado (%). En producción: lat/lng del GPS. */
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  /** Variante de la ilustración que reemplaza la foto de muestra. */
  foto: "torre" | "casa" | "complejo" | "local" | "barrio";
  fotos: number;
  cartel?: "Técnico" | "Comercial" | "Ambos" | "Ninguno";
  profesional?: string;
  empresa?: string;
  observaciones?: string;
  bitacora?: Avance[];
  miniaturaUrl?: string;
};

export const OBRAS: Obra[] = [
  {
    id: "1048", direccion: "Viamonte 4520", departamento: "Luján de Cuyo", localidad: "Chacras de Coria",
    tipo: "Complejo de departamentos", etapa: "Estructura", actualizada: "01/12/2026", x: 34, y: 74,
    foto: "complejo", fotos: 5, cartel: "Ambos", profesional: "Arq. Valeria Sosa · Mat. 4721",
    empresa: undefined,
    observaciones: "Tres bloques de planta baja y dos pisos. Cartel de obra con datos del director técnico sobre Viamonte. Grúa torre en el lote.",
    bitacora: [
      { fecha: "12/08/2026", etapa: "Terreno preparado" },
      { fecha: "02/09/2026", etapa: "Excavación" },
      { fecha: "10/10/2026", etapa: "Cimientos" },
      { fecha: "01/12/2026", etapa: "Estructura", nota: "Losa del primer piso terminada en el bloque A." },
    ],
  },
  { id: "1047", direccion: "Av. San Martín 1320", departamento: "Godoy Cruz", localidad: "Godoy Cruz", tipo: "Edificio", etapa: "Mampostería", actualizada: "28/11/2026", x: 47, y: 52, foto: "torre", fotos: 4 },
  { id: "1046", direccion: "Bandera de los Andes 6100", departamento: "Guaymallén", localidad: "Villa Nueva", tipo: "Local comercial", etapa: "Terminaciones", actualizada: "27/11/2026", x: 68, y: 38, foto: "local", fotos: 3 },
  { id: "1045", direccion: "Lateral Acceso Sur 7800", departamento: "Luján de Cuyo", localidad: "Carrodilla", tipo: "Barrio cerrado", etapa: "Excavación", actualizada: "25/11/2026", x: 50, y: 68, foto: "barrio", fotos: 2 },
  { id: "1044", direccion: "Ozamis 950", departamento: "Maipú", localidad: "Maipú", tipo: "Casa", etapa: "Cimientos", actualizada: "24/11/2026", x: 78, y: 64, foto: "casa", fotos: 3 },
  { id: "1043", direccion: "Belgrano 1150", departamento: "Capital", localidad: "Ciudad", tipo: "Edificio", etapa: "Terreno preparado", actualizada: "22/11/2026", x: 50, y: 30, foto: "torre", fotos: 2 },
  { id: "1042", direccion: "Paso de los Andes 2200", departamento: "Las Heras", localidad: "El Challao", tipo: "Dúplex", etapa: "Finalizada", actualizada: "20/11/2026", x: 30, y: 16, foto: "casa", fotos: 5 },
  { id: "1041", direccion: "Calle Tirasso 3400", departamento: "Guaymallén", localidad: "Rodeo de la Cruz", tipo: "Complejo comercial", etapa: "Estructura", actualizada: "18/11/2026", x: 84, y: 30, foto: "local", fotos: 4 },
  { id: "1040", direccion: "Emilio Civit 640", departamento: "Capital", localidad: "Ciudad", tipo: "PH", etapa: "Terminaciones", actualizada: "15/11/2026", x: 38, y: 34, foto: "complejo", fotos: 3 },
];

export const getObra = (id: string) => OBRAS.find((o) => o.id === id);

export type Destacado = {
  id: string; obraId: string; nombre: string; empresa: string; zona: string; departamento: (typeof DEPARTAMENTOS)[number];
  tipo: TipoObra; etapa: Etapa; unidades: string; precio?: string; entrega: string; detalle: string;
  foto: Obra["foto"]; imagen: string;
};
/** Desarrollos destacados: espacios pagos, siempre identificados como "Patrocinado". */
export const DESTACADOS: Destacado[] = [
  { id: "t1", obraId: "1048", nombre: "Terrazas de Chacras", empresa: "Andes Desarrollos", zona: "Chacras de Coria, Luján de Cuyo", departamento: "Luján de Cuyo", tipo: "Complejo de departamentos", etapa: "Estructura", unidades: "24 unidades · 1 a 3 dormitorios", precio: "USD 92.000", entrega: "Dic. 2027", detalle: "Tres bloques con terrazas propias, pileta y cocheras.", foto: "complejo", imagen: "/img/destacados/terrazas-de-chacras.jpg" },
  { id: "t2", obraId: "1047", nombre: "Torre San Martín", empresa: "Grupo Cuyo Habitat", zona: "Godoy Cruz", departamento: "Godoy Cruz", tipo: "Edificio", etapa: "Mampostería", unidades: "38 unidades · monoambientes y 2 dormitorios", precio: "USD 68.000", entrega: "Jun. 2027", detalle: "Sobre Av. San Martín, con locales en planta baja y SUM.", foto: "torre", imagen: "/img/destacados/torre-san-martin.jpg" },
  { id: "t3", obraId: "1041", nombre: "Paseo Tirasso", empresa: "Ladrillo Norte", zona: "Rodeo de la Cruz, Guaymallén", departamento: "Guaymallén", tipo: "Complejo comercial", etapa: "Estructura", unidades: "16 locales comerciales", precio: "USD 54.000", entrega: "Mar. 2027", detalle: "Locales de 40 a 120 m² con estacionamiento propio.", foto: "local", imagen: "/img/destacados/paseo-tirasso.jpg" },
  { id: "t4", obraId: "1045", nombre: "Barrio Los Olivos", empresa: "Viñedos Urbanos", zona: "Carrodilla, Luján de Cuyo", departamento: "Luján de Cuyo", tipo: "Barrio cerrado", etapa: "Excavación", unidades: "62 lotes y casas llave en mano", entrega: "2028", detalle: "Lotes desde 400 m² con seguridad y espacios verdes.", foto: "barrio", imagen: "/img/destacados/barrio-los-olivos.jpg" },
];

export const PLANES = [
  {
    id: "basico", nombre: "Básico", precio: "$0", nota: "Con cuenta registrada",
    items: ["Mapa de obras y datos básicos de la ficha", "Favoritos", "Resumen mensual por email de obras nuevas", "Indicadores generales del observatorio"],
  },
  {
    id: "plus", nombre: "Plus", precio: "$79.000", nota: "por mes",
    items: ["Todo lo de Básico", "Ficha completa: fotos, bitácora, profesional y empresa", "Observatorio completo", "Alertas por zona", "Perfil verificado con WhatsApp", "Solicitud de campañas en Meta Ads"],
  },
  {
    id: "premium", nombre: "Premium", precio: "$119.000", nota: "por mes", destacado: true,
    items: ["Todo lo de Plus", "Herramientas de desarrollador: reclamar obras y cargar información comercial", "1 desarrollo destacado activo"],
  },
];

export const STATS = { obras: 1284, departamentos: 14, nuevasMes: 96 };

/* ---------- Directorio ---------- */
export const PROFESIONES = ["Arquitectos", "Ingenieros", "Maestro Mayor de Obras", "Agrimensores", "Escribanos"] as const;

export type Profesional = { id: string; nombre: string; profesion: (typeof PROFESIONES)[number]; titulo: string; matricula: string; zona: string; detalle: string };
/** Solo se publican perfiles con plan Plus o Premium, verificados (documento guía, módulo 11). */
export const PROFESIONALES: Profesional[] = [
  { id: "p1", nombre: "Valeria Sosa", profesion: "Arquitectos", titulo: "Arquitecta", matricula: "Mat. 4721", zona: "Luján de Cuyo", detalle: "Vivienda unifamiliar y complejos de baja altura." },
  { id: "p2", nombre: "Martín Ferreyra", profesion: "Ingenieros", titulo: "Ingeniero civil", matricula: "Mat. 3188", zona: "Godoy Cruz", detalle: "Cálculo estructural y dirección de obra." },
  { id: "p3", nombre: "Lucía Domínguez", profesion: "Arquitectos", titulo: "Arquitecta", matricula: "Mat. 5204", zona: "Capital", detalle: "Edificios en altura y refuncionalización." },
  { id: "p4", nombre: "Diego Rosales", profesion: "Maestro Mayor de Obras", titulo: "Maestro Mayor de Obras", matricula: "Mat. 1290", zona: "Guaymallén", detalle: "Planos municipales y conducción técnica." },
  { id: "p5", nombre: "Carolina Pérez", profesion: "Agrimensores", titulo: "Agrimensora", matricula: "Mat. 612", zona: "Maipú", detalle: "Mensuras, loteos y estado parcelario." },
  { id: "p6", nombre: "Federico Giménez", profesion: "Escribanos", titulo: "Escribano", matricula: "Reg. 248", zona: "Capital", detalle: "Escrituras, boletos y fideicomisos." },
  { id: "p7", nombre: "Paula Ortiz", profesion: "Ingenieros", titulo: "Ingeniera en construcciones", matricula: "Mat. 4033", zona: "Las Heras", detalle: "Instalaciones y seguridad e higiene." },
  { id: "p8", nombre: "Andrés Molina", profesion: "Arquitectos", titulo: "Arquitecto", matricula: "Mat. 3877", zona: "Maipú", detalle: "Barrios privados y vivienda en serie." },
];

export type Desarrolladora = { id: string; nombre: string; zona: string; obras: number; detalle: string; destacada?: boolean };
export const DESARROLLADORAS: Desarrolladora[] = [
  { id: "d1", nombre: "Andes Desarrollos", zona: "Luján de Cuyo", obras: 4, detalle: "Complejos residenciales en Chacras de Coria y Vistalba.", destacada: true },
  { id: "d2", nombre: "Grupo Cuyo Habitat", zona: "Godoy Cruz", obras: 6, detalle: "Edificios de departamentos sobre ejes comerciales." },
  { id: "d3", nombre: "Ladrillo Norte", zona: "Guaymallén", obras: 3, detalle: "Locales y complejos comerciales." },
  { id: "d4", nombre: "Viñedos Urbanos", zona: "Maipú", obras: 2, detalle: "Barrios cerrados con lotes y casas llave en mano." },
];

export type Organismo = { id: string; nombre: string; tipo: string; zona: string; detalle: string };
/** Los organismos figuran siempre, con cualquier plan. */
export const ORGANISMOS: Organismo[] = [
  { id: "o1", nombre: "Dirección de Obras Privadas", tipo: "Municipio", zona: "Capital", detalle: "Permisos de edificación e inspecciones." },
  { id: "o2", nombre: "Oficina de Catastro", tipo: "Municipio", zona: "Godoy Cruz", detalle: "Certificados catastrales y numeración domiciliaria." },
  { id: "o3", nombre: "Colegio de Arquitectos", tipo: "Colegio profesional", zona: "Capital", detalle: "Matriculación y visado de planos." },
  { id: "o4", nombre: "Consejo de Ingenieros y Agrimensores", tipo: "Colegio profesional", zona: "Capital", detalle: "Matrículas y aranceles de referencia." },
];

/* ---------- Perfiles públicos (datos que se completan desde Mi cuenta → Perfil) ---------- */
const ESPECIALIDADES: Record<(typeof PROFESIONES)[number], string[]> = {
  Arquitectos: ["Proyecto y dirección de obra", "Vivienda unifamiliar", "Complejos residenciales", "Refacciones"],
  Ingenieros: ["Cálculo estructural", "Dirección técnica", "Instalaciones", "Seguridad e higiene"],
  "Maestro Mayor de Obras": ["Planos municipales", "Conducción técnica", "Relevamientos", "Presupuestos"],
  Agrimensores: ["Mensuras", "Loteos", "Estado parcelario", "Relevamiento topográfico"],
  Escribanos: ["Escrituras", "Boletos de compraventa", "Fideicomisos", "Certificaciones"],
};

/** Datos de muestra del perfil público de un profesional. */
export const perfilProfesional = (p: Profesional) => ({
  especialidades: ESPECIALIDADES[p.profesion],
  zonas: [p.zona, "Capital", "Godoy Cruz"].filter((z, i, a) => a.indexOf(z) === i),
  vence: "31/03/2027",
  web: `${p.nombre.split(" ")[1]?.toLowerCase() ?? "estudio"}estudio.com.ar`,
  descripcion: `${p.titulo} con más de 12 años de experiencia en Mendoza. ${p.detalle} Trabajo con clientes particulares y desarrolladoras, desde el anteproyecto hasta el final de obra.`,
  obras: OBRAS.filter((o) => o.departamento === p.zona).concat(OBRAS).filter((o, i, a) => a.indexOf(o) === i).slice(0, 3),
});

/** Datos de muestra del perfil público de una empresa desarrolladora. */
export const perfilDesarrolladora = (d: Desarrolladora) => ({
  web: `${d.nombre.toLowerCase().replace(/\s+/g, "")}.com.ar`,
  tipos: ["Complejos de departamentos", "Barrios cerrados", "Locales comerciales"],
  descripcion: `${d.detalle} Desarrollamos proyectos propios y en fideicomiso, con financiación en pesos y dólares.`,
  destacados: DESTACADOS.filter((x) => x.empresa === d.nombre),
  obras: OBRAS.filter((o) => o.departamento === d.zona).concat(OBRAS).filter((o, i, a) => a.indexOf(o) === i).slice(0, d.obras > 3 ? 4 : 3),
});
