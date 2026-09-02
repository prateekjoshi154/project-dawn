import type { Product } from "./catalog";

export type DepartmentId = "t-shirts" | "hoodies";

export const departmentTabs: Array<{
  id: DepartmentId;
  label: string;
  href: string;
  note?: string;
  upcoming?: boolean;
}> = [
  { id: "t-shirts", label: "T-SHIRT", href: "/shop/t-shirts", note: "240 GSM OVERSIZED" },
  { id: "hoodies", label: "HOODIE", href: "/shop/hoodies", upcoming: true },
];

export function isTShirt(product: Product) {
  return product.category === "t-shirts" || product.category === "polos";
}

export function filterDepartment(products: Product[], department: DepartmentId) {
  if (department === "hoodies") {
    return products.filter((product) => product.category === "hoodies");
  }
  return products.filter(isTShirt);
}

export function emptyDepartmentCopy(department: DepartmentId) {
  if (department === "hoodies") {
    return {
      title: "Warmth is next.",
      body: "The hoodie is being cut in the same oversized attitude. Until it lands, the 240 GSM tee is the daily layer.",
    };
  }
  return {
    title: "T-shirts are being stocked.",
    body: "240 GSM oversized T-shirts will appear here.",
  };
}

export function departmentNav(active: DepartmentId) {
  return departmentTabs.map((tab) => ({
    href: tab.href,
    label: tab.label,
    note: tab.note,
    upcoming: Boolean(tab.upcoming),
    active: tab.id === active,
  }));
}
