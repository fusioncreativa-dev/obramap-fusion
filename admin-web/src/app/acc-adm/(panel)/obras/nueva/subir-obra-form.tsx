"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, ImagePlus, MapPin, Trash2, UploadCloud } from "lucide-react";
import { Button, Card } from "@admin/components/ui";
import { PageHeader } from "@admin/components/admin-shell";
import { inputClass, labelClass, useToast } from "@admin/components/admin-ui";
import { MapaUbicacionPicker, type UbicacionSeleccionada } from "@/components/mapa-ubicacion-picker";
import { createClient } from "@/lib/supabase/client";

type CatalogoItem = { id: number; nombre: string };
type DeptoItem = { id: number; provincia_id: number; nombre: string };
type ProvinciaItem = { id: number; nombre: string; activa: boolean };

async function generarMiniatura(file: File, maxPx = 400): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.82);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export function SubirObraForm() {
  const toast = useToast();
  const [tipos, setTipos] = useState<CatalogoItem[]>([]);
  const [etapas, setEtapas] = useState<CatalogoItem[]>([]);
  const [provincias, setProvincias] = useState<ProvinciaItem[]>([]);
  const [deptos, setDeptos] = useState<DeptoItem[]>([]);
  const [provinciaId, setProvinciaId] = useState<string>("");

  const [direccion, setDireccion] = useState("");
  const [localidad, setLocalidad] = useState("");
  const [departamentoId, setDepartamentoId] = useState("");
  const [tipoObraId, setTipoObraId] = useState("");
  const [etapaId, setEtapaId] = useState("");
  const [cartel, setCartel] = useState<"ninguno" | "tecnico" | "comercial" | "ambos">("ninguno");
  const [lat, setLat] = useState("-32.8895");
  const [lng, setLng] = useState("-68.8458");
  const [profesionalTexto, setProfesionalTexto] = useState("");
  const [empresaTexto, setEmpresaTexto] = useState("");
  const [nota, setNota] = useState("");
  const [publicarDirecto, setPublicarDirecto] = useState(true);
  const [fotos, setFotos] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [creada, setCreada] = useState<{ id: string; codigo: string | null; estado: string } | null>(null);

  useEffect(() => {
    const loadCatalogs = async () => {
      const supabase = createClient();
      const [tRes, eRes, dRes, pRes] = await Promise.all([
        supabase.from("tipos_obra").select("id, nombre").eq("activo", true).order("orden"),
        supabase.from("etapas").select("id, nombre").eq("activo", true).order("orden"),
        supabase.from("departamentos").select("id, provincia_id, nombre").order("nombre"),
        supabase.from("provincias").select("id, nombre, activa").order("nombre"),
      ]);
      if (tRes.data) {
        setTipos(tRes.data);
        if (tRes.data[0]) setTipoObraId(String(tRes.data[0].id));
      }
      if (eRes.data) {
        setEtapas(eRes.data);
        const def = eRes.data.find((x) => x.nombre !== "Desconocido") ?? eRes.data[0];
        if (def) setEtapaId(String(def.id));
      }
      const provList = pRes.data ?? [];
      setProvincias(provList);
      const activeProv = provList.find((p) => p.activa) ?? provList[0];
      if (activeProv) setProvinciaId(String(activeProv.id));

      const deptoList = dRes.data ?? [];
      setDeptos(deptoList);
      if (activeProv) {
        const firstDepto = deptoList.find((d) => d.provincia_id === activeProv.id);
        if (firstDepto) setDepartamentoId(String(firstDepto.id));
      }
    };
    loadCatalogs();
  }, []);

  const deptosDeProvincia = deptos.filter((d) => d.provincia_id === Number(provinciaId));

  const handleUbicacion = (u: UbicacionSeleccionada) => {
    setLat(u.lat.toFixed(6));
    setLng(u.lng.toFixed(6));
    if (u.direccion) setDireccion(u.direccion);
    if (u.localidad) setLocalidad(u.localidad);

    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    let nextProvId = Number(provinciaId);
    if (u.provincia && provincias.length > 0) {
      const targetProv = norm(u.provincia);
      const matchProv = provincias.find(
        (p) => norm(p.nombre) === targetProv || targetProv.includes(norm(p.nombre)) || norm(p.nombre).includes(targetProv),
      );
      if (matchProv) {
        nextProvId = matchProv.id;
        setProvinciaId(String(matchProv.id));
      }
    }

    const deptosTarget = deptos.filter((d) => d.provincia_id === nextProvId);
    if (u.departamento && deptosTarget.length > 0) {
      const target = norm(u.departamento);
      const match = deptosTarget.find((d) => target.includes(norm(d.nombre)) || norm(d.nombre).includes(target));
      if (match) setDepartamentoId(String(match.id));
    } else if (deptosTarget.length === 0) {
      setDepartamentoId("");
    }
  };

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (!selected.length) return;
    setFotos((prev) => [...prev, ...selected].slice(0, 5));
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (!direccion.trim()) return setError("Ingresá la dirección de la obra.");
    if (!tipoObraId || !etapaId || !provinciaId) return setError("Completá provincia, tipo y etapa.");
    if (Number.isNaN(latNum) || Number.isNaN(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
      return setError("Las coordenadas de latitud/longitud no son válidas.");
    }

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      setError("Tu sesión expiró. Volvé a ingresar.");
      return;
    }

    // 1. Insertar la obra en estado pendiente primero (para subir fotos con reglas estándar)
    // o directamente aprobada si publicarDirecto = true (el usuario es admin).
    const { data: obra, error: obraErr } = await supabase
      .from("obras")
      .insert({
        relevador_id: user.id,
        tipo_obra_id: Number(tipoObraId),
        etapa_id: Number(etapaId),
        cartel,
        direccion: direccion.trim(),
        provincia_id: Number(provinciaId),
        departamento_id: departamentoId ? Number(departamentoId) : null,
        localidad: localidad.trim() || null,
        lat: latNum,
        lng: lngNum,
        profesional_texto: profesionalTexto.trim() || null,
        empresa_texto: empresaTexto.trim() || null,
        nota: nota.trim() || null,
        estado: "pendiente",
      })
      .select("id, codigo, estado")
      .single();

    if (obraErr || !obra) {
      setSaving(false);
      setError(obraErr?.message ?? "No se pudo guardar el proyecto.");
      return;
    }

    // 2. Subir fotos (máx 5) a Storage e insertar filas en public.fotos
    for (let i = 0; i < fotos.length; i++) {
      const file = fotos[i];
      const fotoId = crypto.randomUUID();
      const path = `${obra.id}/${fotoId}.jpg`;

      const { error: upErr } = await supabase.storage
        .from("fotos-obras")
        .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });

      if (upErr) {
        toast.show(`No se pudo subir la foto ${file.name}: ${upErr.message}`);
        continue;
      }

      const miniBlob = await generarMiniatura(file);
      const { error: miniErr } = await supabase.storage
        .from("fotos-miniaturas")
        .upload(path, miniBlob, { contentType: "image/jpeg", upsert: false });

      await supabase.from("fotos").insert({
        id: fotoId,
        obra_id: obra.id,
        storage_path: path,
        miniatura_path: miniErr ? null : path,
        orden: i,
        es_principal: i === 0,
        bytes: file.size,
        subida_por: user.id,
      });
    }

    // 3. Si eligió publicar directamente, actualizar estado a 'aprobada' para que tg_obra_guardar asigne OB-xxxx
    let finalObra = obra;
    if (publicarDirecto) {
      const { data: aprobada, error: apErr } = await supabase
        .from("obras")
        .update({ estado: "aprobada" })
        .eq("id", obra.id)
        .select("id, codigo, estado")
        .single();
      if (!apErr && aprobada) {
        finalObra = aprobada;
      }
    }

    setSaving(false);
    setCreada(finalObra);
    toast.show("Obra guardada en Supabase");
  };

  if (creada) {
    return (
      <Card className="mx-auto mt-6 max-w-xl p-8 text-center">
        <CheckCircle2 size={48} className="mx-auto text-green" />
        <h1 className="mt-4 text-2xl font-bold text-navy">
          {creada.estado === "aprobada" ? "¡Obra publicada!" : "Obra guardada en moderación"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {creada.codigo
            ? <>Código asignado: <strong className="text-navy">{creada.codigo}</strong>. Ya figura en el mapa y listado público.</>
            : "Quedó pendiente en la cola de moderación para su revisión."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => { setCreada(null); setDireccion(""); setLocalidad(""); setProfesionalTexto(""); setEmpresaTexto(""); setNota(""); setFotos([]); }}>
            Subir otra obra
          </Button>
          <Link href="/acc-adm/obras" className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-navy hover:bg-surface">
            Volver a Obras
          </Link>
          <Link href="/obras" className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-navy hover:bg-surface">
            Ver en el portal
          </Link>
        </div>
        {toast.node}
      </Card>
    );
  }

  return (
    <>
      <PageHeader
        title="Subir obra"
        subtitle="Cargá una obra nueva con su ubicación, etapa y hasta 5 fotos directamente en la base de datos."
        action={
          <Link href="/acc-adm/obras" className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-navy hover:bg-surface">
            Volver a Obras
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-5 p-6 lg:col-span-2">
          <div data-tour="nueva-obra-mapa">
            <span className={labelClass}>Ubicación en el mapa *</span>
            <div className="mt-1.5">
              <MapaUbicacionPicker
                lat={Number(lat) || -32.8895}
                lng={Number(lng) || -68.8458}
                onSelect={handleUbicacion}
              />
            </div>
          </div>
          <div data-tour="nueva-obra-datos" className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={labelClass}>Dirección *</span>
              <input value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Ej: Av. San Martín 1450" className={inputClass} required />
            </label>
            <label className="block">
              <span className={labelClass}>Provincia *</span>
              <select
                value={provinciaId}
                onChange={(e) => {
                  const pid = e.target.value;
                  setProvinciaId(pid);
                  const first = deptos.find((d) => d.provincia_id === Number(pid));
                  setDepartamentoId(first ? String(first.id) : "");
                }}
                className={inputClass}
              >
                {provincias.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Departamento {deptosDeProvincia.length > 0 ? "*" : "(opcional)"}</span>
              <select value={departamentoId} onChange={(e) => setDepartamentoId(e.target.value)} className={inputClass}>
                {deptosDeProvincia.length === 0 ? (
                  <option value="">Sin departamentos cargados</option>
                ) : (
                  deptosDeProvincia.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre}
                    </option>
                  ))
                )}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className={labelClass}>Localidad / Barrio</span>
              <input value={localidad} onChange={(e) => setLocalidad(e.target.value)} placeholder="Ej: Chacras de Coria" className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Tipo de obra *</span>
              <select value={tipoObraId} onChange={(e) => setTipoObraId(e.target.value)} className={inputClass}>
                {tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Etapa actual *</span>
              <select value={etapaId} onChange={(e) => setEtapaId(e.target.value)} className={inputClass}>
                {etapas.map((et) => <option key={et.id} value={et.id}>{et.nombre}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Latitud *</span>
              <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="-32.8895" className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Longitud *</span>
              <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="-68.8458" className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Cartel de obra</span>
              <select value={cartel} onChange={(e) => setCartel(e.target.value as typeof cartel)} className={inputClass}>
                <option value="ninguno">Ninguno</option>
                <option value="tecnico">Técnico</option>
                <option value="comercial">Comercial</option>
                <option value="ambos">Ambos</option>
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Profesional en cartel</span>
              <input value={profesionalTexto} onChange={(e) => setProfesionalTexto(e.target.value)} placeholder="Ej: Arq. Juan Pérez · Mat. 1234" className={inputClass} />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelClass}>Empresa en cartel</span>
              <input value={empresaTexto} onChange={(e) => setEmpresaTexto(e.target.value)} placeholder="Ej: Constructora Andes S.A." className={inputClass} />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelClass}>Observaciones / Notas</span>
              <textarea rows={3} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Detalles constructivos, frente, accesos…" className={`${inputClass} !h-auto py-3`} />
            </label>
          </div>
        </Card>

        <div className="space-y-6">
          <Card data-tour="nueva-obra-fotos" className="p-6">
            <h2 className="flex items-center gap-2 font-bold text-navy"><ImagePlus size={18} className="text-green" /> Fotos (máx. 5)</h2>
            <p className="mt-1 text-xs text-muted">La primera foto será la principal y se genera su miniatura automáticamente.</p>
            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-surface p-5 text-center hover:border-blue">
              <UploadCloud size={24} className="text-blue" />
              <span className="text-sm font-semibold text-navy">Seleccionar imágenes</span>
              <span className="text-xs text-muted">JPG, PNG o WebP hasta 10 MB</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onFiles} className="sr-only" />
            </label>
            {fotos.length > 0 && (
              <ul className="mt-4 space-y-2">
                {fotos.map((f, idx) => (
                  <li key={`${f.name}-${idx}`} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-xs">
                    <span className="truncate font-medium text-navy">{idx === 0 ? "★ " : ""}{f.name}</span>
                    <button type="button" onClick={() => setFotos((xs) => xs.filter((_, i) => i !== idx))} className="text-muted hover:text-danger">
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="space-y-4 p-6">
            <h2 className="flex items-center gap-2 font-bold text-navy"><MapPin size={18} className="text-blue" /> Publicación</h2>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={publicarDirecto} onChange={(e) => setPublicarDirecto(e.target.checked)} className="mt-1 accent-[#07b231]" />
              <span>
                <span className="block font-semibold text-navy">Publicar directamente (aprobada)</span>
                <span className="text-xs text-muted">Asigna código OB-xxxx al instante y la muestra en el portal. Si se destilda, queda en cola de moderación.</span>
              </span>
            </label>
            {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={saving}>
              {saving ? "Guardando obra…" : "Guardar obra"}
            </Button>
          </Card>
        </div>
      </form>
      {toast.node}
    </>
  );
}
