export type Product = {
  id: string;
  slug: string;
  category: "t-shirts" | "hoodies";
  name: string;
  subtitle: string;
  pricePaise: number;
  image: string;
  color: string;
  badge: string;
  sizes: string[];
  description: string;
  material: string;
  fit: string;
  care: string;
  details: string[];
};

export const products: Product[] = [
  {
    id: "dawn-signal-line",
    slug: "signal-line-oversized-tee",
    category: "t-shirts",
    name: "Signal Line Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 169900,
    image: "/images/product-signal-line.png",
    color: "Washed charcoal / Voltage",
    badge: "Drop 001",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description: "A heavyweight everyday tee with a sharp signal graphic designed to hold its own without becoming costume.",
    material: "240 GSM compact cotton jersey",
    fit: "Relaxed shoulder, roomy chest and a clean oversized length",
    care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
    details: ["Pre-shrunk cotton", "Ribbed crew neck", "Original front-and-back artwork", "Made for repeat wear"],
  },
  {
    id: "dawn-form-study",
    slug: "form-study-oversized-tee",
    category: "t-shirts",
    name: "Form Study Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 159900,
    image: "/images/product-form-study.png",
    color: "Warm ivory / Ink",
    badge: "New",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description: "An ivory base treated like a page: minimal from a distance, precise and graphic when seen up close.",
    material: "240 GSM compact cotton jersey",
    fit: "Relaxed shoulder, roomy chest and a clean oversized length",
    care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
    details: ["Pre-shrunk cotton", "Soft enzyme finish", "High-density ink artwork", "Unisex block"],
  },
  {
    id: "dawn-orbit-blue",
    slug: "orbit-blue-oversized-tee",
    category: "t-shirts",
    name: "Orbit Blue Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 169900,
    image: "/images/product-orbit-blue.png",
    color: "Deep cobalt / Ember",
    badge: "Limited",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description: "Saturated cobalt meets a restrained orbit mark: the loudest colour in the capsule with the quietest construction.",
    material: "240 GSM compact cotton jersey",
    fit: "Relaxed shoulder, roomy chest and a clean oversized length",
    care: "Cold wash separately inside out. Dry in shade. Expect natural colour evolution.",
    details: ["Garment-washed colour", "Reinforced neckline", "Original orbit artwork", "Small-batch concept"],
  },
  {
    id: "dawn-grid-hoodie",
    slug: "grid-heavyweight-hoodie",
    category: "hoodies",
    name: "Grid Hoodie",
    subtitle: "420 GSM / Relaxed / Unisex",
    pricePaise: 329900,
    image: "/images/product-grid-hoodie.png",
    color: "Washed umber / Bone",
    badge: "Studio Piece",
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: "A dense, structured layer with a washed surface and measured grid artwork built for late-night movement.",
    material: "420 GSM brushed cotton fleece",
    fit: "Relaxed body, dropped shoulder and substantial ribbed finishes",
    care: "Cold wash inside out on a gentle cycle. Dry flat in shade.",
    details: ["Double-layer hood", "Brushed interior", "Heavy rib cuffs and hem", "Original grid artwork"],
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function formatInr(pricePaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(pricePaise / 100);
}
