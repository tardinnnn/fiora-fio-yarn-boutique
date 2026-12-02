import type { Json } from "@/integrations/supabase/types";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Schema = z.object({
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(120),
  delivery: z.enum(["Retirada", "Entrega em mãos", "Envio pelos Correios"]),
  notes: z.string().max(500).default(""),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive().max(50),
        variants: z.object({ size: z.string().optional(), color: z.string().optional(), keyring: z.boolean().optional() }),
      }),
    )
    .min(1)
    .max(50),
});

export const createWhatsappOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ids = [...new Set(data.items.map((i) => i.productId))];
    const { data: products } = await supabaseAdmin.from("products").select("*").in("id", ids).eq("active", true);
    if (!products?.length) throw new Error("Produtos não encontrados.");

    let subtotal = 0;
    let hasCustom = false;
    const lines = [];
    for (const it of data.items) {
      const p = products.find((x) => x.id === it.productId);
      if (!p) continue;
      let unit = p.promo_price != null && Number(p.promo_price) > 0 ? Number(p.promo_price) : Number(p.price);
      const opts = (p.options ?? {}) as { sizes?: { label: string; delta: number }[]; colors?: { label: string; delta: number }[]; keyring?: number };
      const s = opts.sizes?.find((x) => x.label === it.variants.size);
      if (s) unit += Number(s.delta);
      const c = opts.colors?.find((x) => x.label === it.variants.color);
      if (c) unit += Number(c.delta);
      if (it.variants.keyring && typeof opts.keyring === "number") unit += opts.keyring;
      unit = Number(unit.toFixed(2));
      subtotal += unit * it.quantity;
      if (p.availability === "encomenda") hasCustom = true;
      lines.push({ p, it, unit });
    }
    subtotal = Number(subtotal.toFixed(2));

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({
        name: data.name,
        city: data.city,
        shipping_method: data.delivery,
        notes: data.notes,
        subtotal,
        total: subtotal,
        has_custom_items: hasCustom,
        status: "enviado_whatsapp",
      })
      .select("id, number")
      .single();
    if (error || !order) throw new Error("Não foi possível registrar o pedido.");

    await supabaseAdmin.from("order_items").insert(
      lines.map(({ p, it, unit }) => ({
        order_id: order.id,
        product_id: p.id,
        name: p.name,
        image: p.images?.[0] ?? "",
        options: it.variants as NonNullable<Json>,
        unit_price: unit,
        quantity: it.quantity,
        availability: p.availability,
      })),
    );
    const { data: settings } = await supabaseAdmin.from("store_settings").select("whatsapp").eq("id", 1).maybeSingle();

    return {
      number: order.number,
      subtotal,
      whatsapp: settings?.whatsapp ?? "",
      lines: lines.map(({ p, it, unit }) => ({
        productId: p.id,
        name: p.name,
        quantity: it.quantity,
        lineTotal: Number((unit * it.quantity).toFixed(2)),
        productionDays: p.availability === "encomenda" ? p.production_days : null,
      })),
    };
  });
