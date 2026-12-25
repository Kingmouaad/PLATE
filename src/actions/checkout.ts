"use server";

import { z } from "zod";
import { MAX_QUANTITY, ORDERS_PER_HOUR } from "@/lib/limits";
import { db } from "@/server/db";

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Write your full name.").max(120),
  email: z.email("Write a valid email address.").max(254),
  address: z.string().trim().min(5, "Write your street and number.").max(240),
  city: z.string().trim().min(2, "Write your city.").max(120),
  postalCode: z.string().trim().max(12, "This postal code is too long.").default(""),
  country: z.string().trim().min(2, "Write your country.").max(120),
  lines: z
    .array(
      z.object({
        productId: z.string().min(1).max(64),
        size: z.string().min(1).max(8),
        quantity: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1, "Your bag is empty.")
    .max(50),
});

export type CheckoutResult = { ok: true; orderId: string } | { ok: false; error: string; fields?: Record<string, string> };

/** A problem the customer can understand and fix. */
class OrderProblem extends Error {}

export async function placeOrder(input: unknown): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    // One message for each field, so the form can show it where the mistake is.
    const fields: Record<string, string> = {};
    for (const { path, message } of parsed.error.issues) fields[String(path[0])] ??= message;
    return { ok: false, error: fields.lines ?? "Some details need another look.", fields };
  }
  const { lines, ...shipping } = parsed.data;

  // Two sizes of one garment are cut from the same cloth, so they share its stock.
  const wanted = new Map<string, number>();
  for (const { productId, quantity } of lines) wanted.set(productId, (wanted.get(productId) ?? 0) + quantity);

  try {
    // ponytail: one limit for everybody, and orders sent together can pass it by a few. Count per visitor if the shop gets busy.
    const recent = await db.order.count({ where: { createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } } });
    if (recent >= ORDERS_PER_HOUR) return { ok: false, error: "This demo shop is very busy. Please try again in an hour." };

    const order = await db.$transaction(async (tx) => {
      // Prices come from the database, never from the browser.
      const products = new Map(
        (await tx.product.findMany({ where: { id: { in: [...wanted.keys()] } } })).map((p) => [p.id, p]),
      );
      const items = lines.map(({ productId, size, quantity }) => {
        const product = products.get(productId);
        if (!product?.sizes.includes(size)) throw new OrderProblem("One garment is no longer available. Remove it from your bag.");
        return { productId, size, quantity, priceCents: product.priceCents };
      });

      // Check and take the stock in one step. With a check first and an update later, two
      // people could both buy the last coat. Sorted, so two orders never wait for each other.
      for (const [id, quantity] of [...wanted].sort()) {
        const { count } = await tx.product.updateMany({
          where: { id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (count === 0) throw new OrderProblem(`There is not enough cloth left for ${quantity} × ${products.get(id)?.name}.`);
      }

      return tx.order.create({
        data: {
          ...shipping,
          status: "PAID", // demo shop: no payment is taken
          totalCents: items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
          items: { create: items },
        },
        select: { id: true },
      });
    });
    return { ok: true, orderId: order.id };
  } catch (error) {
    if (error instanceof OrderProblem) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: "The order did not go through. Please try again." };
  }
}
