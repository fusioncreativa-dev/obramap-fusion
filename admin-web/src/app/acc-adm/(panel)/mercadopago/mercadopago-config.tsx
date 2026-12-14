"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, ExternalLink, Eye, EyeOff, FlaskConical, Lock, Save, ShieldAlert } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { CopyButton, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { useRol } from "@admin/components/role";
import { createClient } from "@/lib/supabase/client";

type Modo = "sandbox" | "produccion";

const TARJETAS_DEMO = [
  { marca: "Visa", numero: "4009172235423862", titular: "APRO", cvv: "123", vto: "12/2029", resultado: "Pago aprobado", tone: "green" as const },
  { marca: "Mastercard", numero: "5031755734530604", titular: "APRO", cvv: "123", vto: "12/2029", resultado: "Pago aprobado", tone: "green" as const },
  { marca: "Visa", numero: "4009172235423862", titular: "CONT", cvv: "123", vto: "12/2029", resultado: "Pago pendiente", tone: "amber" as const },
  { marca: "Visa", numero: "4009172235423862", titular: "FUND", cvv: "123", vto: "12/2029", resultado: "Fondos insuficientes", tone: "gray" as const },
  { marca: "Mastercard", numero: "5031755734530604", titular: "SECU", cvv: "123", vto: "12/2029", resultado: "CVV inválido", tone: "gray" as const },
  { marca: "Visa", numero: "4009172235423862", titular: "OTHE", cvv: "123", vto: "12/2029", resultado: "Rechazo general", tone: "gray" as const },
];

function SecretInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <span className="relative block">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className={`${inputClass} pr-11 font-mono text-xs`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Ocultar" : "Mostrar"}
          className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-navy"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </span>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function MercadoPagoConfig() {
  const { rol, loading: rolLoading } = useRol();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modo, setModo] = useState<Modo>("sandbox");
  const [sandboxPub, setSandboxPub] = useState("");
  const [sandboxToken, setSandboxToken] = useState("");
  const [prodPub, setProdPub] = useState("");
  const [prodToken, setProdToken] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [actualizadoEn, setActualizadoEn] = useState<string | null>(null);

  useEffect(() => {
    if (rolLoading || rol !== "super") {
      setLoading(false);
      return;
    }
    const load = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("config_mercadopago")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        toast.show(`Error al cargar configuración: ${error.message}`);
      } else if (data) {
        setModo((data.modo as Modo) ?? "sandbox");
        setSandboxPub(data.sandbox_public_key ?? "");
        setSandboxToken(data.sandbox_access_token ?? "");
        setProdPub(data.prod_public_key ?? "");
        setProdToken(data.prod_access_token ?? "");
        setWebhookSecret(data.webhook_secret ?? "");
        setActualizadoEn(new Date(data.actualizado_en).toLocaleString("es-AR"));
      }
      setLoading(false);
    };
    load();
  }, [rol, rolLoading, toast]);

  if (!rolLoading && rol !== "super") {
    return (
      <Card className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white">
          <Lock size={20} />
        </span>
        <h1 className="text-xl font-bold text-navy">Solo para el Super administrador</h1>
        <p className="text-muted">Las credenciales de Mercado Pago están protegidas y ningún otro usuario ni administrador puede verlas o editarlas.</p>
        <Link href="/acc-adm" className="font-semibold text-blue hover:underline">
          Volver al inicio
        </Link>
      </Card>
    );
  }

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("config_mercadopago")
      .upsert({
        id: 1,
        modo,
        sandbox_public_key: sandboxPub.trim() || null,
        sandbox_access_token: sandboxToken.trim() || null,
        prod_public_key: prodPub.trim() || null,
        prod_access_token: prodToken.trim() || null,
        webhook_secret: webhookSecret.trim() || null,
        actualizado_por: user?.id ?? null,
      })
      .select("actualizado_en")
      .single();

    setSaving(false);
    if (error) {
      toast.show(`Error al guardar: ${error.message}`);
      return;
    }
    if (data?.actualizado_en) {
      setActualizadoEn(new Date(data.actualizado_en).toLocaleString("es-AR"));
    }
    toast.show("Credenciales de Mercado Pago guardadas");
  };

  return (
    <>
      <PageHeader
        title="Mercado Pago"
        subtitle="Configuración exclusiva del Super administrador para cobros de suscripciones (Plus y Premium)."
        action={
          <a
            href="https://www.mercadopago.com.ar/developers/panel/app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-navy hover:bg-surface"
          >
            Ir a credenciales de Mercado Pago <ExternalLink size={15} />
          </a>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-navy">
        <ShieldAlert size={18} className="mt-0.5 shrink-0 text-blue" />
        <div>
          <p className="font-semibold">Acceso restringido por Row Level Security (RLS)</p>
          <p className="text-xs text-muted">
            Solo las cuentas con rol <code className="font-mono font-semibold">super_admin</code> activo pueden leer o modificar esta tabla en Supabase. Ningún usuario del portal ni otro administrador tiene acceso.
          </p>
        </div>
      </div>

      {loading ? (
        <Card className="p-10 text-center text-muted">Cargando configuración…</Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <form onSubmit={guardar} className="space-y-6">
            <Card className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-navy">Entorno activo</h2>
                {actualizadoEn && <span className="text-xs text-muted">Última actualización: {actualizadoEn}</span>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 ${
                    modo === "sandbox" ? "border-amber bg-amber-50/60" : "border-line hover:bg-surface"
                  }`}
                >
                  <input type="radio" name="modo" checked={modo === "sandbox"} onChange={() => setModo("sandbox")} className="mt-1 accent-[#01559a]" />
                  <div>
                    <span className="flex items-center gap-1.5 font-semibold text-navy">
                      <FlaskConical size={15} className="text-[#8a6400]" /> Pruebas (Sandbox)
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">Usa credenciales TEST- y tarjetas demo sin cobrar dinero real.</span>
                  </div>
                </label>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 ${
                    modo === "produccion" ? "border-green bg-green-50/60" : "border-line hover:bg-surface"
                  }`}
                >
                  <input type="radio" name="modo" checked={modo === "produccion"} onChange={() => setModo("produccion")} className="mt-1 accent-[#07b231]" />
                  <div>
                    <span className="flex items-center gap-1.5 font-semibold text-navy">
                      <CreditCard size={15} className="text-green" /> Producción
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">Usa credenciales APP_USR- para cobros reales de suscripciones.</span>
                  </div>
                </label>
              </div>
            </Card>

            <Card className="space-y-4 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-navy">Credenciales de Prueba (Sandbox)</h2>
                <Badge tone="amber">Testing</Badge>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SecretInput
                  label="Public Key (Prueba)"
                  value={sandboxPub}
                  onChange={setSandboxPub}
                  placeholder="TEST-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                />
                <SecretInput
                  label="Access Token (Prueba)"
                  value={sandboxToken}
                  onChange={setSandboxToken}
                  placeholder="TEST-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                />
              </div>
            </Card>

            <Card className="space-y-4 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-navy">Credenciales de Producción</h2>
                <Badge tone="green">Real</Badge>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SecretInput
                  label="Public Key (Producción)"
                  value={prodPub}
                  onChange={setProdPub}
                  placeholder="APP_USR-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                />
                <SecretInput
                  label="Access Token (Producción)"
                  value={prodToken}
                  onChange={setProdToken}
                  placeholder="APP_USR-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                />
              </div>
              <SecretInput
                label="Clave secreta del Webhook (opcional)"
                value={webhookSecret}
                onChange={setWebhookSecret}
                placeholder="Firma secreta configurada en Tus integraciones › Webhooks"
                hint="Sirve para verificar que las notificaciones de pago vienen realmente de Mercado Pago."
              />
            </Card>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                <Save size={17} /> {saving ? "Guardando…" : "Guardar configuración"}
              </Button>
            </div>
          </form>

          <Card className="h-fit space-y-4 p-6">
            <div className="flex items-center gap-2">
              <CreditCard size={19} className="text-blue" />
              <h2 className="font-display text-lg font-bold text-navy">Tarjetas demo para testeo</h2>
            </div>
            <p className="text-xs text-muted">
              Usalas en modo <strong>Pruebas (Sandbox)</strong> para testear suscripciones. El nombre del titular define el resultado del pago; usá cualquier DNI de prueba (ej. <code className="font-mono font-semibold">12345678</code>) y un email de comprador de prueba distinto al de tu cuenta vendedora.
            </p>
            <ul className="space-y-2.5">
              {TARJETAS_DEMO.map((t) => (
                <li key={`${t.marca}-${t.titular}`} className="rounded-xl border border-line bg-surface/60 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-navy">{t.marca} · Titular: <code className="font-mono">{t.titular}</code></span>
                    <Badge tone={t.tone}>{t.resultado}</Badge>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-ink">
                    <span>{t.numero}</span>
                    <CopyButton value={t.numero} label="Copiar número" />
                  </div>
                  <p className="mt-1 text-[11px] text-muted">Vto: {t.vto} · CVV: {t.cvv}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
      {toast.node}
    </>
  );
}
