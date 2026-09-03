export type BrandStatus = "live" | "upcoming";

export type BrandLineShop = {
  eyebrow: string;
  title: string;
  body: string;
  emptyTitle: string;
  emptyBody: string;
  image: string;
  alt: string;
};

export type BrandLine = {
  id: string;
  name: string;
  mark: string;
  status: BrandStatus;
  summary: string;
  href?: string;
  matches?: string[];
  shop?: BrandLineShop;
};

export type BrandDepartment = {
  id: string;
  name: string;
  status: BrandStatus;
  summary: string;
  href: string;
  lines: BrandLine[];
};

/** Add a department or a line here. Shop filters and the Idea page read this list as-is. */
export const brandDepartments: BrandDepartment[] = [
  {
    id: "t-shirts",
    name: "T-shirts",
    status: "live",
    summary: "One oversized 240 GSM cut. The picture changes. The cloth does not.",
    href: "/shop/t-shirts",
    lines: [
      {
        id: "original",
        name: "Original",
        mark: "बेस",
        status: "live",
        summary: "Roz ka tee. House graphic. The first layer you actually wear.",
        href: "/shop/t-shirts/original",
        matches: ["original", "dawn-original"],
        shop: {
          eyebrow: "ORIGINAL LINE",
          title: "ASLI TEE.",
          body: "House graphics on the daily oversized cut. City hours, same 240 GSM.",
          emptyTitle: "Original is being stocked.",
          emptyBody: "House graphics land here. The full T-shirt shop stays open till they do.",
          image: "/images/products/cycle-at-dawn/model-front.webp",
          alt: "Cycle at Dawn oversized T-shirt — DAWN Original",
        },
      },
      {
        id: "afterlight",
        name: "Afterlight",
        mark: "",
        status: "live",
        summary: "Raat ka colour. Last train, open shop, one continuous line.",
        href: "/shop/t-shirts/afterlight",
        matches: ["afterlight", "after-light"],
        shop: {
          eyebrow: "AFTERLIGHT LINE",
          title: "AFTER LAST LIGHT.",
          body: "Cobalt, ember, night graphics — for hours after the city thinks it is done.",
          emptyTitle: "Afterlight is being cut.",
          emptyBody: "Night pieces land here. Till then, shop all T-shirts.",
          image: "/images/products/night-transit/model-back.webp",
          alt: "Night Transit oversized T-shirt — DAWN Afterlight",
        },
      },
      {
        id: "studio",
        name: "Studio",
        mark: "एडिट",
        status: "live",
        summary: "Form pehle. Print baad mein. Studies that still wear like clothing.",
        href: "/shop/t-shirts/studio",
        matches: ["studio", "dawn-studio"],
        shop: {
          eyebrow: "STUDIO LINE",
          title: "FORM FIRST.",
          body: "Cut, colour, print — tested as clothing before it becomes a wider line.",
          emptyTitle: "Studio is in study.",
          emptyBody: "Form studies land here. The full T-shirt shop stays open.",
          image: "/images/editorial/studio-form.webp",
          alt: "Form study oversized T-shirt — DAWN Studio",
        },
      },
    ],
  },
  {
    id: "hoodies",
    name: "Hoodies",
    status: "upcoming",
    summary: "Agla layer. Same oversized attitude, zyada warmth.",
    href: "/shop/hoodies",
    lines: [
      {
        id: "hoodie-01",
        name: "First drop",
        mark: "अगला",
        status: "upcoming",
        summary: "Agla layer. Same oversized attitude, zyada warmth.",
      },
    ],
  },
];

export function tShirtDepartment() {
  return brandDepartments.find((department) => department.id === "t-shirts") ?? brandDepartments[0];
}

export function tShirtLine(id: string) {
  return tShirtDepartment().lines.find((line) => line.id === id) ?? null;
}

export function tShirtLineIds() {
  return tShirtDepartment().lines.map((line) => line.id);
}
