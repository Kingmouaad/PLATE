import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBag } from "@/components/add-to-bag";
import { money, toneStyle } from "@/lib/format";
import { getPlate, listPlates } from "@/server/catalog";

type Props = PageProps<"/product/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plate = await getPlate((await params).slug);
  return plate ? { title: `${plate.number}. ${plate.name}`, description: plate.description } : {};
}

export default async function PlatePage({ params }: Props) {
  const { slug } = await params;
  const [plate, all] = await Promise.all([getPlate(slug), listPlates()]);
  if (!plate) notFound();
  const next = all[plate.number % all.length]; // plate numbers start at 1, so this is the one after
  const views = [plate.name, `${plate.name}, worn`, `${plate.name}, close up`];

  return (
    <>
      <article style={toneStyle(plate.tone)} className="lg:grid lg:grid-cols-[1.15fr_1fr]">
        <ul className="flex snap-x snap-mandatory overflow-x-auto lg:block" tabIndex={0} aria-label="Photos">
          {plate.images.map((src, i) => (
            <li key={src} className="relative aspect-3/4 w-[88%] shrink-0 snap-start lg:w-full">
              <Image src={src} alt={views[i]} fill preload={i === 0} sizes="(min-width: 1024px) 54vw, 88vw" className="object-cover" />
            </li>
          ))}
        </ul>
        <div className="flex flex-col justify-between gap-8 px-4 pb-12 pt-6 lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)] lg:min-h-[40rem] lg:px-10 lg:py-8">
          <p className="hidden font-plate text-[min(24vw,42svh)] leading-[0.8] lg:block">{plate.number}</p>
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-4xl font-medium leading-none tracking-[-0.03em] lg:text-5xl">{plate.name}</h1>
              <p className="font-plate text-5xl leading-none lg:hidden">{plate.number}</p>
            </div>
            <p className="mt-3 text-lg tabular-nums">{money(plate.priceCents)}</p>
            <p className="mt-5 max-w-lg text-lg leading-snug">{plate.description}</p>
            <p className="mt-2 max-w-lg">{plate.materials}.</p>
            <AddToBag plate={plate} />
          </div>
        </div>
      </article>
      <Link href={`/product/${next.slug}`} style={toneStyle(next.tone)} className="group grid grid-cols-[1fr_auto] items-end -outline-offset-4">
        <span className="p-4 text-3xl font-medium leading-none tracking-[-0.03em] group-hover:underline lg:p-10 lg:text-6xl">
          Next, plate {next.number}
          <span className="mt-2 block text-lg tracking-normal lg:text-2xl">{next.name}</span>
        </span>
        <span className="relative aspect-square w-36 lg:w-80">
          <Image src={next.images[0]} alt="" fill sizes="(min-width: 1024px) 320px, 144px" className="object-cover" />
        </span>
      </Link>
    </>
  );
}
