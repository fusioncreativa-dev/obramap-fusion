import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const codigo = String(body.codigo ?? "").trim();
  const nombre = String(body.nombre ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const telefono = String(body.telefono ?? "").trim();
  const rubro = String(body.rubro ?? "").trim();
  const objetivo = String(body.objetivo ?? "").trim();
  const duracion = String(body.duracion ?? "").trim();
  const presupuesto = String(body.presupuesto ?? "").trim();
  const desarrollo = String(body.desarrollo ?? "").trim();
  const materialUrl = String(body.materialUrl ?? "").trim();

  if (!email.includes("@")) {
    return NextResponse.json({ error: "Email no válido." }, { status: 400 });
  }

  const userMailRes = await sendEmail({
    to: email,
    subject: `Recibimos tu solicitud de Meta Ads${codigo ? ` · ${codigo}` : ""} · ObraMap`,
    text: `Hola ${nombre || ""}, recibimos tu pedido de campaña Meta Ads para "${desarrollo}". ${codigo ? `Código: ${codigo}. ` : ""}Te enviaremos la cotización a la brevedad.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; color: #0f2942;">
        <h2 style="margin: 0 0 8px; font-size: 20px;">¡Recibimos tu pedido de Meta Ads!</h2>
        <p style="margin: 0 0 14px; font-size: 14px; color: #475569;">
          Hola <strong>${nombre || ""}</strong>, ya registramos tu solicitud para promocionar <strong>${desarrollo}</strong>.
        </p>
        ${codigo ? `<p style="margin: 0 0 14px; font-size: 14px;">Código: <strong>${codigo}</strong></p>` : ""}
        <p style="margin: 0; font-size: 13px; color: #64748b;">
          Nuestro equipo revisará el material y te responderá con la propuesta y cotización.
        </p>
      </div>
    `,
  });

  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || process.env.SMTP_USER;
  if (adminEmail) {
    await sendEmail({
      to: adminEmail,
      subject: `[ObraMap] Nueva solicitud Meta Ads${codigo ? ` · ${codigo}` : ""}`,
      text: `Cliente: ${nombre}\nEmail: ${email}\nTeléfono: ${telefono || "-"}\nRubro: ${rubro}\nDesarrollo: ${desarrollo}\nObjetivo: ${objetivo}\nDuración: ${duracion}\nPresupuesto: ${presupuesto}\nMaterial Drive: ${materialUrl || "-"}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; color: #0f2942;">
          <h2 style="margin: 0 0 12px; font-size: 18px;">Nueva solicitud Meta Ads ${codigo ? `(${codigo})` : ""}</h2>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Cliente:</strong> ${nombre}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Teléfono:</strong> ${telefono || "-"}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Rubro:</strong> ${rubro}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Qué promociona:</strong> ${desarrollo}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Objetivo:</strong> ${objetivo} · <strong>Duración:</strong> ${duracion}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Presupuesto estimado:</strong> ${presupuesto}</p>
          ${materialUrl ? `<p style="margin: 8px 0 0; font-size: 14px;"><strong>Google Drive:</strong> <a href="${materialUrl}">${materialUrl}</a></p>` : ""}
        </div>
      `,
    });
  }

  return NextResponse.json({ ok: userMailRes.ok, emailSent: userMailRes.ok });
}
