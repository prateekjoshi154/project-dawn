export type ProductGalleryItem = {
  label: string;
  src: string;
  alt: string;
  mode: "model" | "full" | "art" | "detail" | "guide";
};

export type ShopifyProductVariantReference = {
  id: string;
  size: string | null;
  color: string | null;
  availableForSale: boolean;
  quantityAvailable: number | null;
  pricePaise: number;
};

export type ShopifyProductReference = {
  productId: string;
  handle: string;
  availableForSale: boolean;
  variants: ShopifyProductVariantReference[];
};

export type Product = {
  id: string;
  slug: string;
  category: "t-shirts" | "hoodies";
  name: string;
  subtitle: string;
  pricePaise: number;
  image: string;
  cardImageMode?: "model";
  gallery: ProductGalleryItem[];
  color: string;
  badge: string;
  sizes: string[];
  description: string;
  material: string;
  fit: string;
  care: string;
  details: string[];
  seoTitle?: string;
  seoDescription?: string;
  shopify?: ShopifyProductReference;
};

const teeSizes = ["XS", "S", "M", "L", "XL", "XXL"];
const teeGuide: ProductGalleryItem = {
  label: "230 GSM / Size",
  src: "/images/product-guides/tee-230-gsm-size-guide.webp",
  alt: "DAWN 230 GSM compact cotton quality and prototype size chart for men and women",
  mode: "guide",
};

export const products: Product[] = [
  {
    id: "dawn-cycle-at-dawn",
    slug: "cycle-at-dawn-oversized-tee",
    category: "t-shirts",
    name: "Cycle at Dawn Tee",
    subtitle: "230 GSM / Oversized / Unisex",
    pricePaise: 169900,
    image: "/images/products/cycle-at-dawn/model-back.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/cycle-at-dawn/model-front.webp", alt: "Model wearing the front of the washed black Cycle at Dawn oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/cycle-at-dawn/model-back.webp", alt: "Model wearing the back of the Cycle at Dawn T-shirt with its cycling photograph print", mode: "model" },
      { label: "Studio", src: "/images/products/cycle-at-dawn/mockup-front-back.png", alt: "Front and back studio view of the Cycle at Dawn oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/cycle-at-dawn/art-back.png", alt: "Close view of the Cycle at Dawn photographic artwork", mode: "art" },
      teeGuide,
    ],
    color: "Washed black / Monochrome",
    badge: "Photo Study",
    sizes: teeSizes,
    description: "A quiet 4:3 street photograph on the back, balanced by a compact DAWN horizon mark on the chest.",
    material: "230 GSM compact cotton jersey",
    fit: "Dropped shoulder, roomy chest and a clean oversized length",
    care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
    details: ["Pre-shrunk cotton", "Garment-washed finish", "Front and back print", "Original DAWN photography concept"],
  },
  {
    id: "dawn-metro-pulse",
    slug: "metro-pulse-oversized-tee",
    category: "t-shirts",
    name: "Metro Pulse Tee",
    subtitle: "230 GSM / Oversized / Unisex",
    pricePaise: 179900,
    image: "/images/products/metro-pulse/model-back.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/metro-pulse/model-front.webp", alt: "Model wearing the front of the cream Metro Pulse oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/metro-pulse/model-back.webp", alt: "Model wearing the back of the Metro Pulse T-shirt with its vertical DAWN artwork", mode: "model" },
      { label: "Studio", src: "/images/products/metro-pulse/mockup-front-back.png", alt: "Front and back studio view of the Metro Pulse oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/metro-pulse/art-front.png", alt: "Close view of the Metro Pulse map artwork", mode: "art" },
      teeGuide,
    ],
    color: "Vintage cream / Cobalt / Orange",
    badge: "New",
    sizes: teeSizes,
    description: "A neo-brutalist movement map built from signals, arrows and an abstract transit rhythm.",
    material: "230 GSM compact cotton jersey",
    fit: "Dropped shoulder, roomy chest and a clean oversized length",
    care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
    details: ["Pre-shrunk cotton", "Soft enzyme finish", "Front and back artwork", "Three-colour graphic direction"],
  },
  {
    id: "dawn-night-transit",
    slug: "night-transit-oversized-tee",
    category: "t-shirts",
    name: "Night Transit Tee",
    subtitle: "230 GSM / Oversized / Unisex",
    pricePaise: 189900,
    image: "/images/products/night-transit/model-back.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/night-transit/model-front.webp", alt: "Model wearing the front of the cobalt Night Transit oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/night-transit/model-back.webp", alt: "Model wearing the back of the Night Transit T-shirt with its night bus artwork", mode: "model" },
      { label: "Studio", src: "/images/products/night-transit/mockup-front-back.png", alt: "Front and back studio view of the Night Transit oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/night-transit/art-back.png", alt: "Close view of the Night Transit bus artwork", mode: "art" },
      teeGuide,
    ],
    color: "Deep cobalt / Ice blue / Ember",
    badge: "Limited",
    sizes: teeSizes,
    description: "A late-night bus and flyover rendered like a technical blueprint, with a ticket-sized chest mark.",
    material: "230 GSM compact cotton jersey",
    fit: "Dropped shoulder, roomy chest and a clean oversized length",
    care: "Cold wash separately inside out. Dry in shade. Expect natural colour evolution.",
    details: ["Garment-washed cobalt", "Reinforced neckline", "Front and back print", "Technical line and halftone artwork"],
  },
  {
    id: "dawn-skyline-anime",
    slug: "skyline-anime-oversized-tee",
    category: "t-shirts",
    name: "Skyline Anime Tee",
    subtitle: "230 GSM / Oversized / Unisex",
    pricePaise: 189900,
    image: "/images/products/skyline-anime/model-front.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/skyline-anime/model-front.webp", alt: "Model wearing the illustrated front of the charcoal Skyline Anime oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/skyline-anime/model-back.webp", alt: "Model wearing the blank back of the Skyline Anime oversized T-shirt", mode: "model" },
      { label: "Studio", src: "/images/products/skyline-anime/mockup-front-back.png", alt: "Front and back studio view of the Skyline Anime oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/skyline-anime/art-front.png", alt: "Close view of the original Skyline Anime artwork", mode: "art" },
      teeGuide,
    ],
    color: "Washed charcoal / Sunset",
    badge: "Studio Art",
    sizes: teeSizes,
    description: "An entirely original rooftop character study with wind, skyline and the DAWN horizon built into one cinematic front print.",
    material: "230 GSM compact cotton jersey",
    fit: "Dropped shoulder, roomy chest and a clean oversized length",
    care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
    details: ["Original character artwork", "Front print with blank back", "Garment-washed finish", "Controlled halftone colour"],
  },
  {
    id: "dawn-local-frequency",
    slug: "local-frequency-oversized-tee",
    category: "t-shirts",
    name: "Local Frequency Tee",
    subtitle: "230 GSM / Oversized / Unisex",
    pricePaise: 179900,
    image: "/images/products/local-frequency/model-front.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/local-frequency/model-front.webp", alt: "Model wearing the illustrated front of the burgundy Local Frequency oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/local-frequency/model-back.webp", alt: "Model wearing the blank back of the Local Frequency oversized T-shirt", mode: "model" },
      { label: "Studio", src: "/images/products/local-frequency/mockup-front-back.png", alt: "Front and back studio view of the Local Frequency oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/local-frequency/art-front.png", alt: "Close view of the Local Frequency zine artwork", mode: "art" },
      teeGuide,
    ],
    color: "Washed burgundy / Cream / Sky",
    badge: "Zine Study",
    sizes: teeSizes,
    description: "Rooftop wires, an analog cassette and a sleepy sunrise drawn like a warm art-school zine.",
    material: "230 GSM compact cotton jersey",
    fit: "Dropped shoulder, roomy chest and a clean oversized length",
    care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
    details: ["Hand-drawn visual language", "Front print with blank back", "Garment-washed finish", "Original DAWN artwork"],
  },
  {
    id: "dawn-grid-hoodie",
    slug: "grid-heavyweight-hoodie",
    category: "hoodies",
    name: "Grid Hoodie",
    subtitle: "420 GSM / Relaxed / Unisex",
    pricePaise: 329900,
    image: "/images/product-grid-hoodie.png",
    gallery: [
      { label: "Front", src: "/images/product-grid-hoodie.png", alt: "Front view of the Grid heavyweight hoodie", mode: "full" },
      { label: "Fit", src: "/images/product-grid-hoodie.png", alt: "Relaxed fit view of the Grid heavyweight hoodie", mode: "detail" },
      { label: "Fabric", src: "/images/product-grid-hoodie.png", alt: "Close view of the washed hoodie fabric", mode: "detail" },
      { label: "Artwork", src: "/images/product-grid-hoodie.png", alt: "Close view of the Grid hoodie chest artwork", mode: "detail" },
    ],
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
