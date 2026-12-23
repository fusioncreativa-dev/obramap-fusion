import { NextResponse } from "next/server";
import { createServiceRoleClient, getMercadoPagoConfig } from "@/lib/mercadopago";
import type { Database } from "@/lib/supabase/database.types";

type EstadoSuscripcion = Database["public"]["Enums"]["estado_suscripcion"];
type EstadoPago = Database["public"]["Enums"]["estado_pago"];

function mapPreapprovalStatus(mpStatus?: string): EstadoSuscripcion {
  switch (mpStatus) {
    case "authorized":
      return "activa";
    case "paused":
      return "cancela";
    case "cancelled":
      return "cancelada";
    case "pending":
    default:
      return "pendiente";
  }
}

function mapPaymentStatus(mpStatus?: string): EstadoPago {
  switch (mpStatus) {
    case "approved":
      return "pagado";
    case "rejected":
    case "cancelled":
      return "rechazado";
    case "refunded":
    case "charged_back":
      return "reintegrado";
    case "pending":
    case "in_process":
    default:
      return "pendiente";
  }
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const body = await request.json().catch(() => ({}));

  const type = String(body.type ?? url.searchParams.get("type") ?? body.topic ?? url.searchParams.get("topic") ?? "");
  const resourceId = String(
    body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "",
  ).trim();

  if (!resourceId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const mpConfig = await getMercadoPagoConfig();
  const db = createServiceRoleClient();
  if (!mpConfig.accessToken || !db) {
    return NextResponse.json(
      { ok: false, error: "Falta access token de Mercado Pago o SUPABASE_SERVICE_ROLE_KEY." },
      { status: 500 },
    );
  }

  // Evento de cambio de estado en la suscripción recurrente (preapproval)
  if (type === "subscription_preapproval" || type === "preapproval") {
    const res = await fetch(`https://api.mercadopago.com/preapproval/${encodeURIComponent(resourceId)}`, {
      headers: { Authorization: `Bearer ${mpConfig.accessToken}` },
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: `Error consultando preapproval ${resourceId}` }, { status: 502 });
    }
    const sub = await res.json();
    const estado = mapPreapprovalStatus(sub.status);
    const proximoCobro = sub.next_payment_date ? String(sub.next_payment_date).slice(0, 10) : null;

    await db
      .from("suscripciones")
      .update({
        estado,
        proximo_cobro: proximoCobro,
        actualizado_en: new Date().toISOString(),
      })
      .eq("proveedor_ref", resourceId);

    return NextResponse.json({ ok: true, updated: "preapproval", estado });
  }

  // Evento de cobro recurrente mensual (authorized_payment o payment)
  if (type === "subscription_authorized_payment" || type === "payment") {
    const endpoint =
      type === "subscription_authorized_payment"
        ? `https://api.mercadopago.com/authorized_payments/${encodeURIComponent(resourceId)}`
        : `https://api.mercadopago.com/v1/payments/${encodeURIComponent(resourceId)}`;

    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${mpConfig.accessToken}` },
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: `Error consultando pago ${resourceId}` }, { status: 502 });
    }
    const payment = await res.json();
    const preapprovalId = String(payment.preapproval_id ?? payment.metadata?.preapproval_id ?? "");
    const externalRef = String(payment.external_reference ?? "");

    let suscripcionId: string | null = null;
    if (preapprovalId) {
      const { data } = await db
        .from("suscripciones")
        .select("id")
        .eq("proveedor_ref", preapprovalId)
        .maybeSingle();
      suscripcionId = data?.id ?? null;
    }

    if (!suscripcionId && externalRef.includes("|")) {
      const [perfilId, planId] = externalRef.split("|");
      const { data } = await db
        .from("suscripciones")
        .select("id")
        .eq("perfil_id", perfilId)
        .eq("plan", planId as "plus" | "premium")
        .order("creado_en", { ascending: false })
        .limit(1)
        .maybeSingle();
      suscripcionId = data?.id ?? null;
    }

    if (suscripcionId) {
      const estadoPago = mapPaymentStatus(payment.status);
      const monto = Number(payment.transaction_amount ?? payment.amount ?? 0);

      await db.from("pagos").insert({
        suscripcion_id: suscripcionId,
        monto,
        estado: estadoPago,
        proveedor_ref: String(payment.id ?? resourceId),
      });

      if (estadoPago === "pagado") {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        await db
          .from("suscripciones")
          .update({
            estado: "activa",
            proximo_cobro: nextMonth.toISOString().slice(0, 10),
            actualizado_en: new Date().toISOString(),
          })
          .eq("id", suscripcionId);
      }
    }

    return NextResponse.json({ ok: true, updated: "payment" });
  }

  return NextResponse.json({ ok: true, ignored: true, type });
}
