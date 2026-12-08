import type { Json } from "@/integrations/supabase/types";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FALLBACK_WHATSAPP, formatVariantSummary, getDisplayProductName } from "@/lib/fiora";
import { hasWhatsappConfigured } from "@/lib/whatsapp";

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
        variants: z.object({
          size: z.string().optional(),
          color: z.string().optional(),
          keyring: z.boolean().optional(),
        }),
      }),
    )
    .min(1)
    .max(50),
});

export const createWhatsappOrderFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => Schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: settings } = await supabaseAdmin
      .from("store_settings")
      .select("whatsapp, agenda_open")
      .eq("id", 1)
      .maybeSingle();
    // Banco tem precedência; sem número salvo, usa o WhatsApp público da loja.
    const whatsapp = hasWhatsappConfigured(settings?.whatsapp)
      ? (settings?.whatsapp as string)
      : FALLBACK_WHATSAPP;
    const agendaOpen = settings ? Boolean(settings.agenda_open) : true;

    // Agrupa duplicatas (mesmo produto + mesma variação) antes de validar estoque.
    const grouped = new Map<string, (typeof data.items)[number]>();
    for (const it of data.items) {
      const key = `${it.productId}__${it.variants.size ?? ""}__${it.variants.color ?? ""}__${it.variants.keyring ? "1" : "0"}`;
      const prev = grouped.get(key);
      grouped.set(key, prev ? { ...prev, quantity: prev.quantity + it.quantity } : { ...it });
    }
    const items = [...grouped.values()];

    const ids = [...new Set(items.map((i) => i.productId))];
    const { data: products, error: productsError } = await supabaseAdmin
      .from("products")
      .select("*")
      .in("id", ids)
      .eq("active", true);
    if (productsError) throw new Error("Não foi possível conferir sua cestinha. Tente de novo.");
    const byId = new Map((products ?? []).map((p) => [p.id, p]));

    let subtotal = 0;
    let hasCustom = false;
    const lines = [];
    for (const it of items) {
      const p = byId.get(it.productId);
      if (!p) {
        throw new Error(
          "Algum item da cestinha não está mais disponível. Remova-o e tente de novo.",
        );
      }
      if (p.availability === "encomenda") {
        hasCustom = true;
        if (!agendaOpen) throw new Error("Encomendas fechadas no momento.");
      }
      if (p.availability === "pronta" && it.quantity > Number(p.stock ?? 0)) {
        throw new Error(`“${p.name}” tem só ${p.stock} em estoque. Ajuste a quantidade.`);
      }
      let unit =
        p.promo_price != null && Number(p.promo_price) > 0
          ? Number(p.promo_price)
          : Number(p.price);
      const opts = (p.options ?? {}) as {
        sizes?: { label: string; delta: number }[];
        colors?: { label: string; delta: number }[];
        keyring?: number;
      };
      if (it.variants.size) {
        const s = opts.sizes?.find((x) => x.label === it.variants.size);
        if (!s) throw new Error(`Tamanho indisponível para “${p.name}”. Escolha outro tamanho.`);
        unit += Number(s.delta);
      }
      if (it.variants.color) {
        const c = opts.colors?.find((x) => x.label === it.variants.color);
        if (!c) throw new Error(`Cor indisponível para “${p.name}”. Escolha outra cor.`);
        unit += Number(c.delta);
      }
      if (it.variants.keyring) {
        if (typeof opts.keyring !== "number")
          throw new Error(`“${p.name}” não tem opção de chaveiro.`);
        unit += opts.keyring;
      }
      unit = Number(unit.toFixed(2));
      subtotal += unit * it.quantity;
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

    const { error: itemsError } = await supabaseAdmin.from("order_items").insert(
      lines.map(({ p, it, unit }) => ({
        order_id: order.id,
        product_id: p.id,
        name: getDisplayProductName(p),
        image: p.images?.[0] ?? "",
        options: it.variants as NonNullable<Json>,
        unit_price: unit,
        quantity: it.quantity,
        availability: p.availability,
      })),
    );
    if (itemsError) {
      await supabaseAdmin.from("orders").delete().eq("id", order.id);
      throw new Error(
        "Não foi possível registrar o pedido. Sua cestinha foi mantida — tente de novo.",
      );
    }

    return {
      number: order.number,
      subtotal,
      whatsapp,
      lines: lines.map(({ p, it, unit }) => ({
        productId: p.id,
        name: getDisplayProductName(p),
        variant: formatVariantSummary(it.variants),
        quantity: it.quantity,
        lineTotal: Number((unit * it.quantity).toFixed(2)),
        productionDays: p.availability === "encomenda" ? p.production_days : null,
      })),
    };
  });
