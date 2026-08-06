import { requireAdminSession } from "@/lib/admin/auth.server";
import type { ProductCardPresentation } from "@/lib/admin/content-model";
import { getShopifyAdminConfigurationStatus, shopifyAdminErrorMessage } from "@/lib/shopify/admin.server";
import { getAdminProductCardPresentations } from "@/lib/shopify/admin-content.server";
import { setProductCardImageAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";
import { AdminNotice, AdminPageHeading, CsrfField } from "../components";

export default async function ProductCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [session, message] = await Promise.all([requireAdminSession(), searchParams]);
  const configured = getShopifyAdminConfigurationStatus().credentialsConfigured;
  let products: ProductCardPresentation[] = [];
  let loadError = "";
  if (configured) {
    try { products = await getAdminProductCardPresentations(); }
    catch (cause) { loadError = shopifyAdminErrorMessage(cause, "Shopify product media could not be loaded."); }
  }
  const canEdit = session.role !== "viewer";

  return (
    <>
      <AdminPageHeading eyebrow="PRESENTATION ONLY" title="Product cards.">
        Choose one existing Shopify image and a short card badge. Product data and inventory are never edited here.
      </AdminPageHeading>
      <AdminNotice saved={message.saved} error={message.error || loadError || (!configured ? "Shopify Admin API is not configured." : undefined)} />
      <p className="admin-help">Saving is immediate; there is no separate publish step. New Shopify products and their media appear here automatically.</p>
      <div className="admin-editor-list">
        {products.map((product) => (
          <form action={setProductCardImageAction} className="admin-panel admin-product-media" key={product.id}>
            <CsrfField token={session.csrf} />
            <input type="hidden" name="productId" value={product.id} />
            <div className="admin-panel-heading"><div><p className="admin-kicker">/{product.handle}</p><h2>{product.title}</h2></div><span>Shopify media</span></div>
            <div className="admin-media-grid">
              {product.media.map((media, index) => (
                <label key={media.id}>
                  <input name="mediaId" type="radio" value={media.id} defaultChecked={product.selectedMediaId === media.id || (!product.selectedMediaId && index === 0)} />
                  <img src={media.image.url} alt={media.image.altText ?? product.title} loading="lazy" />
                  <span>Use this image</span>
                </label>
              ))}
            </div>
            <label className="admin-product-badge-field">Card badge<input name="badge" defaultValue={product.badge} maxLength={40} required /><small>Examples: New, Limited, Studio Art. This is presentation only.</small></label>
            <div className="admin-form-actions"><AdminSubmitButton disabled={!canEdit} label="Save card presentation" /></div>
          </form>
        ))}
      </div>
    </>
  );
}
