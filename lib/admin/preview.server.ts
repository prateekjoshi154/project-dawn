import "server-only";

import type { ContentPage } from "./content-model";
import { getAdminSession } from "./auth.server";
import { getAdminContentSections } from "../shopify/admin-content.server";
import { getStorefrontContent } from "../storefront-content.server";

export async function getContentForStorefrontRequest(
  page: ContentPage,
  previewRequested: boolean,
) {
  if (previewRequested) {
    const session = await getAdminSession();
    if (session) {
      try {
        const sections = await getAdminContentSections();
        return sections.filter((section) => section.page === page);
      } catch {
        // A failed private preview falls back to the currently published content.
      }
    }
  }
  return getStorefrontContent(page);
}
