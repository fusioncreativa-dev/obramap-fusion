"use client";

import { useRol } from "@admin/components/role";

export function Saludo() {
  const { rol } = useRol();
  return <h1 className="text-2xl font-bold text-navy md:text-[28px]">Hola, {rol === "super" ? "Marcos" : "Lucía"}</h1>;
}
