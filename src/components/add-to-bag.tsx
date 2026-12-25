"use client";

import Link from "next/link";
import { useState } from "react";
import { addToBag } from "@/lib/bag";
import type { Plate } from "@/lib/types";

export function AddToBag({ plate }: { plate: Plate }) {
  const oneSize = plate.sizes.length === 1;
  const [size, setSize] = useState(oneSize ? plate.sizes[0] : "");
  const [status, setStatus] = useState<"" | "missing" | "added">("");

  if (plate.stock < 1) return <p className="mt-8 text-lg font-medium">The cloth is finished. Plate {plate.number} is retired.</p>;

  function add() {
    if (!size) return setStatus("missing");
    addToBag({
      productId: plate.id,
      slug: plate.slug,
      number: plate.number,
      name: plate.name,
      tone: plate.tone,
      priceCents: plate.priceCents,
      size,
      image: plate.images[0],
    });
    setStatus("added");
  }

  return (
    <div className="mt-8">
      {!oneSize && (
        <fieldset>
          <legend className="font-medium">Size</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {plate.sizes.map((s) => (
              <label
                key={s}
                className="flex h-11 min-w-12 cursor-pointer items-center justify-center border border-current px-3 tabular-nums has-checked:outline-2 has-checked:outline-offset-2 has-checked:font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-4"
              >
                <input
                  type="radio"
                  name="size"
                  value={s}
                  checked={size === s}
                  onChange={() => {
                    setSize(s);
                    setStatus("");
                  }}
                  className="sr-only"
                />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button type="button" onClick={add} className="mt-6 h-14 w-full max-w-lg bg-paper text-lg font-medium text-ink outline-1 -outline-offset-1 outline-ink active:translate-y-px">
        Add to bag
      </button>
      <p role="status" className="mt-3 min-h-6">
        {status === "missing" && "Choose a size first."}
        {status === "added" && (
          <>
            In your bag{oneSize ? "" : `, size ${size}`}.{" "}
            <Link href="/cart" className="font-medium underline underline-offset-4">
              Open bag
            </Link>
          </>
        )}
        {status === "" && `${plate.stock} left in this cloth.`}
      </p>
    </div>
  );
}
