"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { flushSync } from "react-dom";
import { placeOrder } from "@/actions/checkout";
import { totalOf, useBag } from "@/lib/bag";
import { money, toneStyle } from "@/lib/format";
import type { BagLine } from "@/lib/types";

export function CheckoutForm() {
  const bag = useBag();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError("");
    const lines = bag?.map(({ productId, size, quantity }) => ({ productId, size, quantity }));
    const result = await placeOrder({ ...details, lines }).catch(() => null);
    if (result?.ok) {
      router.push(`/order/${result.orderId}`);
      return; // the order page empties the bag, so this page never flashes empty
    }
    // Draw the messages now, then go to the first field that needs a change.
    flushSync(() => {
      setPending(false);
      setFields(result?.fields ?? {});
      setError(result?.error ?? "No connection. Your details are still here, so please try again.");
    });
    form.current?.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
  }

  if (!bag) return <div className="min-h-[70svh]" />;
  if (bag.length === 0) {
    return (
      <div className="min-h-[60svh] px-4 pt-6 lg:px-8 lg:pt-12">
        <h1 className="text-5xl font-medium leading-none tracking-[-0.04em] lg:text-7xl">Nothing to check out</h1>
        <p className="mt-6 text-xl">
          Your bag is empty.{" "}
          <Link href="/shop" className="underline underline-offset-4">
            See the eight plates
          </Link>
        </p>
      </div>
    );
  }

  const field = (name: string) => ({
    name,
    error: fields[name],
    onInput: () => fields[name] && setFields((all) => ({ ...all, [name]: "" })),
  });

  return (
    <div className="grid lg:grid-cols-[1.1fr_1fr]">
      <div className="px-4 pb-16 pt-6 lg:px-8 lg:pb-24 lg:pt-12">
        <h1 className="text-5xl font-medium leading-none tracking-[-0.04em] lg:text-7xl">Check out</h1>

        <details className="mt-6 border border-ink lg:hidden">
          <summary className="flex h-14 cursor-pointer items-center justify-between px-4 font-medium">
            Show your garments <span className="tabular-nums">{money(totalOf(bag))}</span>
          </summary>
          <Garments bag={bag} />
        </details>

        <form ref={form} onSubmit={submit} noValidate className="mt-10 max-w-2xl lg:mt-14">
          <fieldset disabled={pending} className="space-y-12">
            <Group title="Who is it for?">
              <Field {...field("name")} label="Full name" autoComplete="name" wide />
              <Field {...field("email")} label="Email" type="email" autoComplete="email" wide />
            </Group>
            <Group title="Where does it go?">
              <Field {...field("address")} label="Street and number" autoComplete="street-address" wide />
              <Field {...field("city")} label="City" autoComplete="address-level2" />
              <Field {...field("postalCode")} label="Postal code (optional)" autoComplete="postal-code" />
              <Field {...field("country")} label="Country" autoComplete="country-name" wide />
            </Group>
          </fieldset>

          <p className="mt-12 border-t border-ink pt-4">
            This is a demo shop, so there is no card to fill in. You will not pay and nothing will be sent. Invented details are fine.
          </p>
          <p role="alert" className="mt-4 font-medium text-red-700 empty:hidden">
            {error}
          </p>
          <button
            aria-disabled={pending}
            className="mt-6 flex h-16 w-full items-center justify-between bg-ink px-6 text-lg font-medium text-paper active:translate-y-px aria-disabled:opacity-60"
          >
            <span>{pending ? "Placing your order" : "Place order"}</span>
            <span className="tabular-nums">{money(totalOf(bag))}</span>
          </button>
          <Link href="/cart" className="mt-4 inline-block py-2 underline underline-offset-4">
            Change my bag
          </Link>
        </form>
      </div>

      <aside aria-label="Your garments" className="hidden lg:block">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col">
          <Garments bag={bag} fill />
        </div>
      </aside>
    </div>
  );
}

/** One band for each garment, in the colour of its cloth. */
function Garments({ bag, fill = false }: { bag: BagLine[]; fill?: boolean }) {
  return (
    <ul className={fill ? "flex min-h-0 flex-1 flex-col overflow-y-auto" : ""}>
      {bag.map((line) => (
        <li key={line.productId + line.size} style={toneStyle(line.tone)} className="relative flex min-h-32 flex-1 overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-1/2 mask-l-from-70%">
            <Image src={line.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
          </div>
          <div className="relative flex w-3/5 flex-col justify-between gap-2 p-4 lg:p-6">
            <span className="font-plate text-5xl leading-none lg:text-7xl">{line.number}</span>
            <p>
              <span className="text-lg font-medium">{line.name}</span>
              <br />
              {line.size !== "ONE" && `Size ${line.size}, `}
              {line.quantity} × {money(line.priceCents)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title}>
      <h2 className="text-2xl font-medium tracking-[-0.02em]">{title}</h2>
      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">{children}</div>
    </div>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { name: string; label: string; error?: string; wide?: boolean };

function Field({ label, error, wide, ...input }: FieldProps) {
  return (
    <div className={wide ? "col-span-2" : "col-span-2 sm:col-span-1"}>
      <label htmlFor={input.name} className="block font-medium">
        {label}
      </label>
      <input
        id={input.name}
        maxLength={120}
        aria-invalid={Boolean(error)}
        aria-describedby={error && `${input.name}-error`}
        className="mt-1.5 h-13 w-full border border-ink px-3 text-lg aria-invalid:border-red-700 aria-invalid:outline-1 aria-invalid:outline-red-700"
        {...input}
      />
      {error && (
        <p id={`${input.name}-error`} className="mt-1.5 text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
