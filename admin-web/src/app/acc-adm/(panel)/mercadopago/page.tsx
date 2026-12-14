import type { Metadata } from "next";
import { MercadoPagoConfig } from "./mercadopago-config";

export const metadata: Metadata = { title: "Mercado Pago · Administrador ObraMap" };

export default function MercadoPagoPage() {
  return <MercadoPagoConfig />;
}
