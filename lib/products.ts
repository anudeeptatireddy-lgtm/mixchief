// Data layer. Everything in the UI reads products through these functions.
// When we connect Shopify, only this file changes (swap to Storefront API calls).
export type Photo = { src: string; pos: string; alt: string };
export type Product = {
  handle: string;
  name: string;
  tagline: string;
  description: string;
  price: number; // PLACEHOLDER price in INR, replaced by Shopify
  weight: string;
  grams: number; // net weight of one pouch; protein per pouch = grams * 0.8 (8g per 10g serving)
  photo: Photo; // main card / cart photo
  gallery: Photo[];
  color: string; // flavour colour
  ink: string; // text colour on the flavour colour
  heat: number; // 1-5
  spice: string[]; // shades of the flavour colour, for the add-to-cart spice trail
  tryOn: string[];
};

const trio: Photo = { src: "/photos/trio-kitchen.webp", pos: "50% 50%", alt: "Three MixChief pouches on a kitchen counter" };
const set: Photo = { src: "/photos/hero-red-set.webp", pos: "50% 55%", alt: "MixChief pouches styled with paneer tikka, Maggi, dal and chillies" };

const products: Product[] = [
  {
    handle: "tandoori", name: "Tandoori", tagline: "Smoky tikka heat. Zero shakers.",
    description: "Charred tandoor spice with 8g of pea protein per 10g serving. Sprinkle it on paneer, eggs, rotis or anything that deserves a smoky upgrade.",
    price: 399, weight: "50g", grams: 50,
    photo: { src: "/photos/tandoori-red.webp", pos: "50% 58%", alt: "MixChief Tandoori pouch with a pile of tandoori powder" },
    gallery: [
      { src: "/photos/tandoori-red.webp", pos: "50% 58%", alt: "MixChief Tandoori pouch with a pile of tandoori powder" },
      { src: "/photos/tandoori-kitchen.webp", pos: "50% 50%", alt: "MixChief Tandoori pouch on a kitchen counter" },
      set, trio,
    ],
    color: "#A3231A", ink: "#F6EDE0", heat: 3, spice: ["#A3231A", "#C23A22", "#7E1A12", "#D4562E", "#5C130D"], tryOn: ["Paneer tikka", "Egg bhurji", "Roti rolls", "Curd dip"],
  },
  {
    handle: "peri-peri", name: "Peri Peri", tagline: "The loudest prank in the pouch.",
    description: "Fiery peri peri with 8g of plant protein per 10g serving. Built for fries, instant noodles, popcorn and anything that needs a kick.",
    price: 399, weight: "50g", grams: 50,
    photo: { src: "/photos/peri-peri-orange.webp", pos: "50% 58%", alt: "MixChief Peri Peri pouch with a pile of peri peri powder" },
    gallery: [{ src: "/photos/peri-peri-orange.webp", pos: "50% 58%", alt: "MixChief Peri Peri pouch with a pile of peri peri powder" }, { src: "/photos/trio-kitchen.webp", pos: "51% 50%", alt: "MixChief Peri Peri pouch on a kitchen counter" }, set],
    color: "#D4501A", ink: "#F6EDE0", heat: 5, spice: ["#D4501A", "#E8702A", "#B53C12", "#F08A3C", "#8E2F0F"], tryOn: ["Instant noodles", "Fries", "Popcorn", "Sandwiches"],
  },
  {
    handle: "cheese", name: "Cheese", tagline: "Cheesy. Sneaky. Strong.",
    description: "Creamy cheese flavour with 8g of pea protein per 10g serving. Dust it on pasta, Maggi, makhana or eggs and let the table take the credit.",
    price: 399, weight: "50g", grams: 50,
    photo: { src: "/photos/cheese-yellow.webp", pos: "50% 58%", alt: "MixChief Cheese pouch with a pile of cheese powder" },
    gallery: [{ src: "/photos/cheese-yellow.webp", pos: "50% 58%", alt: "MixChief Cheese pouch with a pile of cheese powder" }, { src: "/photos/trio-kitchen.webp", pos: "100% 50%", alt: "MixChief Cheese pouch on a kitchen counter" }, set],
    color: "#F2B63A", ink: "#1B0F0B", heat: 2, spice: ["#F2B63A", "#F8CE63", "#E0A024", "#FFE08A", "#CC8E1C"], tryOn: ["Pasta", "Maggi", "Makhana", "Scrambled eggs"],
  },
];

export async function getProducts(): Promise<Product[]> { return products; }
export async function getProduct(handle: string): Promise<Product | undefined> { return products.find((p) => p.handle === handle); }
/** Grams of protein in one pouch (8g per 10g serving). */
export const proteinPerPouch = (p: Pick<Product, "grams">) => Math.round(p.grams * 0.8);
export const formatPrice = (n: number) => `₹${n}`;
export const photos = { trio, set };
