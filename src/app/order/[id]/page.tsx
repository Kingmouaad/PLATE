import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyBag } from "@/components/empty-bag";
import { money, toneStyle } from "@/lib/format";
import { listPlates } from "@/server/catalog";
import { db } from "@/server/db";

export const metadata = { title: "Order placed", robots: { index: false } };

const list = new Intl.ListFormat("en");
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const { id } = await params;
  const [plates, order] = await Promise.all([
    listPlates(),
    // Anyone with the link can open this page, so it never loads the email or the address.
    db.order.findUnique({
      where: { id },
      select: {
        name: true,
        totalCents: true,
        createdAt: true,
        items: { select: { id: true, productId: true, size: true, quantity: true, priceCents: true } },
      },
    }),
  ]);
  if (!order) notFound();

  const mine = plates.filter((plate) => order.items.some((item) => item.productId === plate.id));
  const numbers = list.format(mine.map((plate) => String(plate.number)));

  return (
    <>
      <EmptyBag orderId={id} />
      <section className="flex h-[calc(100svh-7rem)] min-h-[34rem] flex-col md:h-[calc(100svh-4rem)]">
        <div className="flex flex-col gap-3 px-4 pb-5 pt-4 md:flex-row md:items-end md:justify-between lg:px-8 lg:pb-8">
          <h1 className="text-[clamp(2.6rem,7.4vw,7.5rem)] font-medium leading-[0.9] tracking-[-0.045em]">
            {mine.length === 1 ? `Plate ${numbers} is yours.` : `Plates ${numbers} are yours.`}
          </h1>
          <p className="max-w-xs leading-snug lg:text-lg">
            Thank you, {order.name.split(" ")[0]}. Your order is placed.
          </p>
        </div>
        {/* The strips of the home page again. The ones you bought open, the others stay closed. */}
        <ol aria-hidden className="flex min-h-0 flex-1 flex-col md:flex-row">
          {plates.map((plate) => {
            const bought = mine.includes(plate);
            return (
              <li
                key={plate.id}
                style={{ ...toneStyle(plate.tone), flexGrow: bought ? 14 : 1 }}
                className="opening relative min-h-0 min-w-0 basis-0 overflow-hidden"
              >
                {bought && (
                  <>
                    <Image
                      src={plate.images[mine.length > 3 ? 0 : 1]}
                      alt=""
                      fill
                      loading="eager"
                      sizes="(min-width: 768px) 70vw, 100vw"
                      className="object-cover object-[50%_20%]"
                    />
                    <span className="absolute left-4 top-3 font-plate text-6xl leading-none lg:left-6 lg:top-6 lg:text-9xl">{plate.number}</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-12 px-4 py-14 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-10">
          <div>
            <h2 className="text-4xl font-medium leading-none tracking-[-0.03em] lg:text-6xl">What happens now?</h2>
            <p className="mt-6 max-w-md text-lg leading-snug">
              In a real shop, we would start cutting. This one is a demo, so nothing was charged and nothing will arrive. But the
              stock did go down, and nobody else can order your piece of cloth.
            </p>
          </div>
          <Link href="/shop" className="flex h-14 items-center bg-ink px-8 text-lg font-medium text-paper">
            Back to all plates
          </Link>
        </div>
        <div>
          <dl className="flex justify-between gap-4 border-b border-ink pb-4">
            <div>
              <dt>Order</dt>
              <dd className="font-medium tabular-nums">{id.slice(-6).toUpperCase()}</dd>
            </div>
            <div className="text-right">
              <dt>Placed</dt>
              <dd className="font-medium">{day.format(order.createdAt)}</dd>
            </div>
          </dl>
          <ul>
            {order.items.map((item) => {
              const plate = plates.find(({ id }) => id === item.productId);
              return (
                plate && (
                  <li key={item.id} className="flex items-center gap-4 border-b border-ink/25 py-4">
                    <span style={toneStyle(plate.tone)} className="grid size-16 shrink-0 place-items-center font-plate text-4xl">
                      {plate.number}
                    </span>
                    <p className="flex-1">
                      <Link href={`/product/${plate.slug}`} className="text-lg font-medium underline-offset-4 hover:underline">
                        {plate.name}
                      </Link>
                      <br />
                      {item.size !== "ONE" && `Size ${item.size}, `}
                      {item.quantity} × {money(item.priceCents)}
                      <br />
                      {plate.stock > 0 ? `${plate.stock} left now` : "This cloth is finished"}
                    </p>
                    <p className="self-start text-lg tabular-nums">{money(item.priceCents * item.quantity)}</p>
                  </li>
                )
              );
            })}
          </ul>
          <p className="flex justify-between pt-5 text-3xl font-medium">
            Total <span className="tabular-nums">{money(order.totalCents)}</span>
          </p>
        </div>
      </section>
    </>
  );
}
