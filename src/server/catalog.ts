import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import type { Plate } from "@/lib/types";
import { db } from "@/server/db";

const select = {
  id: true,
  slug: true,
  sortOrder: true,
  name: true,
  subtitle: true,
  description: true,
  priceCents: true,
  tone: true,
  images: true,
  materials: true,
  sizes: true,
  stock: true,
  collection: { select: { slug: true, name: true } },
} satisfies Prisma.ProductSelect;

const toPlate = ({ sortOrder, collection, ...row }: Prisma.ProductGetPayload<{ select: typeof select }>): Plate => ({
  ...row,
  number: sortOrder,
  room: collection,
});

/** Always in plate order, 1 to 8. */
export async function listPlates({ room, q }: { room?: string; q?: string } = {}) {
  const contains = q && { contains: q, mode: "insensitive" as const };
  const rows = await db.product.findMany({
    where: {
      collection: room ? { slug: room } : undefined,
      OR: contains ? [{ name: contains }, { subtitle: contains }, { materials: contains }] : undefined,
    },
    orderBy: { sortOrder: "asc" },
    select,
  });
  return rows.map(toPlate);
}

export const getPlate = cache(async (slug: string) => {
  const row = await db.product.findUnique({ where: { slug }, select });
  return row && toPlate(row);
});

export const listRooms = () => db.collection.findMany({ orderBy: { sortOrder: "asc" } });

export const getRoom = cache((slug: string) => db.collection.findUnique({ where: { slug } }));
