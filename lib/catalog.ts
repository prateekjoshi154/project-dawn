export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  pricePaise: number;
  image: string;
  color: string;
  badge: string;
  sizes: string[];
};

export const products: Product[] = [
  {
    id: "dawn-signal-line",
    slug: "signal-line-oversized-tee",
    name: "Signal Line Tee",
    subtitle: "240 GSM · Oversized · Unisex",
    pricePaise: 169900,
    image: "/images/product-signal-line.png",
    color: "Washed charcoal / Voltage",
    badge: "Drop 001",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  {
    id: "dawn-form-study",
    slug: "form-study-oversized-tee",
    name: "Form Study Tee",
    subtitle: "240 GSM · Oversized · Unisex",
    pricePaise: 159900,
    image: "/images/product-form-study.png",
    color: "Warm ivory / Ink",
    badge: "New",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  {
    id: "dawn-orbit-blue",
    slug: "orbit-blue-oversized-tee",
    name: "Orbit Blue Tee",
    subtitle: "240 GSM · Oversized · Unisex",
    pricePaise: 169900,
    image: "/images/product-orbit-blue.png",
    color: "Deep cobalt / Ember",
    badge: "Limited",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  {
    id: "dawn-grid-hoodie",
    slug: "grid-heavyweight-hoodie",
    name: "Grid Hoodie",
    subtitle: "420 GSM · Relaxed · Unisex",
    pricePaise: 329900,
    image: "/images/product-grid-hoodie.png",
    color: "Washed umber / Bone",
    badge: "Studio Piece",
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
];

export function formatInr(pricePaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(pricePaise / 100);
}
