import type { MetadataRoute } from "next";
import { listPlates, listRooms } from "@/server/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [plates, rooms] = await Promise.all([listPlates(), listRooms()]);
  return ["", "/shop", ...rooms.map((room) => `/collections/${room.slug}`), ...plates.map((plate) => `/product/${plate.slug}`)]
    .map((path) => ({ url: `https://plate.benmaltimouaad.com${path}` }));
}
