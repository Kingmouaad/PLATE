import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PlateGrid } from "@/components/plate-grid";
import { getRoom, listPlates } from "@/server/catalog";

type Props = PageProps<"/collections/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom((await params).slug);
  return room ? { title: room.name, description: room.description } : {};
}

export default async function RoomPage({ params }: Props) {
  const { slug } = await params;
  const [room, plates] = await Promise.all([getRoom(slug), listPlates({ room: slug })]);
  if (!room) notFound();

  return (
    <>
      <section className="grid lg:h-[calc(100svh-4rem)] lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-8 px-4 pb-10 pt-6 lg:px-8 lg:pb-10 lg:pt-12">
          <h1 className="text-6xl font-medium leading-none tracking-[-0.045em] lg:text-[9vw]">{room.name}</h1>
          <p className="max-w-md text-xl leading-snug">{room.description}</p>
        </div>
        <div className="relative aspect-4/5 lg:aspect-auto">
          <Image src={room.coverImage} alt="" fill preload sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-top" />
        </div>
      </section>
      <PlateGrid plates={plates} className={plates.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"} />
    </>
  );
}
