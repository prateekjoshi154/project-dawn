import type { Product } from "./catalog";
import { tShirtDepartment, tShirtLine, type BrandLine } from "./brand-structure";

export type DepartmentId = "t-shirts" | "hoodies";
export type TeeLineId = string;

export const departmentTabs: Array<{
  id: DepartmentId;
  label: string;
  href: string;
  mark: string;
  note?: string;
  upcoming?: boolean;
}> = [
  { id: "t-shirts", label: "T-SHIRT", href: "/shop/t-shirts", mark: "टी", note: "240 GSM OVERSIZED" },
  { id: "hoodies", label: "HOODIE", href: "/shop/hoodies", mark: "हुडी", upcoming: true },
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

function normalizeNeedle(value: string) {
  return value.trim().toLocaleLowerCase("en-IN");
}

function lineAliases(line: BrandLine) {
  return [line.id, line.name, ...(line.matches ?? [])].map(normalizeNeedle);
}

function productLineNeedles(product: Product) {
  return [
    ...(product.tags ?? []),
    ...(product.collections ?? []).map((collection) => collection.handle),
    ...(product.collections ?? []).map((collection) => collection.title),
  ].map(normalizeNeedle);
}

export function productTeeLineId(product: Product) {
  const needles = productLineNeedles(product);
  for (const line of tShirtDepartment().lines) {
    if (lineAliases(line).some((alias) => needles.includes(alias))) return line.id;
  }
  return "original";
}

export function filterTeeLine(products: Product[], lineId?: TeeLineId | "all") {
  if (!lineId || lineId === "all") return products;
  return products.filter((product) => productTeeLineId(product) === lineId);
}

export function teeLineNav(active: TeeLineId | "all" = "all") {
  const department = tShirtDepartment();
  return [
    { id: "all" as const, label: "ALL", mark: "सब", href: department.href, active: active === "all" },
    ...department.lines.map((line) => ({
      id: line.id,
      label: line.name.toUpperCase(),
      mark: line.mark,
      href: line.href || `${department.href}/${line.id}`,
      upcoming: line.status === "upcoming",
      active: active === line.id,
    })),
  ];
}

export function teeLineLook(lineId?: TeeLineId | "all") {
  if (!lineId || lineId === "all") return null;
  const line = tShirtLine(lineId);
  if (!line?.shop) return null;
  return { ...line.shop, mark: line.mark, name: line.name };
}

export function emptyDepartmentCopy(department: DepartmentId) {
  if (department === "hoodies") {
    return {
      title: "Agla layer.",
      body: "Hoodie cut ho raha hai — same oversized attitude, zyada warmth. Tab tak 240 GSM tee hi daily layer hai.",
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
    mark: tab.mark,
    note: tab.note,
    upcoming: Boolean(tab.upcoming),
    active: tab.id === active,
  }));
}
