import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const rooms = [
  {
    slug: "nocturne",
    name: "Evening",
    tagline: "A coat, a dinner jacket and a pair of boots",
    description: "For the last hours of the day: a heavy coat for the walk, a dinner jacket for the table and boots for the way home.",
    coverImage: "/plates/dinner-worn.jpg",
  },
  {
    slug: "terra",
    name: "Field",
    tagline: "A blazer and a trouser that like weather",
    description: "Hopsack and flannel, cut wide enough to walk in. Both look better in their third winter than in their first.",
    coverImage: "/plates/blazer-worn.jpg",
  },
  {
    slug: "atelier",
    name: "Desk",
    tagline: "A knit, a briefcase and a shirt for weekdays",
    description: "What you reach for on a Tuesday: a soft roll neck, a good shirt and a case that carries the whole day.",
    coverImage: "/plates/knit-worn.jpg",
  },
];

/** In plate order: the first one is plate 1. The slugs are addresses, so they stay as they are. */
const plates = [
  {
    slug: "obsidian-coat",
    name: "Obsidian Ulster",
    subtitle: "Double-breasted overcoat",
    description: "A long charcoal coat in wool heavy enough to hold its line in the wind. Peak lapels, seven horn buttons.",
    priceCents: 2480_00,
    room: "nocturne",
    photos: "coat",
    tone: "#3e3d3c",
    materials: "Melton wool with 10% cashmere, horn buttons",
    sizes: ["38", "40", "42", "44", "46"],
  },
  {
    slug: "meridian-dinner-jacket",
    name: "Meridian Dinner Jacket",
    subtitle: "Shawl collar, one button",
    description: "Midnight blue, because under lamps it looks blacker than black. Satin on the collar and nowhere else.",
    priceCents: 1890_00,
    room: "nocturne",
    photos: "dinner",
    tone: "#212d42",
    materials: "Barathea wool, satin collar",
    sizes: ["38", "40", "42", "44"],
  },
  {
    slug: "limestone-blazer",
    name: "Limestone Blazer",
    subtitle: "Soft shoulder, brass buttons",
    description: "An oatmeal blazer with no padding in the shoulder. It opens over a knit and closes over a shirt.",
    priceCents: 620_00,
    room: "terra",
    photos: "blazer",
    tone: "#e1d3c1",
    materials: "Wool hopsack, brass buttons",
    sizes: ["38", "40", "42", "44", "46"],
  },
  {
    slug: "ochre-trouser",
    name: "Ochre Trouser",
    subtitle: "Pleated flannel trouser",
    description: "Pleats at the front, adjusters at the side, so there is no belt to think about. Falls straight to the shoe.",
    priceCents: 340_00,
    room: "terra",
    photos: "trousers",
    tone: "#b57e45",
    materials: "Wool flannel",
    sizes: ["30", "32", "34", "36", "38"],
  },
  {
    slug: "archive-knit",
    name: "Archive Roll Neck",
    subtitle: "Navy merino sweater",
    description: "Fine enough to wear under the blazer, warm enough to wear alone. Knitted in shape, not cut from cloth.",
    priceCents: 480_00,
    room: "atelier",
    photos: "knit",
    tone: "#23324c",
    materials: "Merino wool",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    slug: "studio-briefcase",
    name: "Bridle Briefcase",
    subtitle: "Two brass locks",
    description: "Leather that starts stiff and darkens where your hand goes. Room for a laptop, a book and lunch.",
    priceCents: 720_00,
    room: "atelier",
    photos: "briefcase",
    tone: "#6c3f26",
    materials: "Vegetable tanned bridle leather, solid brass",
    sizes: ["ONE"],
  },
  {
    slug: "eclipse-boot",
    name: "Eclipse Chelsea",
    subtitle: "Polished black boot",
    description: "A slim boot you pull on in two seconds. Polished calf outside, a quiet rubber sole below.",
    priceCents: 560_00,
    room: "nocturne",
    photos: "boots",
    tone: "#202020",
    materials: "Polished calf leather",
    sizes: ["40", "41", "42", "43", "44", "45"],
  },
  {
    slug: "club-collar-shirt",
    name: "Club Collar Oxford",
    subtitle: "White shirt, round collar",
    description: "The collar is rounded, so it sits flat under a knit. The last number in the book, and the one you will wear most.",
    priceCents: 195_00,
    room: "atelier",
    photos: "shirt",
    tone: "#f4f3f3",
    materials: "Two-ply cotton, mother-of-pearl buttons",
    sizes: ["15", "15.5", "16", "16.5", "17"],
  },
];

/** Safe to run again: it updates the texts and photos, and leaves the stock and the orders alone. */
async function main() {
  const roomIds = new Map<string, string>();
  for (const [sortOrder, room] of rooms.entries()) {
    const data = { ...room, sortOrder };
    const { id } = await db.collection.upsert({ where: { slug: room.slug }, create: data, update: data });
    roomIds.set(room.slug, id);
  }
  for (const [i, { room, photos, ...plate }] of plates.entries()) {
    const images = [`/plates/${photos}.jpg`, `/plates/${photos}-worn.jpg`, `/plates/${photos}-detail.jpg`];
    const data = { ...plate, images, heroImage: images[0], sortOrder: i + 1, collectionId: roomIds.get(room)! };
    await db.product.upsert({ where: { slug: plate.slug }, create: data, update: data });
  }
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });