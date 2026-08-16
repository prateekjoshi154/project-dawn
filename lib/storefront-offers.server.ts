import "server-only";

import type { PublicOffer } from "./offers";
import { getStorefrontContent } from "./storefront-content.server";

export async function getStorefrontOffers(): Promise<PublicOffer[]> {
  const sections = await getStorefrontContent("offers");

  return sections
    .filter((section) => section.sectionType === "offer" && section.title.trim())
    .map((section) => ({
      id: section.id,
      title: section.title.trim(),
      description: section.body.trim(),
      code: section.eyebrow.trim()
        ? section.eyebrow.trim().toLocaleUpperCase("en-IN")
        : null,
    }));
}
