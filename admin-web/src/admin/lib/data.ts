/**
 * Datos de muestra del administrador web. En producción vienen de la API.
 * Fecha de referencia del diseño: 4 de diciembre de 2026.
 */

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

export type TipoObra = (typeof TIPOS_OBRA)[number];
export type Etapa = (typeof ETAPAS)[number];
export type Departamento = (typeof DEPARTAMENTOS)[number];

export type GrupoEtapa = "proximas" | "construccion" | "finalizadas";
export const GRUPOS: Record<GrupoEtapa, { label: string; color: string; badge: "blue" | "green" | "navy" }> = {
  proximas: { label: "Próximas", color: "#01559a", badge: "blue" },
  construccion: { label: "En construcción", color: "#07b231", badge: "green" },
  finalizadas: { label: "Finalizadas", color: "#002955", badge: "navy" },
};
export function grupoDeEtapa(e: Etapa): GrupoEtapa {
  if (e === "Terreno preparado" || e === "Excavación") return "proximas";
  if (e === "Finalizada") return "finalizadas";
  return "construccion";
}

/** Fotos permitidas por obra (documento guía de diseño). */
export const MAX_FOTOS = 5;

/* ---------- Moderación ---------- */

/** Revisión cada 15 días. Tanda actual. */
export const TANDA = { desde: "01/12/2026", hasta: "15/12/2026", etiqueta: "1 al 15 de diciembre", diasRestantes: 11, resueltas: 14 };

export const MOTIVOS_RECHAZO = [
  "Fotos borrosas o insuficientes",
  "La ubicación no coincide con las fotos",
  "No es una obra en construcción",
  "Datos incompletos o incorrectos",
  "Fotos de internet o de terceros",
  "Otro motivo",
] as const;

/** Obras ya aprobadas, para el mapa de cercanas y la marca de duplicada. */
export type ObraExistente = {
  id: string; direccion: string; tipo: TipoObra; etapa: Etapa; departamento: Departamento;
  relevador: string; registrada: string; foto: string; x: number; y: number;
};
export const OBRAS: ObraExistente[] = [
  { id: "1048", direccion: "Viamonte 4520", tipo: "Complejo de departamentos", etapa: "Estructura", departamento: "Luján de Cuyo", relevador: "Sofía Aguirre", registrada: "12/08/2026", foto: "/img/obras/1048.jpg", x: 34, y: 74 },
  { id: "1047", direccion: "Av. San Martín 1320", tipo: "Edificio", etapa: "Mampostería", departamento: "Godoy Cruz", relevador: "Julián Ríos", registrada: "03/09/2026", foto: "/img/obras/1047.jpg", x: 47, y: 52 },
  { id: "1046", direccion: "Bandera de los Andes 6100", tipo: "Local comercial", etapa: "Terminaciones", departamento: "Guaymallén", relevador: "Camila Funes", registrada: "21/09/2026", foto: "/img/obras/1046.jpg", x: 68, y: 38 },
  { id: "1045", direccion: "Lateral Acceso Sur 7800", tipo: "Barrio cerrado", etapa: "Excavación", departamento: "Luján de Cuyo", relevador: "Sofía Aguirre", registrada: "25/11/2026", foto: "/img/obras/1045.jpg", x: 50, y: 68 },
  { id: "1044", direccion: "Ozamis 950", tipo: "Casa", etapa: "Cimientos", departamento: "Maipú", relevador: "Tomás Videla", registrada: "24/11/2026", foto: "/img/obras/1044.jpg", x: 78, y: 64 },
  { id: "1043", direccion: "Belgrano 1150", tipo: "Edificio", etapa: "Terreno preparado", departamento: "Capital", relevador: "Julián Ríos", registrada: "22/11/2026", foto: "/img/obras/1043.jpg", x: 50, y: 30 },
  { id: "1042", direccion: "Paso de los Andes 2200", tipo: "Dúplex", etapa: "Finalizada", departamento: "Las Heras", relevador: "Camila Funes", registrada: "20/07/2026", foto: "/img/obras/1042.jpg", x: 30, y: 16 },
  { id: "1041", direccion: "Calle Tirasso 3400", tipo: "Complejo comercial", etapa: "Estructura", departamento: "Guaymallén", relevador: "Tomás Videla", registrada: "18/10/2026", foto: "/img/obras/1041.jpg", x: 84, y: 30 },
  { id: "1040", direccion: "Emilio Civit 640", tipo: "PH", etapa: "Terminaciones", departamento: "Capital", relevador: "Sofía Aguirre", registrada: "15/09/2026", foto: "/img/obras/1040.jpg", x: 38, y: 34 },
];

export type Envio = {
  id: string;
  /** "obra": obra nueva. "avance": nueva etapa de una obra ya aprobada. */
  clase: "obra" | "avance";
  obraId?: string;
  tipo: TipoObra;
  etapa: Etapa;
  etapaAnterior?: Etapa;
  direccion: string;
  departamento: Departamento;
  localidad: string;
  gps: string;
  x: number;
  y: number;
  relevadorId: string;
  fecha: string;
  fotos: string[];
  cartel?: "Técnico" | "Comercial" | "Ambos" | "Ninguno";
  nota?: string;
  /** Cargada sin conexión y sincronizada después. */
  sinConexion?: boolean;
  /** Obra aprobada a menos de 80 m. */
  cercana?: { obraId: string; distancia: number };
};

const f = (id: string) => `/img/obras/${id}.jpg`;

export const ENVIOS: Envio[] = [
  { id: "E-2291", clase: "obra", tipo: "Edificio", etapa: "Excavación", direccion: "Av. San Martín 1290", departamento: "Godoy Cruz", localidad: "Godoy Cruz", gps: "-32.9265, -68.8442", x: 48, y: 54, relevadorId: "r2", fecha: "04/12/2026 09:12", fotos: [f("1047"), f("1043"), f("1041")], cartel: "Técnico", nota: "Cartel con datos del director técnico. Movimiento de suelos en todo el frente.", cercana: { obraId: "1047", distancia: 35 } },
  { id: "E-2290", clase: "avance", obraId: "1048", tipo: "Complejo de departamentos", etapa: "Mampostería", etapaAnterior: "Estructura", direccion: "Viamonte 4520", departamento: "Luján de Cuyo", localidad: "Chacras de Coria", gps: "-33.0012, -68.8771", x: 34, y: 74, relevadorId: "r1", fecha: "03/12/2026 18:40", fotos: [f("1048-2"), f("1048-3"), f("1048")], nota: "Ladrillo visto en el bloque A, B todavía en estructura." },
  { id: "E-2289", clase: "obra", tipo: "Casa", etapa: "Cimientos", direccion: "Mitre 2875", departamento: "Maipú", localidad: "Gutiérrez", gps: "-32.9601, -68.7902", x: 82, y: 58, relevadorId: "r4", fecha: "03/12/2026 16:05", fotos: [f("1044"), f("1042")], cartel: "Ninguno", sinConexion: true },
  { id: "E-2288", clase: "obra", tipo: "Local comercial", etapa: "Estructura", direccion: "Bandera de los Andes 6150", departamento: "Guaymallén", localidad: "Villa Nueva", gps: "-32.8987, -68.7915", x: 69, y: 39, relevadorId: "r3", fecha: "03/12/2026 11:22", fotos: [f("1046")], cartel: "Comercial", cercana: { obraId: "1046", distancia: 60 } },
  { id: "E-2287", clase: "avance", obraId: "1045", tipo: "Barrio cerrado", etapa: "Cimientos", etapaAnterior: "Excavación", direccion: "Lateral Acceso Sur 7800", departamento: "Luján de Cuyo", localidad: "Carrodilla", gps: "-32.9790, -68.8530", x: 50, y: 68, relevadorId: "r1", fecha: "02/12/2026 17:48", fotos: [f("1045"), f("1041")] },
  { id: "E-2286", clase: "obra", tipo: "Complejo de departamentos", etapa: "Terreno preparado", direccion: "Paso de los Andes 2410", departamento: "Las Heras", localidad: "El Challao", gps: "-32.8571, -68.8722", x: 27, y: 19, relevadorId: "r5", fecha: "02/12/2026 10:31", fotos: [f("1040"), f("1043"), f("1048-3"), f("1045")], cartel: "Ambos", nota: "Lote cercado con cartel de venta de unidades en pozo." },
  { id: "E-2285", clase: "obra", tipo: "Desconocido", etapa: "Desconocido", direccion: "Rodríguez Peña 3100", departamento: "Guaymallén", localidad: "Rodeo de la Cruz", gps: "-32.9210, -68.7480", x: 86, y: 34, relevadorId: "r6", fecha: "01/12/2026 19:02", fotos: [f("1041")], cartel: "Ninguno", nota: "No se ve bien desde la calle." },
  { id: "E-2284", clase: "avance", obraId: "1043", tipo: "Edificio", etapa: "Excavación", etapaAnterior: "Terreno preparado", direccion: "Belgrano 1150", departamento: "Capital", localidad: "Ciudad", gps: "-32.8895, -68.8458", x: 50, y: 30, relevadorId: "r2", fecha: "01/12/2026 12:15", fotos: [f("1043"), f("1047")] },
  { id: "E-2283", clase: "obra", tipo: "PH", etapa: "Mampostería", direccion: "Emilio Civit 655", departamento: "Capital", localidad: "Ciudad", gps: "-32.8930, -68.8530", x: 39, y: 35, relevadorId: "r3", fecha: "01/12/2026 09:47", fotos: [f("1040"), f("1042"), f("1044")], cartel: "Técnico", cercana: { obraId: "1040", distancia: 20 } },
];

/* ---------- Relevadores ---------- */

export type EstadoRelevador = "pendiente" | "habilitado" | "bloqueado";
export type Relevador = {
  id: string; nombre: string; email: string; telefono: string; departamento: Departamento;
  /** Alias o CBU de cobro, cargado por el relevador al registrarse. */
  alias: string; registro: string; estado: EstadoRelevador; motivoBloqueo?: string;
  /** Mes en curso (diciembre). */
  obrasMes: number; avancesMes: number; rechazadasMes: number; ultimaCarga?: string;
};

export const RELEVADORES: Relevador[] = [
  { id: "r1", nombre: "Sofía Aguirre", email: "sofia.aguirre@mail.com", telefono: "261 555-0142", departamento: "Luján de Cuyo", alias: "sofi.aguirre.mp", registro: "02/06/2026", estado: "habilitado", obrasMes: 3, avancesMes: 4, rechazadasMes: 0, ultimaCarga: "03/12/2026" },
  { id: "r2", nombre: "Julián Ríos", email: "julian.rios@mail.com", telefono: "261 555-0177", departamento: "Godoy Cruz", alias: "julian.rios.uala", registro: "15/06/2026", estado: "habilitado", obrasMes: 2, avancesMes: 3, rechazadasMes: 1, ultimaCarga: "04/12/2026" },
  { id: "r3", nombre: "Camila Funes", email: "cami.funes@mail.com", telefono: "261 555-0118", departamento: "Guaymallén", alias: "camila.funes.bna", registro: "01/07/2026", estado: "habilitado", obrasMes: 2, avancesMes: 1, rechazadasMes: 0, ultimaCarga: "03/12/2026" },
  { id: "r4", nombre: "Tomás Videla", email: "tomas.videla@mail.com", telefono: "261 555-0190", departamento: "Maipú", alias: "tomas.videla.mp", registro: "20/07/2026", estado: "habilitado", obrasMes: 1, avancesMes: 2, rechazadasMes: 0, ultimaCarga: "03/12/2026" },
  { id: "r5", nombre: "Lautaro Gómez", email: "lautaro.gomez@mail.com", telefono: "261 555-0133", departamento: "Las Heras", alias: "lauti.gomez", registro: "09/09/2026", estado: "habilitado", obrasMes: 1, avancesMes: 0, rechazadasMes: 2, ultimaCarga: "02/12/2026" },
  { id: "r6", nombre: "Martina Quiroga", email: "martina.q@mail.com", telefono: "261 555-0165", departamento: "Guaymallén", alias: "martu.quiroga.bbva", registro: "28/10/2026", estado: "habilitado", obrasMes: 1, avancesMes: 0, rechazadasMes: 0, ultimaCarga: "01/12/2026" },
  { id: "r7", nombre: "Nicolás Herrera", email: "nico.herrera@mail.com", telefono: "261 555-0104", departamento: "Capital", alias: "nico.herrera.mp", registro: "02/12/2026", estado: "pendiente", obrasMes: 0, avancesMes: 0, rechazadasMes: 0 },
  { id: "r8", nombre: "Valentina Ortiz", email: "valen.ortiz@mail.com", telefono: "261 555-0151", departamento: "Godoy Cruz", alias: "valen.ortiz.galicia", registro: "03/12/2026", estado: "pendiente", obrasMes: 0, avancesMes: 0, rechazadasMes: 0 },
  { id: "r9", nombre: "Ezequiel Pérez", email: "eze.perez@mail.com", telefono: "261 555-0186", departamento: "Maipú", alias: "eze.perez.mp", registro: "04/12/2026", estado: "pendiente", obrasMes: 0, avancesMes: 0, rechazadasMes: 0 },
  { id: "r10", nombre: "Bruno Lucero", email: "bruno.lucero@mail.com", telefono: "261 555-0129", departamento: "Las Heras", alias: "bruno.lucero.mp", registro: "11/08/2026", estado: "bloqueado", motivoBloqueo: "Subió fotos de internet en tres obras.", obrasMes: 0, avancesMes: 0, rechazadasMes: 0, ultimaCarga: "14/11/2026" },
];

export const getRelevador = (id: string) => RELEVADORES.find((r) => r.id === id);

/**
 * Valores que se pagan al relevador (de muestra). Se editan en Configuración › Valores para relevadores.
 * Por obra según su tipo, y un valor fijo por cada avance aprobado.
 */
export const VALOR_OBRA: Record<TipoObra, number> = {
  "Casa": 2500, "Edificio": 6000, "Dúplex": 3000, "PH": 3000, "Complejo de departamentos": 6000,
  "Barrio abierto": 5000, "Barrio cerrado": 5000, "Complejo comercial": 5000, "Local comercial": 3500, "Desconocido": 1500,
};
export const VALOR_AVANCE = 1200;

/** Liquidación con corte mensual. Último mes cerrado: noviembre. */
export type Liquidacion = { relevadorId: string; obras: { tipo: TipoObra; cantidad: number }[]; avances: number; pagado?: string };
export const LIQUIDACION = {
  periodo: "Noviembre 2026",
  corte: "30/11/2026",
  pagarAntes: "10/12/2026",
  filas: [
    { relevadorId: "r1", obras: [{ tipo: "Barrio cerrado", cantidad: 1 }, { tipo: "Casa", cantidad: 4 }, { tipo: "Edificio", cantidad: 1 }], avances: 7 },
    { relevadorId: "r2", obras: [{ tipo: "Edificio", cantidad: 2 }, { tipo: "PH", cantidad: 1 }], avances: 5 },
    { relevadorId: "r3", obras: [{ tipo: "Local comercial", cantidad: 2 }, { tipo: "Casa", cantidad: 2 }], avances: 3, pagado: "02/12/2026" },
    { relevadorId: "r4", obras: [{ tipo: "Casa", cantidad: 3 }, { tipo: "Complejo comercial", cantidad: 1 }], avances: 4 },
    { relevadorId: "r5", obras: [{ tipo: "Dúplex", cantidad: 1 }], avances: 1 },
    { relevadorId: "r10", obras: [{ tipo: "Casa", cantidad: 1 }], avances: 0 },
  ] as Liquidacion[],
};

export function totalLiquidacion(l: Liquidacion) {
  const obras = l.obras.reduce((s, o) => s + VALOR_OBRA[o.tipo] * o.cantidad, 0);
  return { obras, avances: l.avances * VALOR_AVANCE, total: obras + l.avances * VALOR_AVANCE, cantidadObras: l.obras.reduce((s, o) => s + o.cantidad, 0) };
}

export const pesos = (n: number) => "$" + n.toLocaleString("es-AR");

/* ---------- Tablero ---------- */

export const SUSCRIPTORES = { basico: 1840, plus: 126, premium: 38, precioPlus: 79000, precioPremium: 119000 };

export const PENDIENTES_OTROS = [
  { modulo: "Verificación de registros", href: "/acc-adm/verificaciones", cantidad: 4, detalle: "1 vence en 2 días (plazo de 7 días)", urgente: true },
  { modulo: "Reclamos de obra", href: "/acc-adm/reclamos", cantidad: 2, detalle: "Desarrolladores que dicen ser dueños de una obra" },
  { modulo: "Pedidos de retiro", href: "/acc-adm/retiros", cantidad: 2, detalle: "El dueño pide sacar su obra del portal" },
  { modulo: "Meta Ads", href: "/acc-adm/meta-ads", cantidad: 3, detalle: "Solicitudes de campaña para cotizar" },
  { modulo: "Destacados", href: "/acc-adm/destacados", cantidad: 2, detalle: "Solicitudes de desarrollo destacado" },
];

/** Obras aprobadas por semana (últimas 8). */
export const APROBADAS_SEMANA = [
  { semana: "13/10", n: 18 }, { semana: "20/10", n: 22 }, { semana: "27/10", n: 19 }, { semana: "03/11", n: 27 },
  { semana: "10/11", n: 24 }, { semana: "17/11", n: 31 }, { semana: "24/11", n: 29 }, { semana: "01/12", n: 14 },
];

export const ACTIVIDAD = [
  { quien: "Lucía (admin)", que: "aprobó la obra Viamonte 4520 (avance a Estructura)", cuando: "Hoy 10:15" },
  { quien: "Lucía (admin)", que: "rechazó Ruta 40 km 3 · Fotos borrosas o insuficientes", cuando: "Hoy 10:02" },
  { quien: "Marcos (super)", que: "habilitó a Martina Quiroga como relevadora", cuando: "Ayer 17:30" },
  { quien: "Marcos (super)", que: "marcó como pagada la liquidación de Camila Funes", cuando: "02/12 12:40" },
  { quien: "Lucía (admin)", que: "verificó el registro de Andes Desarrollos (empresa)", cuando: "01/12 16:05" },
];

/* ---------- Verificación de registros ---------- */

/** Profesionales, empresas desarrolladoras y organismos se verifican. Plazo de respuesta: 7 días. */
export const PLAZO_VERIFICACION = 7;

export type TipoCuenta = "profesional" | "empresa" | "organismo";
export const TIPO_CUENTA_LABEL: Record<TipoCuenta, string> = { profesional: "Profesional", empresa: "Empresa desarrolladora", organismo: "Organismo" };

export type Documento = { nombre: string; tipo: "imagen" | "pdf"; peso: string; etiqueta: string };
export type Registro = {
  id: string; tipo: TipoCuenta; nombre: string; email: string; telefono: string;
  /** Días que pasaron desde que se registró (fecha de referencia 04/12/2026). */
  diasDesde: number; fecha: string;
  plan: "Básico" | "Plus" | "Premium";
  estado: "pendiente" | "esperando" | "aprobado" | "rechazado";
  profesion?: string; matricula?: string; colegio?: string; vencimientoMatricula?: string;
  razonSocial?: string; nombreComercial?: string; cargo?: string; cuit?: string;
  organismo?: string; tipoOrganismo?: string; nivel?: string; emailInstitucional?: string;
  zona: string; documentos: Documento[]; motivo?: string; nota?: string;
};

export const REGISTROS: Registro[] = [
  { id: "V-118", tipo: "profesional", nombre: "Florencia Gil", email: "flor.gil.arq@mail.com", telefono: "261 555-0211", diasDesde: 5, fecha: "29/11/2026", plan: "Plus", estado: "pendiente", profesion: "Arquitecto/a", matricula: "Mat. 5390", colegio: "Colegio de Arquitectos de Mendoza", vencimientoMatricula: "31/03/2027", zona: "Godoy Cruz", documentos: [{ nombre: "matricula-frente.jpg", tipo: "imagen", peso: "1,2 MB", etiqueta: "Constancia de matrícula" }] },
  { id: "V-119", tipo: "empresa", nombre: "Rodrigo Salinas", email: "rsalinas@altosdelsol.com.ar", telefono: "261 555-0234", diasDesde: 4, fecha: "30/11/2026", plan: "Premium", estado: "pendiente", razonSocial: "Altos del Sol Desarrollos S.A.", nombreComercial: "Altos del Sol", cargo: "Socio gerente", cuit: "30-71234567-8", zona: "Luján de Cuyo", documentos: [{ nombre: "constancia-cuit.pdf", tipo: "pdf", peso: "240 KB", etiqueta: "Constancia de CUIT" }, { nombre: "poder-representacion.pdf", tipo: "pdf", peso: "1,8 MB", etiqueta: "Documentación de representación" }] },
  { id: "V-120", tipo: "profesional", nombre: "Gonzalo Arce", email: "gonzalo.arce.ing@mail.com", telefono: "261 555-0247", diasDesde: 3, fecha: "01/12/2026", plan: "Plus", estado: "pendiente", profesion: "Ingeniero/a", matricula: "Mat. 2954", colegio: "Consejo Profesional de Ingenieros de Mendoza", vencimientoMatricula: "15/11/2026", zona: "Maipú", documentos: [{ nombre: "carnet-matricula.jpg", tipo: "imagen", peso: "860 KB", etiqueta: "Constancia de matrícula" }], nota: "La fecha de vencimiento que cargó ya pasó." },
  { id: "V-121", tipo: "organismo", nombre: "Mariana Lucero", email: "mlucero@lasheras.gob.ar", telefono: "261 555-0258", diasDesde: 1, fecha: "03/12/2026", plan: "Básico", estado: "pendiente", organismo: "Municipalidad de Las Heras", tipoOrganismo: "Municipio", nivel: "Municipal", cargo: "Directora de Obras Privadas", cuit: "30-99914321-5", emailInstitucional: "obrasprivadas@lasheras.gob.ar", zona: "Las Heras", documentos: [{ nombre: "nota-designacion.pdf", tipo: "pdf", peso: "410 KB", etiqueta: "Nota oficial o acto de designación" }] },
  { id: "V-117", tipo: "profesional", nombre: "Hernán Bustos", email: "hbustos.mmo@mail.com", telefono: "261 555-0199", diasDesde: 6, fecha: "28/11/2026", plan: "Básico", estado: "esperando", profesion: "Maestro Mayor de Obras", matricula: "Mat. 1544", colegio: "Colegio de Técnicos de Mendoza", vencimientoMatricula: "30/06/2027", zona: "Guaymallén", documentos: [{ nombre: "matricula.jpg", tipo: "imagen", peso: "540 KB", etiqueta: "Constancia de matrícula" }], motivo: "La foto de la matrícula está cortada: pedimos una completa." },
  { id: "V-110", tipo: "empresa", nombre: "Paula Ferrari", email: "pferrari@andesdesarrollos.com", telefono: "261 555-0170", diasDesde: 9, fecha: "25/11/2026", plan: "Premium", estado: "aprobado", razonSocial: "Andes Desarrollos S.R.L.", nombreComercial: "Andes Desarrollos", cargo: "Directora comercial", cuit: "30-70987654-1", zona: "Luján de Cuyo", documentos: [{ nombre: "cuit.pdf", tipo: "pdf", peso: "200 KB", etiqueta: "Constancia de CUIT" }, { nombre: "estatuto.pdf", tipo: "pdf", peso: "2,4 MB", etiqueta: "Documentación de representación" }] },
  { id: "V-108", tipo: "profesional", nombre: "Valeria Sosa", email: "vsosa.arq@mail.com", telefono: "261 555-0122", diasDesde: 14, fecha: "20/11/2026", plan: "Plus", estado: "aprobado", profesion: "Arquitecto/a", matricula: "Mat. 4721", colegio: "Colegio de Arquitectos de Mendoza", vencimientoMatricula: "31/12/2026", zona: "Luján de Cuyo", documentos: [{ nombre: "matricula.jpg", tipo: "imagen", peso: "1 MB", etiqueta: "Constancia de matrícula" }] },
  { id: "V-105", tipo: "profesional", nombre: "Ramiro Paz", email: "ramiro.paz@mail.com", telefono: "261 555-0101", diasDesde: 18, fecha: "16/11/2026", plan: "Básico", estado: "rechazado", profesion: "Agrimensor/a", matricula: "Mat. 0", colegio: "Consejo de Agrimensura", zona: "Capital", documentos: [{ nombre: "foto.jpg", tipo: "imagen", peso: "300 KB", etiqueta: "Constancia de matrícula" }], motivo: "La matrícula no figura en el padrón del consejo." },
];

/** Profesionales verificados cuya matrícula vence pronto (según la fecha que cargaron). */
export const MATRICULAS_POR_VENCER = [
  { nombre: "Valeria Sosa", profesion: "Arquitecta", matricula: "Mat. 4721", vence: "31/12/2026", dias: 27 },
  { nombre: "Martín Ferreyra", profesion: "Ingeniero civil", matricula: "Mat. 3188", vence: "15/01/2027", dias: 42 },
  { nombre: "Carolina Pérez", profesion: "Agrimensora", matricula: "Mat. 612", vence: "31/01/2027", dias: 58 },
];

export const MOTIVOS_RECHAZO_REGISTRO = [
  "La matrícula no figura en el padrón",
  "La documentación no es legible",
  "Los datos no coinciden con la documentación",
  "CUIT inválido o no corresponde a la empresa",
  "No acredita representar al organismo",
  "Otro motivo",
] as const;

/* ---------- Historial de valores para relevadores ---------- */
export const HISTORIAL_VALORES = [
  { fecha: "01/11/2026", quien: "Marcos (super)", cambio: "Edificio y Complejo de departamentos: $5.000 → $6.000. Avance: $1.000 → $1.200.", desde: "01/11/2026" },
  { fecha: "15/08/2026", quien: "Marcos (super)", cambio: "Se agregó el tipo Barrio abierto con $5.000.", desde: "15/08/2026" },
  { fecha: "01/06/2026", quien: "Marcos (super)", cambio: "Valores iniciales.", desde: "01/06/2026" },
];

/* ---------- Reclamos de obra y pedidos de retiro ---------- */

export type EstadoSolicitud = "nueva" | "gestion" | "aceptada" | "rechazada";
export type Nota = { fecha: string; quien: string; texto: string };
export type Solicitud = {
  id: string; obraId: string;
  nombre: string;
  /** Empresa y cargo (reclamo) o relación con la obra (retiro). */
  detalle: string;
  email: string; telefono: string; fecha: string; diasDesde: number;
  mensaje: string; adjuntos: Documento[];
  estado: EstadoSolicitud; notas: Nota[]; resolucion?: string;
  plan?: string; alerta?: string;
};

/** Reclamos: un desarrollador (Premium) dice ser dueño de una obra. Se verifica por fuera y se vincula la obra a la empresa. */
export const RECLAMOS: Solicitud[] = [
  { id: "R-031", obraId: "1047", nombre: "Grupo Cuyo Habitat S.A.", detalle: "Esteban Morales · Gerente de proyectos", email: "emorales@cuyohabitat.com.ar", telefono: "261 555-0301", fecha: "02/12/2026", diasDesde: 2, plan: "Premium", estado: "nueva", notas: [],
    mensaje: "Somos los desarrolladores de la Torre San Martín. Adjuntamos el permiso de obra municipal a nombre de la empresa. Queremos cargar la información comercial y las unidades disponibles.",
    adjuntos: [{ nombre: "permiso-obra-GC-2026-118.pdf", tipo: "pdf", peso: "1,1 MB", etiqueta: "Permiso de obra" }] },
  { id: "R-030", obraId: "1045", nombre: "Viñedos Urbanos S.R.L.", detalle: "Lucía Pons · Socia", email: "lpons@vinedosurbanos.com", telefono: "261 555-0312", fecha: "30/11/2026", diasDesde: 4, plan: "Premium", estado: "gestion",
    notas: [{ fecha: "01/12/2026", quien: "Lucía (admin)", texto: "Llamé al teléfono del cartel de obra: confirman que es de Viñedos Urbanos. Falta que manden el plano aprobado." }],
    mensaje: "El Barrio Los Olivos es nuestro. Adjunto foto del cartel de obra con nuestro logo.",
    adjuntos: [{ nombre: "cartel-obra.jpg", tipo: "imagen", peso: "2,3 MB", etiqueta: "Foto del cartel" }],
    alerta: "Otra empresa (Ladrillo Norte) reclamó esta obra el 20/11 y fue rechazada." },
  { id: "R-028", obraId: "1048", nombre: "Andes Desarrollos S.R.L.", detalle: "Paula Ferrari · Directora comercial", email: "pferrari@andesdesarrollos.com", telefono: "261 555-0170", fecha: "22/11/2026", diasDesde: 12, plan: "Premium", estado: "aceptada",
    notas: [{ fecha: "24/11/2026", quien: "Marcos (super)", texto: "Verificado con la escritura del terreno." }], resolucion: "Obra vinculada a Andes Desarrollos.",
    mensaje: "Somos los desarrolladores de Terrazas de Chacras.", adjuntos: [{ nombre: "escritura.pdf", tipo: "pdf", peso: "3,2 MB", etiqueta: "Escritura" }] },
  { id: "R-027", obraId: "1045", nombre: "Ladrillo Norte S.A.", detalle: "Diego Ramos · Apoderado", email: "dramos@ladrillonorte.com", telefono: "261 555-0333", fecha: "20/11/2026", diasDesde: 14, plan: "Premium", estado: "rechazada",
    notas: [], resolucion: "La documentación no corresponde a la obra.", mensaje: "Reclamamos la obra de Lateral Acceso Sur.", adjuntos: [{ nombre: "nota.pdf", tipo: "pdf", peso: "120 KB", etiqueta: "Nota" }] },
];

/** Pedidos de retiro: el dueño pide sacar su obra del portal (formulario del portal web). */
export const RETIROS: Solicitud[] = [
  { id: "P-014", obraId: "1044", nombre: "Graciela Ortega", detalle: "Propietaria de la vivienda", email: "gortega@mail.com", telefono: "261 555-0401", fecha: "03/12/2026", diasDesde: 1, estado: "nueva", notas: [],
    mensaje: "Es mi casa particular y no quiero que aparezca la dirección ni las fotos en internet.",
    adjuntos: [{ nombre: "impuesto-inmobiliario.pdf", tipo: "pdf", peso: "380 KB", etiqueta: "Comprobante de titularidad" }] },
  { id: "P-013", obraId: "1042", nombre: "Jorge Medina", detalle: "Vecino", email: "jmedina@mail.com", telefono: "261 555-0412", fecha: "01/12/2026", diasDesde: 3, estado: "nueva", notas: [],
    mensaje: "Pido que saquen esta obra porque se ve mi casa en las fotos.", adjuntos: [],
    alerta: "No acredita ser dueño de la obra. Si se ve su propiedad, se puede limpiar la foto en lugar de ocultar la obra." },
  { id: "P-011", obraId: "1040", nombre: "Constructora Maipo", detalle: "Empresa constructora", email: "info@maipo.com.ar", telefono: "261 555-0423", fecha: "18/11/2026", diasDesde: 16, estado: "aceptada",
    notas: [{ fecha: "19/11/2026", quien: "Lucía (admin)", texto: "Confirmado por teléfono con el titular." }], resolucion: "Obra oculta del portal.", mensaje: "Pedimos retirar la obra por pedido del comitente.", adjuntos: [] },
];

/* ---------- Meta Ads ---------- */

/** Solo planes pagos. La cotización y el valor del servicio se acuerdan por fuera de la suscripción. */
export type EstadoAds = "nueva" | "cotizada" | "curso" | "terminada" | "descartada";
export const ESTADOS_ADS: { id: EstadoAds; label: string }[] = [
  { id: "nueva", label: "Nuevas" }, { id: "cotizada", label: "Cotizadas" }, { id: "curso", label: "En curso" },
  { id: "terminada", label: "Terminadas" }, { id: "descartada", label: "Descartadas" },
];
export type SolicitudAds = {
  id: string; cliente: string; contacto: string; email: string; telefono: string; plan: "Plus" | "Premium";
  fecha: string; objetivo: string; duracion: string; tieneVideos: boolean; tieneImagenes: boolean;
  desarrollo?: string; descripcion: string; estado: EstadoAds;
  cotizacion?: number; inicio?: string; fin?: string; notas: Nota[];
};
export const SOLICITUDES_ADS: SolicitudAds[] = [
  { id: "M-022", cliente: "Grupo Cuyo Habitat", contacto: "Esteban Morales", email: "emorales@cuyohabitat.com.ar", telefono: "261 555-0301", plan: "Premium", fecha: "03/12/2026", objetivo: "Vender unidades", duracion: "1 mes", tieneVideos: true, tieneImagenes: true, desarrollo: "Torre San Martín", estado: "nueva", notas: [],
    descripcion: "Queremos promocionar los últimos 8 departamentos de 2 dormitorios. Público: parejas jóvenes de Godoy Cruz y Capital. Tenemos un video del avance de obra y renders." },
  { id: "M-021", cliente: "Arq. Florencia Gil", contacto: "Florencia Gil", email: "flor.gil.arq@mail.com", telefono: "261 555-0211", plan: "Plus", fecha: "02/12/2026", objetivo: "Conseguir contactos", duracion: "15 días", tieneVideos: false, tieneImagenes: true, estado: "nueva", notas: [],
    descripcion: "Soy arquitecta y quiero conseguir clientes para proyectos de vivienda unifamiliar en Luján y Godoy Cruz. Tengo fotos de obras terminadas." },
  { id: "M-020", cliente: "Ladrillo Norte", contacto: "Diego Ramos", email: "dramos@ladrillonorte.com", telefono: "261 555-0333", plan: "Premium", fecha: "28/11/2026", objetivo: "Dar a conocer el desarrollo", duracion: "2 meses", tieneVideos: false, tieneImagenes: false, desarrollo: "Paseo Tirasso", estado: "nueva", notas: [],
    descripcion: "Lanzamos la preventa de locales comerciales. No tenemos material, necesitamos que nos ayuden con las piezas." },
  { id: "M-018", cliente: "Andes Desarrollos", contacto: "Paula Ferrari", email: "pferrari@andesdesarrollos.com", telefono: "261 555-0170", plan: "Premium", fecha: "20/11/2026", objetivo: "Vender unidades", duracion: "1 mes", tieneVideos: true, tieneImagenes: true, desarrollo: "Terrazas de Chacras", estado: "cotizada", cotizacion: 450000,
    notas: [{ fecha: "22/11/2026", quien: "Marcos (super)", texto: "Cotización enviada por WhatsApp. Esperan aprobación del directorio." }], descripcion: "Campaña para las unidades de 3 dormitorios con terraza." },
  { id: "M-015", cliente: "Viñedos Urbanos", contacto: "Lucía Pons", email: "lpons@vinedosurbanos.com", telefono: "261 555-0312", plan: "Premium", fecha: "05/11/2026", objetivo: "Conseguir contactos", duracion: "1 mes", tieneVideos: true, tieneImagenes: true, desarrollo: "Barrio Los Olivos", estado: "curso", cotizacion: 380000, inicio: "15/11/2026", fin: "15/12/2026",
    notas: [{ fecha: "14/11/2026", quien: "Lucía (admin)", texto: "Pago recibido. Campaña aprobada en Meta." }], descripcion: "Lotes en Carrodilla. Formularios de contacto." },
  { id: "M-010", cliente: "Ing. Martín Ferreyra", contacto: "Martín Ferreyra", email: "mferreyra@mail.com", telefono: "261 555-0188", plan: "Plus", fecha: "10/10/2026", objetivo: "Conseguir contactos", duracion: "15 días", tieneVideos: false, tieneImagenes: true, estado: "terminada", cotizacion: 180000, inicio: "20/10/2026", fin: "04/11/2026", notas: [], descripcion: "Cálculo estructural para obras nuevas." },
];

/* ---------- Destacados ---------- */

/** Premium incluye 1 desarrollo destacado activo. Siempre se muestra como Patrocinado. */
export type EstadoDestacado = "solicitud" | "activo" | "programado" | "finalizado";
export type DestacadoAdmin = {
  id: string; nombre: string; empresa: string; contacto: string; email: string; plan: string;
  obraId: string; obraReclamada: boolean; zona: string; unidades: string; precio?: string; entrega: string; imagen: string;
  fecha: string; comentario?: string; estado: EstadoDestacado; inicio?: string; fin?: string; vistas?: number; contactos?: number; otroActivo?: string;
};
export const DESTACADOS_ADMIN: DestacadoAdmin[] = [
  { id: "D-010", nombre: "Galería Villa Nueva", empresa: "Altos del Sol", contacto: "Rodrigo Salinas", email: "rsalinas@altosdelsol.com.ar", plan: "Premium", obraId: "1046", obraReclamada: true, zona: "Villa Nueva, Guaymallén", unidades: "8 locales con vidriera a Bandera de los Andes", precio: "USD 61.000", entrega: "Mar. 2027", imagen: "/img/obras/1046.jpg", fecha: "04/12/2026", estado: "solicitud" },
  { id: "D-009", nombre: "Torre San Martín", empresa: "Grupo Cuyo Habitat", contacto: "Esteban Morales", email: "emorales@cuyohabitat.com.ar", plan: "Premium", obraId: "1047", obraReclamada: false, zona: "Godoy Cruz", unidades: "38 unidades · monoambientes y 2 dormitorios", precio: "USD 68.000", entrega: "Jun. 2027", imagen: "/img/obras/1047.jpg", fecha: "03/12/2026", estado: "solicitud",
    comentario: "Si se puede, desde el 10 de diciembre.", otroActivo: undefined },
  { id: "D-008", nombre: "Terrazas de Chacras", empresa: "Andes Desarrollos", contacto: "Paula Ferrari", email: "pferrari@andesdesarrollos.com", plan: "Premium", obraId: "1048", obraReclamada: true, zona: "Chacras de Coria, Luján de Cuyo", unidades: "24 unidades · 1 a 3 dormitorios", precio: "USD 92.000", entrega: "Dic. 2027", imagen: "/img/obras/1048.jpg", fecha: "15/10/2026", estado: "activo", inicio: "20/10/2026", vistas: 4820, contactos: 37 },
  { id: "D-007", nombre: "Barrio Los Olivos", empresa: "Viñedos Urbanos", contacto: "Lucía Pons", email: "lpons@vinedosurbanos.com", plan: "Premium", obraId: "1045", obraReclamada: true, zona: "Carrodilla, Luján de Cuyo", unidades: "62 lotes y casas llave en mano", entrega: "2028", imagen: "/img/obras/1045.jpg", fecha: "01/11/2026", estado: "activo", inicio: "05/11/2026", fin: "05/01/2027", vistas: 2310, contactos: 18 },
  { id: "D-006", nombre: "Paseo Tirasso", empresa: "Ladrillo Norte", contacto: "Diego Ramos", email: "dramos@ladrillonorte.com", plan: "Premium", obraId: "1041", obraReclamada: true, zona: "Rodeo de la Cruz, Guaymallén", unidades: "16 locales comerciales", precio: "USD 54.000", entrega: "Mar. 2027", imagen: "/img/obras/1041.jpg", fecha: "25/11/2026", estado: "programado", inicio: "15/12/2026", fin: "15/02/2027" },
  { id: "D-003", nombre: "Emilio Civit 640", empresa: "Constructora Maipo", contacto: "Carlos Díaz", email: "cdiaz@maipo.com.ar", plan: "Premium", obraId: "1040", obraReclamada: true, zona: "Capital", unidades: "6 PH", entrega: "Feb. 2027", imagen: "/img/obras/1040.jpg", fecha: "01/08/2026", estado: "finalizado", inicio: "10/08/2026", fin: "10/10/2026", vistas: 3150, contactos: 22 },
];

/* ---------- Suscriptores y precios ---------- */

export type PlanId = "basico" | "plus" | "premium";
export const PRECIOS: Record<PlanId, number> = { basico: 0, plus: 79000, premium: 119000 };
export const PLAN_LABEL: Record<PlanId, string> = { basico: "Básico", plus: "Plus", premium: "Premium" };

export type EstadoSuscripcion = "activa" | "pendiente" | "cancela";
export type Suscriptor = {
  id: string; nombre: string; email: string; tipo: string; plan: Exclude<PlanId, "basico">; estado: EstadoSuscripcion;
  desde: string; proximoCobro: string; pagos: { fecha: string; monto: number; estado: "Pagado" | "Rechazado" }[];
};
const pagosDe = (monto: number, n: number, ultimo: "Pagado" | "Rechazado" = "Pagado") =>
  Array.from({ length: n }, (_, i) => ({ fecha: `01/${String(12 - i).padStart(2, "0")}/2026`, monto, estado: (i === 0 ? ultimo : "Pagado") as "Pagado" | "Rechazado" }));
export const SUSCRIPTORES_LISTA: Suscriptor[] = [
  { id: "S-301", nombre: "Andes Desarrollos", email: "pferrari@andesdesarrollos.com", tipo: "Empresa desarrolladora", plan: "premium", estado: "activa", desde: "20/06/2026", proximoCobro: "01/01/2027", pagos: pagosDe(119000, 6) },
  { id: "S-298", nombre: "Viñedos Urbanos", email: "lpons@vinedosurbanos.com", tipo: "Empresa desarrolladora", plan: "premium", estado: "activa", desde: "02/07/2026", proximoCobro: "01/01/2027", pagos: pagosDe(119000, 5) },
  { id: "S-295", nombre: "Grupo Cuyo Habitat", email: "emorales@cuyohabitat.com.ar", tipo: "Empresa desarrolladora", plan: "premium", estado: "activa", desde: "15/08/2026", proximoCobro: "01/01/2027", pagos: pagosDe(119000, 4) },
  { id: "S-290", nombre: "Ladrillo Norte", email: "dramos@ladrillonorte.com", tipo: "Empresa desarrolladora", plan: "premium", estado: "pendiente", desde: "01/09/2026", proximoCobro: "Reintento 06/12/2026", pagos: pagosDe(119000, 4, "Rechazado") },
  { id: "S-288", nombre: "Valeria Sosa", email: "vsosa.arq@mail.com", tipo: "Profesional · Arquitecta", plan: "plus", estado: "activa", desde: "20/06/2026", proximoCobro: "01/01/2027", pagos: pagosDe(79000, 6) },
  { id: "S-284", nombre: "Martín Ferreyra", email: "mferreyra@mail.com", tipo: "Profesional · Ingeniero", plan: "plus", estado: "activa", desde: "05/07/2026", proximoCobro: "01/01/2027", pagos: pagosDe(79000, 5) },
  { id: "S-280", nombre: "Florencia Gil", email: "flor.gil.arq@mail.com", tipo: "Profesional · Arquitecta", plan: "plus", estado: "activa", desde: "29/11/2026", proximoCobro: "01/01/2027", pagos: pagosDe(79000, 1) },
  { id: "S-276", nombre: "Diego Rosales", email: "drosales.mmo@mail.com", tipo: "Profesional · MMO", plan: "plus", estado: "cancela", desde: "10/08/2026", proximoCobro: "Termina el 31/12/2026", pagos: pagosDe(79000, 4) },
  { id: "S-271", nombre: "Inmobiliaria Pedemonte", email: "info@pedemonte.com.ar", tipo: "Público general", plan: "plus", estado: "activa", desde: "18/09/2026", proximoCobro: "01/01/2027", pagos: pagosDe(79000, 3) },
  { id: "S-266", nombre: "Carolina Pérez", email: "cperez.agrim@mail.com", tipo: "Profesional · Agrimensora", plan: "plus", estado: "activa", desde: "01/10/2026", proximoCobro: "01/01/2027", pagos: pagosDe(79000, 3) },
];
export const MOVIMIENTOS_MES = { altas: 14, bajas: 3, cambios: 2 };
export const HISTORIAL_PRECIOS = [
  { fecha: "01/06/2026", quien: "Marcos (super)", cambio: "Precios iniciales: Plus $79.000 y Premium $119.000 por mes." },
];

/* ---------- Usuarios ---------- */

export type Usuario = {
  id: string; nombre: string; email: string; tipo: "Público general" | "Profesional" | "Empresa desarrolladora" | "Organismo";
  relevador?: boolean; plan: PlanId; estado: "activo" | "bloqueado" | "verificacion"; registro: string; ultima: string;
  favoritos: number; alertas: number; motivoBloqueo?: string; via: "Email" | "Google";
};
export const USUARIOS: Usuario[] = [
  { id: "U-1201", nombre: "Paula Ferrari", email: "pferrari@andesdesarrollos.com", tipo: "Empresa desarrolladora", plan: "premium", estado: "activo", registro: "20/06/2026", ultima: "Hoy", favoritos: 12, alertas: 3, via: "Email" },
  { id: "U-1188", nombre: "Valeria Sosa", email: "vsosa.arq@mail.com", tipo: "Profesional", plan: "plus", estado: "activo", registro: "20/06/2026", ultima: "Ayer", favoritos: 8, alertas: 2, via: "Google" },
  { id: "U-1302", nombre: "Gonzalo Arce", email: "gonzalo.arce.ing@mail.com", tipo: "Profesional", plan: "plus", estado: "verificacion", registro: "01/12/2026", ultima: "01/12/2026", favoritos: 0, alertas: 0, via: "Email" },
  { id: "U-1290", nombre: "Sofía Aguirre", email: "sofia.aguirre@mail.com", tipo: "Público general", relevador: true, plan: "basico", estado: "activo", registro: "02/06/2026", ultima: "Hoy", favoritos: 2, alertas: 0, via: "Google" },
  { id: "U-1250", nombre: "Lucas Peralta", email: "lucas.peralta@mail.com", tipo: "Público general", plan: "basico", estado: "activo", registro: "14/09/2026", ultima: "28/11/2026", favoritos: 5, alertas: 0, via: "Google" },
  { id: "U-1244", nombre: "Ana Bertolini", email: "ana.berto@mail.com", tipo: "Público general", plan: "plus", estado: "activo", registro: "10/09/2026", ultima: "03/12/2026", favoritos: 21, alertas: 4, via: "Email" },
  { id: "U-1310", nombre: "Mariana Lucero", email: "mlucero@lasheras.gob.ar", tipo: "Organismo", plan: "basico", estado: "verificacion", registro: "03/12/2026", ultima: "03/12/2026", favoritos: 0, alertas: 0, via: "Email" },
  { id: "U-1199", nombre: "Bruno Lucero", email: "bruno.lucero@mail.com", tipo: "Público general", relevador: true, plan: "basico", estado: "bloqueado", registro: "11/08/2026", ultima: "14/11/2026", favoritos: 0, alertas: 0, via: "Email", motivoBloqueo: "Subió fotos de internet en tres obras." },
  { id: "U-1175", nombre: "Cuenta de prueba", email: "spam.obras@mail.com", tipo: "Público general", plan: "basico", estado: "bloqueado", registro: "02/10/2026", ultima: "02/10/2026", favoritos: 0, alertas: 0, via: "Email", motivoBloqueo: "Creó 40 cuentas falsas desde el mismo dispositivo." },
  { id: "U-1160", nombre: "Diego Ramos", email: "dramos@ladrillonorte.com", tipo: "Empresa desarrolladora", plan: "premium", estado: "activo", registro: "01/09/2026", ultima: "02/12/2026", favoritos: 6, alertas: 1, via: "Email" },
  { id: "U-1150", nombre: "Federico Giménez", email: "fgimenez.esc@mail.com", tipo: "Profesional", plan: "plus", estado: "activo", registro: "25/08/2026", ultima: "30/11/2026", favoritos: 3, alertas: 1, via: "Google" },
  { id: "U-1140", nombre: "Julián Ríos", email: "julian.rios@mail.com", tipo: "Público general", relevador: true, plan: "basico", estado: "activo", registro: "15/06/2026", ultima: "Hoy", favoritos: 1, alertas: 0, via: "Email" },
];

export const PLANES_ITEMS: Record<PlanId, string[]> = {
  basico: ["Mapa y datos básicos de la ficha", "Favoritos", "Resumen mensual por email"],
  plus: ["Ficha completa y observatorio", "Alertas por zona", "Perfil verificado con WhatsApp", "Solicitud de Meta Ads"],
  premium: ["Todo lo de Plus", "Reclamar obras e información comercial", "1 desarrollo destacado activo"],
};

/* ---------- Limpieza de fotos ---------- */

/** Se conservan todas las versiones: ocultar una foto no la borra. */
export type FotoVersion = { id: string; src: string; subida: string; por: string; visible: boolean; reemplazada?: boolean; nota?: string };
export type ObraFotos = { obraId: string; motivo?: string; principal: string; fotos: FotoVersion[] };
export const FOTOS_OBRAS: ObraFotos[] = [
  { obraId: "1042", motivo: "Pedido de retiro P-013: se ve la casa del vecino", principal: "f1", fotos: [
    { id: "f1", src: "/img/obras/1042.jpg", subida: "20/07/2026", por: "Camila Funes", visible: true },
    { id: "f2", src: "/img/obras/1044.jpg", subida: "20/07/2026", por: "Camila Funes", visible: true, nota: "Se ve la casa vecina" },
    { id: "f3", src: "/img/obras/1040.jpg", subida: "02/09/2026", por: "Camila Funes", visible: true },
    { id: "f0", src: "/img/obras/1045.jpg", subida: "12/07/2026", por: "Camila Funes", visible: false, reemplazada: true },
  ] },
  { obraId: "1048", principal: "a2", fotos: [
    { id: "a1", src: "/img/obras/1048.jpg", subida: "12/08/2026", por: "Sofía Aguirre", visible: true },
    { id: "a2", src: "/img/obras/1048-2.jpg", subida: "01/12/2026", por: "Sofía Aguirre", visible: true },
    { id: "a3", src: "/img/obras/1048-3.jpg", subida: "01/12/2026", por: "Sofía Aguirre", visible: true },
    { id: "a0", src: "/img/obras/1045.jpg", subida: "12/08/2026", por: "Sofía Aguirre", visible: false, reemplazada: true, nota: "Reemplazada por el relevador" },
    { id: "a9", src: "/img/obras/1041.jpg", subida: "10/10/2026", por: "Sofía Aguirre", visible: false, nota: "Oculta: borrosa" },
  ] },
  { obraId: "1047", motivo: "Foto con patente visible", principal: "b1", fotos: [
    { id: "b1", src: "/img/obras/1047.jpg", subida: "03/09/2026", por: "Julián Ríos", visible: true },
    { id: "b2", src: "/img/obras/1043.jpg", subida: "03/09/2026", por: "Julián Ríos", visible: true, nota: "Patente visible" },
  ] },
  { obraId: "1046", principal: "c1", fotos: [
    { id: "c1", src: "/img/obras/1046.jpg", subida: "21/09/2026", por: "Camila Funes", visible: true },
    { id: "c2", src: "/img/obras/1041.jpg", subida: "27/11/2026", por: "Camila Funes", visible: true },
  ] },
];

/* ---------- Listas configurables ---------- */
export type ItemLista = { id: string; nombre: string; activo: boolean; usos: number };
export const LISTAS: { id: string; titulo: string; ayuda: string; ordenImporta?: boolean; usosLabel: string; items: ItemLista[] }[] = [
  { id: "tipos", titulo: "Tipos de obra", ayuda: "Aparecen en la app al registrar una obra y en los filtros del portal. Cada tipo tiene su valor para relevadores.", usosLabel: "obras",
    items: TIPOS_OBRA.map((t, i) => ({ id: `t${i}`, nombre: t, activo: true, usos: [412, 186, 98, 77, 64, 21, 35, 18, 52, 9][i] })) },
  { id: "etapas", titulo: "Etapas", ayuda: "El orden importa: un avance solo puede ser una etapa posterior a la actual.", ordenImporta: true, usosLabel: "obras en esta etapa",
    items: ETAPAS.map((t, i) => ({ id: `e${i}`, nombre: t, activo: true, usos: [88, 121, 164, 203, 178, 140, 72, 6][i] })) },
  { id: "motivos-obra", titulo: "Motivos de rechazo de obras", ayuda: "Los ve el relevador en Mis relevamientos.", usosLabel: "rechazos",
    items: MOTIVOS_RECHAZO.map((t, i) => ({ id: `m${i}`, nombre: t, activo: true, usos: [41, 17, 9, 22, 4, 6][i] })) },
  { id: "motivos-registro", titulo: "Motivos de rechazo de registros", ayuda: "Se envían por email al rechazar una verificación.", usosLabel: "rechazos",
    items: MOTIVOS_RECHAZO_REGISTRO.map((t, i) => ({ id: `r${i}`, nombre: t, activo: true, usos: [3, 2, 1, 0, 0, 1][i] })) },
  { id: "profesiones", titulo: "Profesiones del directorio", ayuda: "Profesiones que se pueden elegir al registrarse como profesional.", usosLabel: "profesionales",
    items: ["Arquitectos", "Ingenieros", "Maestro Mayor de Obras", "Agrimensores", "Escribanos"].map((t, i) => ({ id: `p${i}`, nombre: t, activo: true, usos: [48, 31, 12, 7, 9][i] })) },
];

/* ---------- Textos legales ---------- */
export type TextoLegal = { id: string; titulo: string; donde: string; version: string; publicado: string; por: string; texto: string; historial: { version: string; fecha: string; por: string }[] };
export const LEGALES: TextoLegal[] = [
  { id: "terminos", titulo: "Términos y condiciones", donde: "Registro del portal y de la app, pie del portal", version: "1.2", publicado: "01/11/2026", por: "Marcos (super)",
    texto: "1. Objeto\nObraMap es una plataforma de Inversiones Mendoza para registrar, geolocalizar y consultar obras detectadas en la vía pública.\n\n2. Cuentas\nPara usar las funciones del portal hay que crear una cuenta con datos verdaderos. Las cuentas de profesionales, empresas y organismos se verifican.\n\n3. Suscripciones\nLos planes Plus y Premium se contratan desde el portal web y se renuevan cada mes.\n\n4. Contenido\nLa información de las obras se obtiene en la vía pública. El dueño de una obra puede pedir su retiro desde el portal.",
    historial: [{ version: "1.2", fecha: "01/11/2026", por: "Marcos (super)" }, { version: "1.1", fecha: "15/08/2026", por: "Marcos (super)" }, { version: "1.0", fecha: "01/06/2026", por: "Marcos (super)" }] },
  { id: "privacidad", titulo: "Política de privacidad", donde: "Registro, pie del portal y Mi cuenta", version: "1.0", publicado: "01/06/2026", por: "Marcos (super)",
    texto: "1. Datos que recopilamos\nNombre, email, teléfono y, según el tipo de cuenta, matrícula, CUIT y documentación.\n\n2. Para qué los usamos\nPara dar el servicio, verificar cuentas y enviar alertas y resúmenes.\n\n3. Tus derechos\nPodés pedir acceso, corrección o eliminación de tus datos escribiendo a privacidad@obramap.com.ar.",
    historial: [{ version: "1.0", fecha: "01/06/2026", por: "Marcos (super)" }] },
  { id: "consentimiento", titulo: "Consentimiento", donde: "Casilla obligatoria al crear la cuenta", version: "1.0", publicado: "01/06/2026", por: "Marcos (super)",
    texto: "Acepto que ObraMap trate mis datos personales según la Política de privacidad y que me envíe comunicaciones sobre el servicio.",
    historial: [{ version: "1.0", fecha: "01/06/2026", por: "Marcos (super)" }] },
];

/* ---------- Administradores ---------- */
export type Admin = { id: string; nombre: string; email: string; rol: "super" | "admin"; estado: "activo" | "invitado" | "suspendido"; alta: string; ultima: string };
export const ADMINS: Admin[] = [
  { id: "a1", nombre: "Marcos", email: "marcos@inversionesmendoza.com.ar", rol: "super", estado: "activo", alta: "01/06/2026", ultima: "Hoy" },
  { id: "a2", nombre: "Lucía Benítez", email: "lucia@inversionesmendoza.com.ar", rol: "admin", estado: "activo", alta: "05/06/2026", ultima: "Hoy" },
  { id: "a3", nombre: "Tomás Gil", email: "tomas@inversionesmendoza.com.ar", rol: "admin", estado: "activo", alta: "20/08/2026", ultima: "02/12/2026" },
  { id: "a4", nombre: "Sabrina Ruiz", email: "sabrina@inversionesmendoza.com.ar", rol: "admin", estado: "invitado", alta: "03/12/2026", ultima: "Todavía no ingresó" },
];
