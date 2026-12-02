import type { Json } from "@/integrations/supabase/types";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ValidateCouponSchema = z.object({
  code: z.string().min(1).max(40),
  subtotal: z.number().nonnegative(),
});

export const validateCouponFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ValidateCouponSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = data.code.trim().toUpperCase();
    const { data: coupon, error } = await supabaseAdmin
      .from("coupons")
      .select("*")
      .eq("code", code)
      .eq("active", true)
      .maybeSingle();

    if (error || !coupon) {
      return { valid: false as const, message: "Cupom não encontrado ou inativo." };
    }
    if (coupon.valid_until && new Date(coupon.valid_until) < new Date()) {
      return { valid: false as const, message: "Este cupom já expirou." };
    }
    if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
      return { valid: false as const, message: "Este cupom atingiu o limite de usos." };
    }
    const discount =
      coupon.kind === "percent"
        ? Number(((data.subtotal * Number(coupon.value)) / 100).toFixed(2))
        : Math.min(data.subtotal, Number(coupon.value));

    return {
      valid: true as const,
      code: coupon.code,
      discount,
      message:
        coupon.kind === "percent"
          ? `Cupom aplicado: ${coupon.value}% de desconto! 🎉`
          : `Cupom aplicado: R$ ${Number(coupon.value).toFixed(2)} de desconto! 🎉`,
    };
  });

const CreateOrderSchema = z.object({
  userId: z.string().uuid().nullable().optional(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  cpf: z.string().optional().default(""),
  address: z.object({
    cep: z.string().default(""),
    street: z.string().default(""),
    number: z.string().default(""),
    complement: z.string().default(""),
    neighborhood: z.string().default(""),
    city: z.string().default(""),
    state: z.string().default(""),
  }),
  shippingMethod: z.string().min(1),
  shippingCost: z.number().nonnegative(),
  couponCode: z.string().nullable().optional(),
  paymentMethod: z.enum(["pix", "cartao", "boleto"]),
  notes: z.string().max(500).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
        variants: z.object({
          size: z.string().optional(),
          color: z.string().optional(),
          keyring: z.boolean().optional(),
        }),
      }),
    )
    .min(1),
});

export const createOrderFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => CreateOrderSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const productIds = [...new Set(data.items.map((i) => i.productId))];
    const { data: products, error: prodErr } = await supabaseAdmin
      .from("products")
      .select("*")
      .in("id", productIds);

    if (prodErr || !products || products.length === 0) {
      throw new Error("Não foi possível carregar os produtos do pedido.");
    }

    let subtotal = 0;
    let hasCustomItems = false;
    const resolvedItems: Array<{
      product_id: string;
      name: string;
      image: string;
      options: Record<string, unknown>;
      unit_price: number;
      quantity: number;
      availability: string;
    }> = [];

    for (const reqItem of data.items) {
      const prod = products.find((p) => p.id === reqItem.productId);
      if (!prod) continue;
      if (prod.availability === "encomenda") hasCustomItems = true;

      let unit = prod.promo_price != null && Number(prod.promo_price) > 0 ? Number(prod.promo_price) : Number(prod.price);
      const opts = (prod.options ?? {}) as {
        sizes?: Array<{ label: string; delta: number }>;
        colors?: Array<{ label: string; delta: number }>;
        keyring?: number;
      };
      if (reqItem.variants.size && opts.sizes) {
        const s = opts.sizes.find((x) => x.label === reqItem.variants.size);
        if (s) unit += Number(s.delta);
      }
      if (reqItem.variants.color && opts.colors) {
        const c = opts.colors.find((x) => x.label === reqItem.variants.color);
        if (c) unit += Number(c.delta);
      }
      if (reqItem.variants.keyring && typeof opts.keyring === "number") {
        unit += Number(opts.keyring);
      }
      unit = Math.max(1, Number(unit.toFixed(2)));
      subtotal += unit * reqItem.quantity;

      resolvedItems.push({
        product_id: prod.id,
        name: prod.name,
        image: prod.images?.[0] ?? "",
        options: reqItem.variants,
        unit_price: unit,
        quantity: reqItem.quantity,
        availability: prod.availability,
      });
    }

    let discount = 0;
    let appliedCoupon: string | null = null;
    if (data.couponCode) {
      const code = data.couponCode.trim().toUpperCase();
      const { data: coupon } = await supabaseAdmin
        .from("coupons")
        .select("*")
        .eq("code", code)
        .eq("active", true)
        .maybeSingle();
      if (coupon && (!coupon.valid_until || new Date(coupon.valid_until) >= new Date())) {
        discount =
          coupon.kind === "percent"
            ? Number(((subtotal * Number(coupon.value)) / 100).toFixed(2))
            : Math.min(subtotal, Number(coupon.value));
        appliedCoupon = coupon.code;
        await supabaseAdmin
          .from("coupons")
          .update({ used_count: (coupon.used_count ?? 0) + 1 })
          .eq("id", coupon.id);
      }
    }

    const shippingCost = data.shippingMethod === "retirada" ? 0 : Number(data.shippingCost);
    const total = Math.max(1, Number((subtotal - discount + shippingCost).toFixed(2)));

    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: data.userId ?? null,
        name: data.name,
        email: data.email,
        phone: data.phone,
        cpf: data.cpf,
        address: data.address,
        shipping_method: data.shippingMethod,
        shipping_cost: shippingCost,
        subtotal,
        discount,
        total,
        coupon_code: appliedCoupon,
        payment_method: data.paymentMethod,
        notes: data.notes,
        has_custom_items: hasCustomItems,
        status: "aguardando_pagamento",
      })
      .select("*")
      .single();

    if (orderErr || !order) {
      throw new Error(`Erro ao criar pedido: ${orderErr?.message ?? "desconhecido"}`);
    }

    await supabaseAdmin.from("order_items").insert(
      resolvedItems.map((it) => ({
        order_id: order.id,
        ...it,
        options: it.options as NonNullable<Json>,
      })),
    );

    // Decrement stock for pronta entrega items and increment sold_count
    for (const item of resolvedItems) {
      const prod = products.find((p) => p.id === item.product_id);
      if (!prod) continue;
      const nextStock = prod.availability === "pronta" ? Math.max(0, (prod.stock ?? 0) - item.quantity) : prod.stock;
      await supabaseAdmin
        .from("products")
        .update({ stock: nextStock, sold_count: (prod.sold_count ?? 0) + item.quantity })
        .eq("id", prod.id);
    }

    const pixCode = `00020126580014BR.GOV.BCB.PIX0136fiorafio-pedido-${order.number}520400005303986540${total.toFixed(2)}5802BR5910FIORA FIO6009SAO PAULO62070503***6304FIOR`;

    return {
      orderId: order.id,
      orderNumber: order.number,
      accessToken: order.access_token,
      total,
      paymentMethod: data.paymentMethod,
      pixCode,
    };
  });

export const getOrderByTokenFn = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ token: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("*, order_items(*)")
      .eq("access_token", data.token)
      .maybeSingle();
    return order ?? null;
  });