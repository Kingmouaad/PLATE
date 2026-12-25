"use client";

import Link from "next/link";
import { useBag } from "@/lib/bag";

export function BagLink() {
  const count = useBag()?.reduce((n, line) => n + line.quantity, 0) ?? 0;
  return (
    <Link
      href="/cart"
      className="ml-auto flex h-10 items-center gap-2 bg-ink px-4 text-paper tabular-nums md:ml-0"
      aria-label={`Bag, ${count} ${count === 1 ? "garment" : "garments"}`}
    >
      Bag <span aria-hidden>{count}</span>
    </Link>
  );
}
