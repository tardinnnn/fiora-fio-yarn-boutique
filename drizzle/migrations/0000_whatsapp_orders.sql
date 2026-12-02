ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'enviado_whatsapp';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '';
ALTER TABLE public.orders ALTER COLUMN email SET DEFAULT '';
ALTER TABLE public.orders ALTER COLUMN payment_method SET DEFAULT 'pix_whatsapp';