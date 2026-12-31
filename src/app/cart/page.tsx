import { Bag } from "@/components/bag";

export const metadata = { title: "Bag", robots: { index: false } };

export default function BagPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-6 lg:pt-12">
      <h1 className="text-5xl font-medium leading-none tracking-[-0.04em] lg:text-7xl">Your bag</h1>
      <Bag />
    </div>
  );
}
