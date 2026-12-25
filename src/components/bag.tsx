"use client";

import Image from "next/image";
import Link from "next/link";
import { removeFromBag, setQuantity, totalOf, useBag } from "@/lib/bag";
import { money } from "@/lib/format";
import { MAX_QUANTITY } from "@/lib/limits";

export function Bag() {
  const bag = useBag();
  if (!bag) return <div className="min-h-96" />;
  if (bag.length === 0) {
    return (
      <p className="mt-8 min-h-96 text-xl">
        Nothing here yet.{" "}
        <Link href="/shop" className="underline underline-offset-4">
          See the eight plates
        </Link>
      </p>
    );
  }

  return (
    <>
      <ul className="mt-10 border-t border-ink">
        {bag.map((line) => (
          <li key={line.productId + line.size} className="flex gap-4 border-b border-ink py-4 sm:gap-6">
            <Link href={`/product/${line.slug}`} className="relative aspect-3/4 w-24 shrink-0 sm:w-32">
              <Image src={line.image} alt={line.name} fill sizes="128px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <div className="flex flex-wrap justify-between gap-x-4">
                <h2 className="text-xl font-medium">{line.name}</h2>
                <p className="text-xl tabular-nums">{money(line.priceCents * line.quantity)}</p>
                {line.size !== "ONE" && <p className="w-full">Size {line.size}</p>}
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  Quantity
                  <select
                    value={line.quantity}
                    onChange={(e) => setQuantity(line, Number(e.target.value))}
                    className="h-11 border border-ink bg-paper px-2"
                  >
                    {Array.from({ length: MAX_QUANTITY }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </select>
                </label>
                <button type="button" onClick={() => removeFromBag(line)} aria-label={`Remove ${line.name}`} className="h-11 underline underline-offset-4">
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-3xl font-medium tabular-nums">Total {money(totalOf(bag))}</p>
        <Link href="/checkout" className="flex h-14 items-center justify-center bg-ink px-12 text-lg font-medium text-paper">
          Check out
        </Link>
      </div>
    </>
  );
}
