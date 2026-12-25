import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { placeOrder } from "@/actions/checkout";
import { ORDERS_PER_HOUR } from "@/lib/limits";
import { db } from "@/server/db";

// Uses the real database, with one garment of its own that it removes at the end.
const slug = "test-last-coat";
const customer = { name: "Test Customer", email: "test@example.com", address: "1 Test Street", city: "Oran", country: "Algeria" };
let productId = "";
const line = (quantity: number, size = "M") => ({ productId, size, quantity });
const stock = async () => (await db.product.findUniqueOrThrow({ where: { slug } })).stock;

async function clean() {
  await db.order.deleteMany({ where: { items: { some: { product: { slug } } } } });
  await db.order.deleteMany({ where: { email: customer.email } });
  await db.product.deleteMany({ where: { slug } });
}

before(async () => {
  await clean();
  const { id: collectionId } = await db.collection.findFirstOrThrow();
  const data = { slug, name: "Last Coat", description: "", priceCents: 100_00, heroImage: "", sizes: ["M", "L"], stock: 3, collectionId };
  productId = (await db.product.create({ data })).id;
});
after(async () => {
  await clean();
  await db.$disconnect();
});

test("two sizes of one garment share its stock", async () => {
  const result = await placeOrder({ ...customer, lines: [line(2, "M"), line(2, "L")] });
  assert.equal(result.ok, false);
  assert.equal(await stock(), 3);
});

test("bad input is refused", async () => {
  for (const lines of [[], [line(0)], [line(-1)], [line(99)], [line(1, "XXL")], [{ ...line(1), productId: "nope" }]]) {
    assert.equal((await placeOrder({ ...customer, lines })).ok, false);
  }
  const result = await placeOrder({ ...customer, email: "nope", city: " ", lines: [line(1)] });
  assert(!result.ok);
  assert.deepEqual(Object.keys(result.fields ?? {}), ["email", "city"]);
  assert.equal(await stock(), 3);
});

test("the price comes from the database, not from the browser", async () => {
  const result = await placeOrder({ ...customer, lines: [{ ...line(2), priceCents: 1 }] });
  assert(result.ok);
  assert.equal((await db.order.findUniqueOrThrow({ where: { id: result.orderId } })).totalCents, 200_00);
});

test("five people want the last one, and one gets it", async () => {
  const results = await Promise.all(Array.from({ length: 5 }, () => placeOrder({ ...customer, lines: [line(1)] })));
  assert.equal(results.filter((r) => r.ok).length, 1);
  assert.equal(await stock(), 0);
});

test("too many orders in one hour are refused", async () => {
  await db.product.update({ where: { slug }, data: { stock: 1 } });
  await db.order.createMany({ data: Array.from({ length: ORDERS_PER_HOUR }, () => ({ ...customer, totalCents: 0 })) });
  assert.equal((await placeOrder({ ...customer, lines: [line(1)] })).ok, false);
  assert.equal(await stock(), 1);
});
