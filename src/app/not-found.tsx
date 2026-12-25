import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="px-4 pb-32 pt-6 lg:px-8 lg:pt-12">
      <p className="font-plate text-[min(60vw,55svh)] leading-[0.8]">9</p>
      <h1 className="mt-10 text-5xl font-medium leading-none tracking-[-0.04em] lg:text-7xl">There is no plate nine</h1>
      <p className="mt-5 text-lg">
        This page does not exist.{" "}
        <Link href="/shop" className="underline underline-offset-4">
          See the eight that do
        </Link>
      </p>
    </div>
  );
}
