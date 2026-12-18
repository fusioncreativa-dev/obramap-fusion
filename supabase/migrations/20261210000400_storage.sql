-- =====================================================================
-- ObraMap · Migración 4: buckets de Storage y sus políticas
-- Convención de rutas (la primera carpeta decide el permiso):
--   fotos-obras/{obra_id}/{foto_id}.jpg          privado
--   fotos-miniaturas/{obra_id}/{foto_id}.jpg     público (miniatura ~400 px)
--   documentos-verificacion/{user_id}/...        privado
--   adjuntos-solicitudes/{user_id}/...           privado
--   destacados/{user_id}/...                     público
--   avatares/{user_id}/...                       público
--   recibos/{user_id}/...                        privado (lo escribe el backend)
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('fotos-obras',             'fotos-obras',             false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('fotos-miniaturas',        'fotos-miniaturas',        true,   1048576, array['image/jpeg', 'image/webp']),
  ('documentos-verificacion', 'documentos-verificacion', false, 10485760, array['image/jpeg', 'image/png', 'application/pdf']),
  ('adjuntos-solicitudes',    'adjuntos-solicitudes',    false, 10485760, array['image/jpeg', 'image/png', 'application/pdf']),
  ('destacados',              'destacados',              true,   5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatares',                'avatares',                true,   2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('recibos',                 'recibos',                 false,  2097152, array['application/pdf'])
on conflict (id) do nothing;

-- ---------- Fotos de obras (completas y miniaturas) ----------
create policy "fotos-obras: relevador sube a su carga pendiente" on storage.objects
  for insert to authenticated with check (
    bucket_id in ('fotos-obras', 'fotos-miniaturas')
    and (public.es_admin() or (public.es_relevador_habilitado() and (
      exists (select 1 from public.obras o
              where o.id::text = (storage.foldername(name))[1] and o.relevador_id = auth.uid() and o.estado = 'pendiente')
      or exists (select 1 from public.avances a
              where a.obra_id::text = (storage.foldername(name))[1] and a.relevador_id = auth.uid() and a.estado = 'pendiente')))));

create policy "fotos-obras: ver" on storage.objects
  for select to authenticated using (
    bucket_id = 'fotos-obras' and (
      public.es_admin()
      or owner_id = auth.uid()::text
      or (public.tiene_plan_pago() and exists (
            select 1 from public.obras o
            where o.id::text = (storage.foldername(name))[1] and o.estado = 'aprobada' and not o.oculta))));

create policy "fotos-obras: admin borra" on storage.objects
  for delete to authenticated using (bucket_id in ('fotos-obras', 'fotos-miniaturas') and public.es_admin());

-- ---------- Carpetas por usuario ----------
create policy "carpeta propia: subir" on storage.objects
  for insert to authenticated with check (
    bucket_id in ('documentos-verificacion', 'adjuntos-solicitudes', 'avatares')
    and (storage.foldername(name))[1] = auth.uid()::text);

create policy "destacados: subir con Premium" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'destacados'
    and ((storage.foldername(name))[1] = auth.uid()::text and public.plan_actual() = 'premium'
         or public.es_admin()));

create policy "carpeta propia: ver privados" on storage.objects
  for select to authenticated using (
    bucket_id in ('documentos-verificacion', 'adjuntos-solicitudes', 'recibos')
    and ((storage.foldername(name))[1] = auth.uid()::text or public.es_admin()));

create policy "carpeta propia: reemplazar" on storage.objects
  for update to authenticated using (
    bucket_id in ('avatares', 'destacados') and (storage.foldername(name))[1] = auth.uid()::text);

create policy "carpeta propia: borrar" on storage.objects
  for delete to authenticated using (
    (bucket_id in ('avatares', 'destacados') and (storage.foldername(name))[1] = auth.uid()::text)
    or (bucket_id in ('documentos-verificacion', 'adjuntos-solicitudes', 'destacados', 'avatares', 'recibos')
        and public.es_admin()));

create policy "recibos: admin sube" on storage.objects
  for insert to authenticated with check (bucket_id = 'recibos' and public.es_admin());
