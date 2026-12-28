import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createMercadoPagoPreapproval,
  createServiceRoleClient,
  getMercadoPagoConfig,
} from "@/lib/mercadopago";

const FALLBACK_PRECIOS: Record<"plus" | "premium", { nombre: string; precio: number }> = {
  plus: { nombre: "Plus", precio: 79000 },
  premium: { nombre: "Premium", precio: 119000 },
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json(
      { error: "Necesitás iniciar sesión para suscribirte a un plan.", requireAuth: true },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => ({}));
  const planId = body.planId === "premium" ? "premium" : body.planId === "plus" ? "plus" : null;
  const colaborador = planId === "plus" && body.colaborador === true;
  if (!planId) {
    return NextResponse.json({ error: "Plan no válido." }, { status: 400 });
  }

  const mpConfig = await getMercadoPagoConfig(supabase);
  if (!mpConfig.accessToken) {
    return NextResponse.json(
      {
        error:
          "Mercado Pago todavía no tiene credenciales configuradas. El Superadministrador debe cargarlas en /acc-adm/mercadopago (y configurar SUPABASE_SERVICE_ROLE_KEY o MP_ACCESS_TOKEN en el servidor).",
      },
      { status: 503 },
    );
  }

  const { data: planRow } = await supabase
    .from("planes")
    .select("nombre, precio_mensual")
    .eq("id", planId)
    .maybeSingle();

  const planNombre = planRow?.nombre || FALLBACK_PRECIOS[planId].nombre;
  const baseAmount = Number(planRow?.precio_mensual || FALLBACK_PRECIOS[planId].precio);
  const amountArs = colaborador ? Math.round(baseAmount * 0.5) : baseAmount;

  const origin = new URL(request.url).origin;
  const backUrl = `${origin}/mi-cuenta?tab=plan&mp=return&plan=${planId}${colaborador ? "&colaborador=1" : ""}`;
  const externalReference = colaborador ? `${user.id}|${planId}|colab` : `${user.id}|${planId}`;

  const mpRes = await createMercadoPagoPreapproval({
    accessToken: mpConfig.accessToken,
    reason: colaborador
      ? `ObraMap · Plan ${planNombre} Agente Colaborador (50% OFF)`
      : `ObraMap · Plan ${planNombre} (Suscripción mensual)`,
    externalReference,
    payerEmail: user.email,
    amountArs,
    backUrl,
  });

  if (!mpRes.ok) {
    return NextResponse.json({ error: mpRes.error }, { status: mpRes.status >= 400 ? mpRes.status : 500 });
  }

  const preapproval = mpRes.data;
  const dbClient = createServiceRoleClient() ?? supabase;

  await dbClient.from("suscripciones").insert({
    perfil_id: user.id,
    plan: planId,
    precio: amountArs,
    proveedor: "mercadopago",
    proveedor_ref: preapproval.id,
    estado: "pendiente",
    proximo_cobro: preapproval.next_payment_date
      ? preapproval.next_payment_date.slice(0, 10)
      : null,
  });

  const initPoint =
    mpConfig.modo === "sandbox"
      ? preapproval.sandbox_init_point || preapproval.init_point
      : preapproval.init_point || preapproval.sandbox_init_point;

  if (!initPoint) {
    return NextResponse.json(
      { error: "Mercado Pago no devolvió el enlace de suscripción." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    id: preapproval.id,
    initPoint,
    modo: mpConfig.modo,
  });
}
