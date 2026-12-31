import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { money, toneStyle } from "@/lib/format";
import { listPlates, listRooms } from "@/server/catalog";

export const revalidate = 60;

// When Vercel rebuilds this page it calls it "/index", so the "./" from the layout would be wrong here.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [plates, rooms] = await Promise.all([listPlates(), listRooms()]);

  return (
    <>
      <section className="flex h-[calc(100svh-7rem)] min-h-[36rem] flex-col md:h-[calc(100svh-4rem)]">
        <div className="flex flex-col gap-3 px-4 pb-5 pt-4 md:flex-row md:items-end md:justify-between lg:px-8 lg:pb-8">
          <h1 className="text-[clamp(2.6rem,7.4vw,7.5rem)] font-medium leading-[0.9] tracking-[-0.045em]">
            Eight plates. No&nbsp;more.
          </h1>
          <p className="max-w-xs leading-snug lg:text-lg">
            We cut eight garments, number them, and stop when the cloth runs out.
          </p>
        </div>
        <ol className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {plates.map((plate) => (
            <li key={plate.id} style={toneStyle(plate.tone)} className="strip relative min-h-0 min-w-0 flex-1 overflow-hidden">
              <Link href={`/product/${plate.slug}`} className="block h-full -outline-offset-4">
                <div className="absolute inset-y-0 right-0 w-1/2 max-lg:mask-l-from-60% lg:left-1/2 lg:w-[max(34vw,56svh)] lg:-translate-x-1/2">
                  <Image
                    src={plate.images[0]}
                    alt=""
                    fill
                    loading="eager"
                    sizes="(min-width: 1024px) 40vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <span className="relative flex h-full items-center gap-4 px-4 lg:block lg:p-4">
                  <span className="w-7 font-plate text-4xl leading-none lg:text-6xl">{plate.number}</span>
                  <span className="strip-label font-medium lg:absolute lg:bottom-4 lg:left-4 lg:whitespace-nowrap">
                    {plate.name}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Each plate stays in place while the next one slides over it, like turning pages. */}
      <section aria-label="The plates">
        {plates.map((plate) => (
          <article
            key={plate.id}
            style={toneStyle(plate.tone)}
            className="grid overflow-hidden lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)] lg:grid-cols-2"
          >
            <div className="relative aspect-4/5 lg:aspect-auto">
              <Image src={plate.images[0]} alt={plate.name} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col justify-between gap-6 px-4 pb-10 pt-2 lg:px-10 lg:pb-10 lg:pt-6">
              <p className="font-plate text-[9rem] leading-[0.8] lg:text-[min(36vw,66svh)]">{plate.number}</p>
              <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="max-w-md">
                  <h2 className="text-4xl font-medium leading-none tracking-[-0.03em] lg:text-5xl">{plate.name}</h2>
                  <p className="mt-4 text-lg leading-snug">{plate.description}</p>
                </div>
                <Link
                  href={`/product/${plate.slug}`}
                  className="flex h-12 shrink-0 items-center justify-between gap-8 border border-current px-5 font-medium underline-offset-4 hover:underline"
                >
                  <span>See plate {plate.number}</span>
                  <span className="tabular-nums">{plate.stock > 0 ? money(plate.priceCents) : "Retired"}</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="relative z-10 bg-paper pt-16 lg:pt-28">
        <h2 className="px-4 text-4xl font-medium tracking-[-0.03em] lg:px-8 lg:text-6xl">Three rooms to wear them in</h2>
        <ul className="mt-8 grid md:grid-cols-3 lg:mt-12">
          {rooms.map((room) => (
            <li key={room.id}>
              <Link href={`/collections/${room.slug}`} className="group block -outline-offset-4">
                <div className="relative aspect-4/5 overflow-hidden">
                  <Image
                    src={room.coverImage}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-4 pb-12 pt-5 lg:px-8">
                  <h3 className="text-2xl font-medium">{room.name}</h3>
                  <p className="mt-1">{room.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
