import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FALLBACK_WHATSAPP } from "@/lib/fiora";
import { hasWhatsappConfigured } from "@/lib/whatsapp";

type SupabaseAdmin = (typeof import("@/integrations/supabase/client.server"))["supabaseAdmin"];

async function assertAdmin(supabaseAdmin: SupabaseAdmin, userId: string) {
  const { data } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) throw new Error("Área restrita à administradora da loja.");
}

/** Configurações públicas (sem origin_cep), lidas no servidor para não depender do grant anon. */
export const getPublicSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("store_settings")
    .select("whatsapp, agenda_open, promo_banner, free_shipping_threshold")
    .eq("id", 1)
    .maybeSingle();
  if (!data) {
    // Sem linha de configurações no banco: usa o número público da loja e a agenda aberta
    // (comportamento anterior do site) até a Ana salvar os valores no painel.
    return {
      whatsapp: FALLBACK_WHATSAPP,
      agenda_open: true,
      promo_banner: "",
      free_shipping_threshold: 250,
    };
  }
  return {
    whatsapp: hasWhatsappConfigured(data.whatsapp) ? data.whatsapp : FALLBACK_WHATSAPP,
    agenda_open: Boolean(data.agenda_open),
    promo_banner: data.promo_banner ?? "",
    free_shipping_threshold: Number(data.free_shipping_threshold ?? 250),
  };
});

const AdminSettingsSchema = z.object({
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(
      (v) => v === "" || (v.length >= 10 && v.length <= 15),
      "WhatsApp inválido: use DDI+DDD+número, só dígitos.",
    ),
  agenda_open: z.boolean(),
  promo_banner: z.string().trim().max(200).default(""),
  free_shipping_threshold: z.number().min(0).max(100000),
  origin_cep: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length <= 8, "CEP de origem inválido."),
});

export const getAdminSettingsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(supabaseAdmin, context.userId);
    const { data, error } = await supabaseAdmin
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw new Error("Não foi possível ler as configurações da loja.");
    return (
      data ?? {
        whatsapp: FALLBACK_WHATSAPP,
        agenda_open: true,
        promo_banner: "",
        free_shipping_threshold: 250,
        origin_cep: "",
      }
    );
  });

export const updateStoreSettingsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => AdminSettingsSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(supabaseAdmin, context.userId);
    // Upsert: funciona mesmo se a linha id=1 ainda não existir no banco.
    const { data: updated, error } = await supabaseAdmin
      .from("store_settings")
      .upsert(
        {
          id: 1,
          whatsapp: data.whatsapp,
          agenda_open: data.agenda_open,
          promo_banner: data.promo_banner,
          free_shipping_threshold: data.free_shipping_threshold,
          origin_cep: data.origin_cep,
        },
        { onConflict: "id" },
      )
      .select("*")
      .maybeSingle();
    if (error || !updated) throw new Error("Não foi possível salvar as configurações.");
    return updated;
  });

const OrderStatusSchema = z.enum([
  "enviado_whatsapp",
  "aguardando_pagamento",
  "pagamento_confirmado",
  "em_producao",
  "pronto",
  "enviado",
  "entregue",
  "cancelado",
]);

export const getOrdersFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(supabaseAdmin, context.userId);
    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Não foi possível carregar os pedidos.");
    const ids = (orders ?? []).map((o) => o.id);
    const { data: items } = ids.length
      ? await supabaseAdmin.from("order_items").select("*").in("order_id", ids)
      : { data: [] };
    const grouped = new Map<string, typeof items>();
    for (const item of items ?? []) {
      const list = grouped.get(item.order_id) ?? [];
      list.push(item);
      grouped.set(item.order_id, list);
    }
    return (orders ?? []).map((o) => ({ ...o, items: grouped.get(o.id) ?? [] }));
  });

export const updateOrderStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: OrderStatusSchema,
        tracking_code: z.string().trim().max(60).nullable().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(supabaseAdmin, context.userId);
    const patch: { status: typeof data.status; tracking_code?: string | null } = {
      status: data.status,
    };
    if (data.tracking_code !== undefined) patch.tracking_code = data.tracking_code || null;
    const { data: updated, error } = await supabaseAdmin
      .from("orders")
      .update(patch)
      .eq("id", data.id)
      .select("id, status, tracking_code")
      .single();
    if (error || !updated) throw new Error("Não foi possível atualizar o pedido.");
    return updated;
  });

const CustomRequestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  contact: z.string().trim().min(2).max(120),
  email: z.string().trim().max(120).optional().default(""),
  reference: z.string().trim().min(3).max(1000),
  size: z.string().trim().max(120).default(""),
  color: z.string().trim().max(120).default(""),
  deadline: z.string().trim().max(120).default(""),
  imageLink: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^https?:\/\/.+/i.test(v),
      "O link da imagem precisa começar com http(s)://",
    )
    .optional()
    .default(""),
  notes: z.string().trim().max(500).default(""),
});

export const createCustomRequestFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => CustomRequestSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: settings } = await supabaseAdmin
      .from("store_settings")
      .select("whatsapp, agenda_open")
      .eq("id", 1)
      .maybeSingle();
    if (settings && !settings.agenda_open) {
      throw new Error("Encomendas fechadas no momento. Tente de novo quando a agenda reabrir 💗");
    }
    const reference = data.notes ? `${data.reference}\nObs.: ${data.notes}` : data.reference;
    const { data: row, error } = await supabaseAdmin
      .from("custom_requests")
      .insert({
        name: data.name,
        contact: data.contact,
        email: data.email ?? "",
        reference,
        size: data.size,
        color: data.color,
        deadline: data.deadline,
        images: data.imageLink ? [data.imageLink] : [],
        status: "novo",
      })
      .select("id")
      .single();
    if (error || !row) throw new Error("Não foi possível registrar sua encomenda. Tente de novo.");
    return {
      id: row.id,
      whatsapp: hasWhatsappConfigured(settings?.whatsapp)
        ? (settings?.whatsapp as string)
        : FALLBACK_WHATSAPP,
    };
  });

export const getCustomRequestsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(supabaseAdmin, context.userId);
    const { data, error } = await supabaseAdmin
      .from("custom_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Não foi possível carregar as encomendas.");
    return data ?? [];
  });

export const updateCustomRequestFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.string().trim().min(1).max(40),
        quote_value: z.number().min(0).max(1000000).nullable().optional(),
        admin_notes: z.string().trim().max(2000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(supabaseAdmin, context.userId);
    const patch: { status: string; quote_value?: number | null; admin_notes?: string } = {
      status: data.status,
    };
    if (data.quote_value !== undefined) patch.quote_value = data.quote_value;
    if (data.admin_notes !== undefined) patch.admin_notes = data.admin_notes;
    const { data: updated, error } = await supabaseAdmin
      .from("custom_requests")
      .update(patch)
      .eq("id", data.id)
      .select("id, status, quote_value, admin_notes")
      .single();
    if (error || !updated) throw new Error("Não foi possível atualizar a encomenda.");
    return updated;
  });
