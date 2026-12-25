"use client";

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY } from "@/lib/limits";
import type { BagLine } from "@/lib/types";

// The bag lives in localStorage. This file is the only one that reads or writes it, and
// useSyncExternalStore re-renders every component that shows the bag, in every open tab.
const KEY = "plate-bag";


const EMPTY: BagLine[] = [];
const listeners = new Set<() => void>();
let saved: string | null = null;
let lines = EMPTY;

const isLine = (x: Partial<BagLine> | null) =>
  typeof x?.productId === "string" &&
  typeof x.slug === "string" &&
  typeof x.name === "string" &&
  typeof x.size === "string" &&
  typeof x.tone === "string" &&
  Number.isInteger(x.number) &&
  typeof x.image === "string" &&
  Number.isFinite(x.priceCents) &&
  Number.isInteger(x.quantity);

function read() {
  const now = localStorage.getItem(KEY);
  if (now === saved) return lines; // the same array, or React would render forever
  saved = now;
  try {
    const value: unknown = JSON.parse(now ?? "[]");
    lines = Array.isArray(value) ? value.filter(isLine) : EMPTY;
  } catch {
    lines = EMPTY;
  }
  return lines;
}

function write(next: BagLine[]) {
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const same = (a: BagLine, b: Pick<BagLine, "productId" | "size">) => a.productId === b.productId && a.size === b.size;

export function addToBag(line: Omit<BagLine, "quantity">) {
  const bag = read();
  const found = bag.find((l) => same(l, line));
  if (found) setQuantity(found, found.quantity + 1);
  else write([...bag, { ...line, quantity: 1 }]);
}

export function setQuantity(line: BagLine, quantity: number) {
  write(read().map((l) => (same(l, line) ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l)));
}

export const removeFromBag = (line: BagLine) => write(read().filter((l) => !same(l, line)));
export const emptyBag = () => write(EMPTY);

/** null on the server and during the first render, when the bag is not known yet. */
export function useBag() {
  return useSyncExternalStore<BagLine[] | null>(subscribe, read, () => null);
}

export const totalOf = (bag: BagLine[]) => bag.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);
