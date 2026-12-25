"use client";

import { useEffect } from "react";
import { emptyBag } from "@/lib/bag";

/** The order is placed, so the bag starts again. Only once per order: this page can be opened again later. */
export function EmptyBag({ orderId }: { orderId: string }) {
  useEffect(() => {
    if (localStorage.getItem("plate-last-order") === orderId) return;
    localStorage.setItem("plate-last-order", orderId);
    emptyBag();
  }, [orderId]);
  return null;
}
