import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const clase = body.clase === "reclamo" ? "reclamo" : "retiro";
  const obraId = String(body.obraId ?? "").trim();
  const obraLabel = String(body.obraLabel ?? "").trim();
  const nombre = String(body.nombre ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const telefono = String(body.telefono ?? "").trim();
  const relacion = String(body.relacion ?? "").trim();
  const motivo = String(body.motivo ?? "").trim();

  if (!nombre || !email.includes("@") || !obraId) {
    return NextResponse.json(
      { error: "Completá nombre, email válido y seleccioná la obra." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let codigo: string | null = null;
  let dbSaved = false;
  let dbErrorMsg: string | null = null;

  const mensajeFinal = motivo || `${clase === "retiro" ? "Pedido de retiro" : "Reclamo"} enviado desde el portal.`;
  const detalleFinal = relacion || null;

  const { data: inserted, error: insertErr } = await supabase
    .from("solicitudes")
    .insert({
      clase,
      obra_id: obraId,
      perfil_id: user?.id ?? null,
      nombre,
      email,
      telefono: telefono || null,
      detalle: detalleFinal,
      mensaje: mensajeFinal,
      estado: "nueva",
    })
    .select("codigo")
    .maybeSingle();

  if (insertErr) {
    dbErrorMsg = insertErr.message;
  } else {
    dbSaved = true;
    codigo = inserted?.codigo ?? null;
  }

  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || process.env.SMTP_USER;
  const tipoTexto = clase === "retiro" ? "Pedido de retiro de obra" : "Reclamo de obra";

  const userMailRes = await sendEmail({
    to: email,
    subject: `Recibimos tu ${clase === "retiro" ? "pedido de retiro" : "reclamo"} · ObraMap`,
    text: `Hola ${nombre}, recibimos tu ${tipoTexto.toLowerCase()} para ${obraLabel || obraId}. ${codigo ? `Código: ${codigo}. ` : ""}Nuestro equipo lo revisará y te responderá por este medio.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; color: #0f2942;">
        <h2 style="margin: 0 0 8px; font-size: 20px;">Recibimos tu solicitud</h2>
        <p style="margin: 0 0 14px; font-size: 14px; color: #475569;">
          Hola <strong>${nombre}</strong>, registramos tu <strong>${tipoTexto.toLowerCase()}</strong>${obraLabel ? ` para <strong>${obraLabel}</strong>` : ""}.
        </p>
        ${codigo ? `<p style="margin: 0 0 14px; font-size: 14px; color: #0f2942;">Código de seguimiento: <strong>${codigo}</strong></p>` : ""}
        <p style="margin: 0; font-size: 13px; color: #64748b;">
          Nuestro equipo va a revisar la información y te avisará por email apenas haya novedades.
        </p>
      </div>
    `,
  });

  if (adminEmail) {
    await sendEmail({
      to: adminEmail,
      subject: `[ObraMap] Nuevo ${tipoTexto}${codigo ? ` · ${codigo}` : ""}`,
      text: `${tipoTexto}\nNombre: ${nombre}\nEmail: ${email}\nTeléfono: ${telefono || "-"}\nRelación: ${relacion || "-"}\nObra: ${obraLabel || obraId}\nMensaje: ${mensajeFinal}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; color: #0f2942;">
          <h2 style="margin: 0 0 12px; font-size: 18px;">Nuevo ${tipoTexto}</h2>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Nombre:</strong> ${nombre}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 4px 0; font-size: 14px;"><strong>Teléfono:</strong> ${telefono || "-"}</p>
          ${relacion ? `<p style="margin: 4px 0; font-size: 14px;"><strong>Relación:</strong> ${relacion}</p>` : ""}
          <p style="margin: 4px 0; font-size: 14px;"><strong>Obra:</strong> ${obraLabel || obraId}</p>
          <p style="margin: 12px 0 0; font-size: 14px;"><strong>Mensaje:</strong><br/>${mensajeFinal}</p>
          ${!dbSaved && dbErrorMsg ? `<p style="margin: 14px 0 0; font-size: 12px; color: #b91c1c;">Nota: No se pudo guardar en tabla solicitudes (${dbErrorMsg}).</p>` : ""}
        </div>
      `,
    });
  }

  if (!dbSaved && !userMailRes.ok) {
    return NextResponse.json(
      { error: dbErrorMsg || userMailRes.error || "No se pudo procesar tu solicitud." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    codigo,
    dbSaved,
    emailSent: userMailRes.ok,
  });
}
