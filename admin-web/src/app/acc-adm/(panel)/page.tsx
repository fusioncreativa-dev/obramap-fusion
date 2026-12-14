import Link from "next/link";
import { AlertTriangle, ArrowRight, BadgeCheck, CalendarClock, ClipboardCheck, CreditCard, HardHat, Wallet } from "lucide-react";
import { Card } from "@admin/components/ui";
import { BarChart } from "@admin/components/bar-chart";
import { Saludo } from "./saludo";
import {
  ACTIVIDAD, APROBADAS_SEMANA, ENVIOS, LIQUIDACION, PENDIENTES_OTROS, RELEVADORES, SUSCRIPTORES, TANDA, pesos, totalLiquidacion,
} from "@admin/lib/data";

export default function InicioPage() {
  const pendientesMod = ENVIOS.length;
  const cercanas = ENVIOS.filter((e) => e.cercana).length;
  const relPend = RELEVADORES.filter((r) => r.estado === "pendiente").length;
  const liq = LIQUIDACION.filas.filter((f) => !f.pagado);
  const liqTotal = liq.reduce((s, f) => s + totalLiquidacion(f).total, 0);
  const ingresos = SUSCRIPTORES.plus * SUSCRIPTORES.precioPlus + SUSCRIPTORES.premium * SUSCRIPTORES.precioPremium;
  const semanas = APROBADAS_SEMANA.map((s) => ({ x: s.semana, y: s.n }));
  const ult = APROBADAS_SEMANA.at(-2)!.n, ant = APROBADAS_SEMANA.at(-3)!.n;

  const kpis = [
    { href: "/acc-adm/moderacion", icon: ClipboardCheck, titulo: "Por moderar", valor: String(pendientesMod), detalle: `${cercanas} posibles duplicadas · tanda ${TANDA.etiqueta}`, tono: "bg-blue-50 text-blue" },
    { href: "/acc-adm/relevadores", icon: HardHat, titulo: "Relevadores por habilitar", valor: String(relPend), detalle: "Ya ven el mapa, esperan para cargar", tono: "bg-amber-50 text-[#8a6400]" },
    { href: "/acc-adm/relevadores#liquidacion", icon: Wallet, titulo: `Por pagar · ${LIQUIDACION.periodo.split(" ")[0]}`, valor: pesos(liqTotal), detalle: `${liq.length} relevadores · corte ${LIQUIDACION.corte.slice(0, 5)}`, tono: "bg-green-50 text-green-600" },
    { href: "/acc-adm/suscriptores", icon: CreditCard, titulo: "Ingresos mensuales", valor: pesos(ingresos), detalle: `${SUSCRIPTORES.plus} Plus · ${SUSCRIPTORES.premium} Premium`, tono: "bg-blue-50 text-navy" },
  ];

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Saludo />
          <p className="mt-1 text-sm text-muted">Viernes 4 de diciembre · Esto es lo que necesita tu atención.</p>
        </div>
        <Link href="/acc-adm/moderacion" className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-green px-5 text-[15px] font-semibold text-white hover:bg-green-600 md:self-auto">
          Seguir moderando <ArrowRight size={18} />
        </Link>
      </div>

      <div data-tour="inicio-kpis" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link key={k.titulo} href={k.href} className="group">
              <Card className="h-full p-5 transition-shadow group-hover:shadow-float">
                <div className="flex items-start justify-between">
                  <p className="text-sm font-semibold text-muted">{k.titulo}</p>
                  <span className={`flex size-9 items-center justify-center rounded-full ${k.tono}`}><Icon size={18} /></span>
                </div>
                <p className="mt-2 whitespace-nowrap font-display text-[28px] font-bold leading-tight text-navy">{k.valor}</p>
                <p className="mt-1 text-xs text-muted">{k.detalle}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card data-tour="inicio-grafico" className="p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-navy">Obras aprobadas por semana</h2>
                <p className="text-sm text-muted">La semana pasada se aprobaron {ult} obras, {ult >= ant ? `${ult - ant} más` : `${ant - ult} menos`} que la anterior.</p>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">Últimas 8 semanas</span>
            </div>
            <BarChart data={semanas} label="Obras aprobadas por semana" />
          </Card>

          <Card data-tour="inicio-calendario" className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-blue"><CalendarClock size={20} /></span>
              <div>
                <h2 className="text-base font-bold text-navy">Calendario de la quincena</h2>
                <p className="text-sm text-muted">Moderación cada 15 días · liquidación con corte mensual</p>
              </div>
            </div>
            <ol className="relative grid gap-4 sm:grid-cols-3">
              {[
                { f: "10/12", t: "Pagar liquidación de noviembre", d: `${liq.length} transferencias pendientes` },
                { f: "15/12", t: "Cierre de la tanda", d: `Quedan ${pendientesMod} envíos por revisar` },
                { f: "31/12", t: "Corte de diciembre", d: "Se calcula la liquidación del mes" },
              ].map((e) => (
                <li key={e.f} className="rounded-xl border border-line p-3">
                  <p className="font-display text-lg font-bold text-navy">{e.f}</p>
                  <p className="text-sm font-semibold text-ink">{e.t}</p>
                  <p className="text-xs text-muted">{e.d}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card data-tour="inicio-pendientes" className="p-5">
            <h2 className="mb-3 text-base font-bold text-navy">Otras solicitudes</h2>
            <ul className="divide-y divide-line">
              {PENDIENTES_OTROS.map((p) => (
                <li key={p.modulo}>
                  <Link href={p.href} className="group flex items-center gap-3 py-3">
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold ${p.urgente ? "bg-amber text-navy" : "bg-surface text-navy"}`}>{p.cantidad}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-navy group-hover:underline">{p.modulo}</span>
                      <span className={`flex items-center gap-1 text-xs ${p.urgente ? "font-semibold text-[#8a6400]" : "text-muted"}`}>
                        {p.urgente && <AlertTriangle size={12} />}{p.detalle}
                      </span>
                    </span>
                    <ArrowRight size={16} className="text-muted group-hover:text-navy" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-base font-bold text-navy">Actividad del equipo</h2>
            <ul className="space-y-3">
              {ACTIVIDAD.map((a, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue" />
                  <span className="min-w-0 flex-1"><span className="font-semibold text-navy">{a.quien}</span> <span className="text-ink">{a.que}</span><span className="block text-xs text-muted">{a.cuando}</span></span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex items-center gap-3 p-4">
            <BadgeCheck className="shrink-0 text-green" />
            <p className="text-sm text-muted"><span className="font-semibold text-navy">{SUSCRIPTORES.basico.toLocaleString("es-AR")}</span> cuentas Básico activas, <span className="font-semibold text-navy">{SUSCRIPTORES.plus + SUSCRIPTORES.premium}</span> pagas.</p>
          </Card>
        </div>
      </div>
      <p className="mt-6 text-xs text-muted">Datos de muestra para el diseño.</p>
    </>
  );
}
