import { count } from "drizzle-orm";
import {
  contentBlocks,
  inventory,
  orders,
  products,
} from "../db/schema";
import { getStorefrontCatalog } from "./catalog-service";

export type AdminOverview = {
  catalogProducts: number;
  catalogSource: "database" | "prototype";
  databaseConnected: boolean;
  databaseProducts: number;
  inventoryRecords: number;
  orders: number;
  contentBlocks: number;
};

export async function getAdminOverview(): Promise<AdminOverview> {
  const catalog = await getStorefrontCatalog();
  const fallback: AdminOverview = {
    catalogProducts: catalog.products.length,
    catalogSource: catalog.source,
    databaseConnected: false,
    databaseProducts: 0,
    inventoryRecords: 0,
    orders: 0,
    contentBlocks: 0,
  };

  try {
    const { getDb } = await import("../db");
    const db = getDb();
    const [productResult, inventoryResult, orderResult, contentResult] =
      await Promise.all([
        db.select({ value: count() }).from(products),
        db.select({ value: count() }).from(inventory),
        db.select({ value: count() }).from(orders),
        db.select({ value: count() }).from(contentBlocks),
      ]);

    return {
      ...fallback,
      databaseConnected: true,
      databaseProducts: productResult[0]?.value ?? 0,
      inventoryRecords: inventoryResult[0]?.value ?? 0,
      orders: orderResult[0]?.value ?? 0,
      contentBlocks: contentResult[0]?.value ?? 0,
    };
  } catch {
    return fallback;
  }
}
