REVOKE SELECT ON public.store_settings FROM anon, authenticated;
GRANT SELECT (id, free_shipping_threshold, agenda_open, promo_banner, whatsapp, updated_at) ON public.store_settings TO anon, authenticated;
GRANT ALL ON public.store_settings TO service_role;
DROP POLICY IF EXISTS "custom refs upload" ON storage.objects;
CREATE POLICY "custom refs admin upload" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'custom-requests' AND public.has_role(auth.uid(), 'admin'::public.app_role));