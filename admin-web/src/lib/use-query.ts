"use client";

import { useEffect, useState } from "react";

/**
 * Lee un parámetro de la URL (?obra=1048). También acepta #vista?obra=1048,
 * que es como navega la vista previa estática. En producción alcanza con useSearchParams.
 */
export function useQueryParam(name: string) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    const leer = () => {
      const q = window.location.search || window.location.hash.split("?")[1] || "";
      setValue(new URLSearchParams(q).get(name));
    };
    leer();
    window.addEventListener("hashchange", leer);
    return () => window.removeEventListener("hashchange", leer);
  }, [name]);
  return value;
}
