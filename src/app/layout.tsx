import type { Metadata } from "next";
import { Instrument_Sans, Stardos_Stencil } from "next/font/google";
import Link from "next/link";
import { BagLink } from "@/components/bag-link";
import { Mark } from "@/components/logo";
import "./globals.css";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const stencil = Stardos_Stencil({ variable: "--font-stencil", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL("https://plate.benmaltimouaad.com"),
  alternates: { canonical: "./" }, // the page itself, without what follows the "?"
  openGraph: { siteName: "PLATE", type: "website" },
  title: { default: "PLATE, eight garments and no more", template: "%s | PLATE" },
  description: "A menswear house that cuts eight garments, numbers them, and stops when the cloth runs out.",
};

const LINKS = [
  { href: "/shop", label: "All plates" },
  { href: "/collections/nocturne", label: "Evening" },
  { href: "/collections/terra", label: "Field" },
  { href: "/collections/atelier", label: "Desk" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrument.variable} ${stencil.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans">
        <a href="#main" className="sr-only z-50 bg-ink p-3 text-paper focus:not-sr-only focus:fixed">
          Skip to content
        </a>
        <header className="sticky top-0 z-40 bg-paper">
          <div className="flex h-16 items-center gap-6 px-4 lg:px-8">
            <Link href="/" className="flex items-center gap-2.5 font-plate text-3xl leading-none">
              <Mark className="h-8" />
              PLATE
            </Link>
            <nav aria-label="Main" className="ml-auto hidden gap-7 md:flex">
              <NavLinks />
            </nav>
            <BagLink />
          </div>
          <nav aria-label="Main, small screens" className="flex justify-between px-4 md:hidden">
            <NavLinks />
          </nav>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="relative z-10 grid gap-8 bg-ink px-4 py-12 text-paper md:grid-cols-[2fr_1fr_1fr] lg:px-8 lg:py-16">
          <p className="max-w-md text-xl leading-snug">
            Eight garments, cut once. When the cloth is finished, the number is retired.
          </p>
          <ul className="space-y-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-1.5 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-paper/70">
            PLATE is a demo shop. Nothing is sold or sent, and the photos are made with AI.
          </p>
        </footer>
      </body>
    </html>
  );
}

const NavLinks = () =>
  LINKS.map((link) => (
    <Link key={link.href} href={link.href} className="py-3 underline-offset-4 hover:underline">
      {link.label}
    </Link>
  ));
