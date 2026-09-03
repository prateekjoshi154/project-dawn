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
  compareAtPricePaise: number | null;
  imageUrl: string | null;
};

export type ProductColorOption = {
  name: string;
  swatch: string | null;
};

export type ShopifyProductReference = {
  productId: string;
  handle: string;
  availableForSale: boolean;
  variants: ShopifyProductVariantReference[];
};

export type ShopifyCollectionReference = {
  id: string;
  handle: string;
  title: string;
};

export type Product = {
  id: string;
  slug: string;
  category: "t-shirts" | "hoodies" | "joggers" | "polos";
  name: string;
  subtitle: string;
  pricePaise: number;
  compareAtPricePaise: number | null;
  image: string;
  cardImageMode?: "model";
  gallery: ProductGalleryItem[];
  colorGalleries: Record<string, ProductGalleryItem[]>;
  color: string;
  colors: ProductColorOption[];
  badge: string;
  collections?: ShopifyCollectionReference[];
  sizes: string[];
  description: string;
  material: string;
  fit: string;
  care: string;
  details: string[];
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  shopify?: ShopifyProductReference;
};

const teeSizes = ["XS", "S", "M", "L", "XL", "XXL"];
const teeColours: ProductColorOption[] = [
  { name: "Black", swatch: "#111111" },
  { name: "Off White", swatch: "#efe8d8" },
  { name: "Midnight Navy", swatch: "#1a2744" },
  { name: "Wine Burgundy", swatch: "#6e2432" },
];
const teeMaterial =
  "240 GSM compact cotton jersey — heavy enough to hold an oversized shape, soft enough for everyday wear in Indian heat.";
const teeFit =
  "Unisex oversized block with dropped shoulders, a roomy chest and a clean mid-hip length. Take your usual size for the intended look, or size down for less volume.";
const teeCare =
  "Wash cold, inside out, with similar colours. Dry in shade. Do not iron directly on the print.";
const teeGuide: ProductGalleryItem = {
  label: "240 GSM / Size",
  src: "/images/product-guides/tee-240-gsm-size-guide.webp",
  alt: "DAWN 240 GSM compact cotton quality and size chart",
  mode: "guide",
};

export const products: Product[] = [
  {
    id: "dawn-cycle-at-dawn",
    slug: "cycle-at-dawn-oversized-tee",
    category: "t-shirts",
    name: "Cycle at Dawn Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 169900,
    compareAtPricePaise: null,
    image: "/images/products/cycle-at-dawn/model-back.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/cycle-at-dawn/model-front.webp", alt: "Model wearing the front of the washed black Cycle at Dawn oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/cycle-at-dawn/model-back.webp", alt: "Model wearing the back of the Cycle at Dawn T-shirt with its cycling photograph print", mode: "model" },
      { label: "Studio", src: "/images/products/cycle-at-dawn/mockup-front-back.png", alt: "Front and back studio view of the Cycle at Dawn oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/cycle-at-dawn/art-back.png", alt: "Close view of the Cycle at Dawn photographic artwork", mode: "art" },
      teeGuide,
    ],
    colorGalleries: {},
    color: "Black / Off White / Midnight Navy / Wine Burgundy",
    colors: teeColours,
    badge: "240 GSM",
    tags: ["240-gsm", "oversized", "original"],
    sizes: teeSizes,
    description: "A quiet 4:3 street photograph on the back, balanced by a compact DAWN horizon mark on the chest.",
    material: teeMaterial,
    fit: teeFit,
    care: teeCare,
    details: [
      "240 GSM heavyweight cotton",
      "Pre-shrunk and garment-washed",
      "Front chest mark + full back print",
      "Original DAWN photography",
      "Unisex oversized cut",
    ],
  },
  {
    id: "dawn-metro-pulse",
    slug: "metro-pulse-oversized-tee",
    category: "t-shirts",
    name: "Metro Pulse Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 179900,
    compareAtPricePaise: null,
    image: "/images/products/metro-pulse/model-back.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/metro-pulse/model-front.webp", alt: "Model wearing the front of the cream Metro Pulse oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/metro-pulse/model-back.webp", alt: "Model wearing the back of the Metro Pulse T-shirt with its vertical DAWN artwork", mode: "model" },
      { label: "Studio", src: "/images/products/metro-pulse/mockup-front-back.png", alt: "Front and back studio view of the Metro Pulse oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/metro-pulse/art-front.png", alt: "Close view of the Metro Pulse map artwork", mode: "art" },
      teeGuide,
    ],
    colorGalleries: {},
    color: "Black / Off White / Midnight Navy / Wine Burgundy",
    colors: teeColours,
    badge: "240 GSM",
    tags: ["240-gsm", "oversized", "original"],
    sizes: teeSizes,
    description: "A neo-brutalist movement map built from signals, arrows and an abstract transit rhythm.",
    material: teeMaterial,
    fit: teeFit,
    care: teeCare,
    details: [
      "240 GSM heavyweight cotton",
      "Pre-shrunk and enzyme-softened",
      "Front and back transit artwork",
      "Three-colour graphic print",
      "Unisex oversized cut",
    ],
  },
  {
    id: "dawn-night-transit",
    slug: "night-transit-oversized-tee",
    category: "t-shirts",
    name: "Night Transit Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 189900,
    compareAtPricePaise: null,
    image: "/images/products/night-transit/model-back.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/night-transit/model-front.webp", alt: "Model wearing the front of the cobalt Night Transit oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/night-transit/model-back.webp", alt: "Model wearing the back of the Night Transit T-shirt with its night bus artwork", mode: "model" },
      { label: "Studio", src: "/images/products/night-transit/mockup-front-back.png", alt: "Front and back studio view of the Night Transit oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/night-transit/art-back.png", alt: "Close view of the Night Transit bus artwork", mode: "art" },
      teeGuide,
    ],
    colorGalleries: {},
    color: "Black / Off White / Midnight Navy / Wine Burgundy",
    colors: teeColours,
    badge: "240 GSM",
    tags: ["240-gsm", "oversized", "afterlight"],
    sizes: teeSizes,
    description: "A late-night bus and flyover rendered like a technical blueprint, with a ticket-sized chest mark.",
    material: teeMaterial,
    fit: teeFit,
    care: "Wash cold separately, inside out. Dry in shade. Dark washes may soften naturally over time.",
    details: [
      "240 GSM heavyweight cotton",
      "Garment-washed finish",
      "Reinforced neckline",
      "Front mark + back blueprint print",
      "Unisex oversized cut",
    ],
  },
  {
    id: "dawn-skyline-anime",
    slug: "skyline-anime-oversized-tee",
    category: "t-shirts",
    name: "Skyline Anime Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 189900,
    compareAtPricePaise: null,
    image: "/images/products/skyline-anime/model-front.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/skyline-anime/model-front.webp", alt: "Model wearing the illustrated front of the charcoal Skyline Anime oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/skyline-anime/model-back.webp", alt: "Model wearing the blank back of the Skyline Anime oversized T-shirt", mode: "model" },
      { label: "Studio", src: "/images/products/skyline-anime/mockup-front-back.png", alt: "Front and back studio view of the Skyline Anime oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/skyline-anime/art-front.png", alt: "Close view of the original Skyline Anime artwork", mode: "art" },
      teeGuide,
    ],
    colorGalleries: {},
    color: "Black / Off White / Midnight Navy / Wine Burgundy",
    colors: teeColours,
    badge: "240 GSM",
    tags: ["240-gsm", "oversized", "studio"],
    sizes: teeSizes,
    description: "An entirely original rooftop character study with wind, skyline and the DAWN horizon built into one cinematic front print.",
    material: teeMaterial,
    fit: teeFit,
    care: teeCare,
    details: [
      "240 GSM heavyweight cotton",
      "Garment-washed finish",
      "Full front character print",
      "Clean blank back",
      "Unisex oversized cut",
    ],
  },
  {
    id: "dawn-local-frequency",
    slug: "local-frequency-oversized-tee",
    category: "t-shirts",
    name: "Local Frequency Tee",
    subtitle: "240 GSM / Oversized / Unisex",
    pricePaise: 179900,
    compareAtPricePaise: null,
    image: "/images/products/local-frequency/model-front.webp",
    cardImageMode: "model",
    gallery: [
      { label: "Front", src: "/images/products/local-frequency/model-front.webp", alt: "Model wearing the illustrated front of the burgundy Local Frequency oversized T-shirt", mode: "model" },
      { label: "Back", src: "/images/products/local-frequency/model-back.webp", alt: "Model wearing the blank back of the Local Frequency oversized T-shirt", mode: "model" },
      { label: "Studio", src: "/images/products/local-frequency/mockup-front-back.png", alt: "Front and back studio view of the Local Frequency oversized T-shirt", mode: "full" },
      { label: "Artwork", src: "/images/products/local-frequency/art-front.png", alt: "Close view of the Local Frequency zine artwork", mode: "art" },
      teeGuide,
    ],
    colorGalleries: {},
    color: "Black / Off White / Midnight Navy / Wine Burgundy",
    colors: teeColours,
    badge: "240 GSM",
    tags: ["240-gsm", "oversized", "original"],
    sizes: teeSizes,
    description: "Rooftop wires, an analog cassette and a sleepy sunrise drawn like a warm art-school zine.",
    material: teeMaterial,
    fit: teeFit,
    care: teeCare,
    details: [
      "240 GSM heavyweight cotton",
      "Garment-washed finish",
      "Hand-drawn front print",
      "Clean blank back",
      "Unisex oversized cut",
    ],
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
