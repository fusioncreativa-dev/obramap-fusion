import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export type MpRuntimeConfig = {
  modo: "sandbox" | "produccion";
  accessToken: string | null;
  publicKey: string | null;
  webhookSecret: string | null;
};

export function createServiceRoleClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Obtiene las credenciales activas de Mercado Pago desde config_mercadopago en Supabase
 * (preferentemente vía SUPABASE_SERVICE_ROLE_KEY) o variables de entorno como respaldo.
 */
export async function getMercadoPagoConfig(
  fallbackClient?: SupabaseClient<Database>,
): Promise<MpRuntimeConfig> {
  const client = createServiceRoleClient() ?? fallbackClient ?? null;

  if (client) {
    const { data } = await client
      .from("config_mercadopago")
      .select("modo, sandbox_access_token, sandbox_public_key, prod_access_token, prod_public_key, webhook_secret")
      .eq("id", 1)
      .maybeSingle();

    if (data) {
      const modo: "sandbox" | "produccion" = data.modo === "produccion" ? "produccion" : "sandbox";
      const accessToken =
        (modo === "produccion" ? data.prod_access_token : data.sandbox_access_token)?.trim() || null;
      const publicKey =
        (modo === "produccion" ? data.prod_public_key : data.sandbox_public_key)?.trim() || null;

      if (accessToken) {
        return {
          modo,
          accessToken,
          publicKey,
          webhookSecret: data.webhook_secret?.trim() || null,
        };
      }
    }
  }

  const envToken = process.env.MP_ACCESS_TOKEN?.trim() || process.env.MERCADOPAGO_ACCESS_TOKEN?.trim() || null;
  const envModo: "sandbox" | "produccion" =
    envToken && envToken.startsWith("TEST-") ? "sandbox" : "produccion";

  return {
    modo: envModo,
    accessToken: envToken,
    publicKey: process.env.MP_PUBLIC_KEY?.trim() || null,
    webhookSecret: process.env.MP_WEBHOOK_SECRET?.trim() || null,
  };
}

export type CreatePreapprovalInput = {
  accessToken: string;
  reason: string;
  externalReference: string;
  payerEmail: string;
  amountArs: number;
  backUrl: string;
};

export type PreapprovalResponse = {
  id: string;
  init_point?: string;
  sandbox_init_point?: string;
  status?: string;
  next_payment_date?: string;
  external_reference?: string;
};

export async function createMercadoPagoPreapproval(
  input: CreatePreapprovalInput,
): Promise<{ ok: true; data: PreapprovalResponse } | { ok: false; status: number; error: string }> {
  const res = await fetch("https://api.mercadopago.com/preapproval", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      reason: input.reason,
      external_reference: input.externalReference,
      payer_email: input.payerEmail,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: input.amountArs,
        currency_id: "ARS",
      },
      back_url: input.backUrl,
      status: "pending",
    }),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.id) {
    const msg = json?.message || json?.cause?.[0]?.description || `Error Mercado Pago (${res.status})`;
    return { ok: false, status: res.status, error: msg };
  }

  return { ok: true, data: json as PreapprovalResponse };
}
