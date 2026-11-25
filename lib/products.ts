// Data layer. Everything in the UI reads products through these functions.
// When we connect Shopify, only this file changes (swap to Storefront API calls).
export type Product = {
  handle: string;
  name: string;
  tagline: string;
  description: string;
  price: number; // PLACEHOLDER price in INR, replaced by Shopify
  weight: string;
  image: string;
  bg: string; // flavour colour
  bgDeep: string;
  ink: string; // text colour on flavour bg
  meter: number; // 1-5 mischief level
  tryOn: string[];
  powder: string[]; // powder grain colours for the particle engine
  ambient: "embers" | "chilli" | "cheese";
  food: string; // the everyday food we pour it on
};

const products: Product[] = [
  {
    handle: "tandoori",
    name: "Tandoori",
    tagline: "Smoky tikka heat. Zero shakers.",
    description: "Charred tandoor spice meets 8g of pea protein per 10g serving. Sprinkle on paneer, eggs, rotis, or anything that deserves a smoky upgrade.",
    price: 399, weight: "200g", image: "/img/pack-tandoori.jpg",
    bg: "#9B1B1B", bgDeep: "#2A0B08", ink: "#FFF8EC", meter: 3,
    tryOn: ["Paneer tikka", "Egg bhurji", "Roti rolls", "Curd dip"],
    powder: ["#B5401F", "#C9542A", "#8C2E17", "#D97A3F", "#6E2412"], ambient: "embers", food: "dal",
  },
  {
    handle: "peri-peri",
    name: "Peri Peri",
    tagline: "The loudest prank in the pouch.",
    description: "Fiery peri peri with 8g of plant protein per 10g serving. Built for fries, instant noodles, popcorn and anything that needs a kick.",
    price: 399, weight: "200g", image: "/img/pack-peri-peri.jpg",
    bg: "#C2410C", bgDeep: "#7C2D12", ink: "#FFF8EC", meter: 5,
    tryOn: ["Instant noodles", "Fries", "Popcorn", "Sandwiches"],
    powder: ["#D0441B", "#B33019", "#E3712E", "#9E2A12", "#C21E1E", "#6B8A2E"], ambient: "chilli", food: "Maggi",
  },
  {
    handle: "cheese",
    name: "Cheese",
    tagline: "Cheesy. Sneaky. Strong.",
    description: "Creamy cheese flavour with 8g of pea protein per 10g serving. Dust it on pasta, maggi, makhana, or eggs and let the table take the credit.",
    price: 399, weight: "200g", image: "/img/pack-cheese.jpg",
    bg: "#F7D774", bgDeep: "#E07A1F", ink: "#101A3D", meter: 2,
    tryOn: ["Pasta", "Maggi", "Makhana", "Scrambled eggs"],
    powder: ["#F6C945", "#F2B33A", "#FBE28E", "#E9A33B", "#FFF0B8"], ambient: "cheese", food: "eggs",
  },
];

export async function getProducts(): Promise<Product[]> { return products; }
export async function getProduct(handle: string): Promise<Product | undefined> {
  return products.find((p) => p.handle === handle);
}
export const formatPrice = (n: number) => `₹${n}`;
