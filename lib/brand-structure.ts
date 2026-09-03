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
    summary: "Ek oversized 240 GSM cut. Picture badalti hai. Kapda nahi.",
    href: "/shop/t-shirts",
    lines: [
      {
        id: "original",
        name: "Original",
        mark: "असली",
        status: "live",
        summary: "Roz ka tee. House graphic. The first layer you actually wear.",
        href: "/shop/t-shirts/original",
        matches: ["original", "dawn-original"],
        shop: {
          eyebrow: "ORIGINAL / असली",
          title: "ASLI TEE.",
          body: "House pictures on the daily oversized cut. Metro, tapri, long day — same 240 GSM.",
          emptyTitle: "Original is being stocked.",
          emptyBody: "Asli graphics land here. The full T-shirt shop stays open till they do.",
          image: "/images/products/cycle-at-dawn/model-front.webp",
          alt: "Cycle at Dawn oversized T-shirt — DAWN Original",
        },
      },
      {
        id: "afterlight",
        name: "Afterlight",
        mark: "रात",
        status: "live",
        summary: "Raat ka colour. Last train, open shop, one continuous line.",
        href: "/shop/t-shirts/afterlight",
        matches: ["afterlight", "after-light"],
        shop: {
          eyebrow: "AFTERLIGHT / रात",
          title: "AFTER LAST LIGHT.",
          body: "Cobalt, ember, night graphics. For the hours after the city thinks it is done.",
          emptyTitle: "Afterlight is being cut.",
          emptyBody: "Raat wali line yahan aayegi. Till then, shop all T-shirts.",
          image: "/images/products/night-transit/model-back.webp",
          alt: "Night Transit oversized T-shirt — DAWN Afterlight",
        },
      },
      {
        id: "studio",
        name: "Studio",
        mark: "रूप",
        status: "live",
        summary: "Form pehle. Print baad mein. Studies that still wear like clothing.",
        href: "/shop/t-shirts/studio",
        matches: ["studio", "dawn-studio"],
        shop: {
          eyebrow: "STUDIO / रूप",
          title: "FORM PEHLE.",
          body: "Cut, colour, print — tested as kapda before it becomes a wider line.",
          emptyTitle: "Studio is in study.",
          emptyBody: "Roop wali pieces yahan baithegi. The full T-shirt shop stays open.",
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
