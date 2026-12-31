import Link from "next/link";
import { PlateGrid } from "@/components/plate-grid";
import { listPlates } from "@/server/catalog";

export const metadata = { title: "All plates", description: "All eight garments, in order: menswear for the evening, the field and the desk." };

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 60) : "";
  const plates = await listPlates({ q: search });

  return (
    <>
      <div className="flex flex-col gap-6 px-4 pb-8 pt-6 md:flex-row md:items-end md:justify-between lg:px-8 lg:pt-12">
        <h1 className="text-5xl font-medium leading-none tracking-[-0.04em] lg:text-7xl">All plates</h1>
        <form className="flex w-full max-w-sm" role="search">
          <input
            key={search}
            type="search"
            name="q"
            defaultValue={search}
            maxLength={60}
            aria-label="Search the plates"
            placeholder="Coat, navy, leather"
            className="h-12 min-w-0 flex-1 border border-ink px-4 placeholder:text-ink/60"
          />
          <button className="h-12 bg-ink px-5 font-medium text-paper">Search</button>
        </form>
      </div>
      {plates.length > 0 ? (
        <PlateGrid plates={plates} className="grid-cols-2 lg:grid-cols-4" />
      ) : (
        <p className="px-4 pb-24 text-xl lg:px-8">
          Nothing matches “{search}”.{" "}
          <Link href="/shop" className="underline underline-offset-4">
            See all eight
          </Link>
        </p>
      )}
    </>
  );
}
