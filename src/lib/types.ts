export type Plate = {
  id: string;
  slug: string;
  number: number;
  name: string;
  subtitle: string;
  description: string;
  priceCents: number;
  /** The colour of the cloth. The photos are shot on paper of the same colour. */
  tone: string;
  images: string[];
  materials: string;
  sizes: string[];
  stock: number;
  room: { slug: string; name: string };
};

export type BagLine = {
  productId: string;
  slug: string;
  number: number;
  name: string;
  tone: string;
  priceCents: number;
  size: string;
  quantity: number;
  image: string;
};
