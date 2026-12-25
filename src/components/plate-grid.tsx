import Image from "next/image";
import Link from "next/link";
import { money, toneStyle } from "@/lib/format";
import type { Plate } from "@/lib/types";

/** Tiles without gaps, like a cloth merchant's colour card. */
export function PlateGrid({ plates, className }: { plates: Plate[]; className: string }) {
  return (
    <ul className={`grid ${className}`}>
      {plates.map((plate, i) => (
        <li key={plate.id} style={toneStyle(plate.tone)}>
          <Link href={`/product/${plate.slug}`} className="group flex h-full flex-col -outline-offset-4">
            <div className="relative aspect-3/4 overflow-hidden">
              <Image
                src={plate.images[0]}
                alt=""
                fill
                loading={i < 4 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover"
              />
              <Image
                src={plate.images[1]}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <span className="absolute left-3 top-2 font-plate text-5xl lg:left-5 lg:top-4 lg:text-7xl">{plate.number}</span>
            </div>
            <div className="flex flex-1 flex-col gap-x-4 p-3 pb-5 lg:flex-row lg:justify-between lg:p-5">
              <h2 className="font-medium">{plate.name}</h2>
              <p className="tabular-nums">{plate.stock > 0 ? money(plate.priceCents) : "Retired"}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
