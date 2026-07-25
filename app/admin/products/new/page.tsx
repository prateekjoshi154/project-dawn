import type { Metadata } from "next";
import Link from "next/link";
import AddProductForm from "./AddProductForm";

export const metadata: Metadata = {
  title: "Add product - Admin",
};

export default function AddProductPage() {
  return (
    <>
      <div className="admin-page-heading admin-form-heading">
        <div>
          <p className="admin-kicker">PRODUCTS / NEW</p>
          <h1>Add product</h1>
          <p>
            Start with the essentials. DAWN will save a private draft with
            every selected size and colour; nothing appears in the store yet.
          </p>
        </div>
        <Link className="admin-secondary-action" href="/admin/products">
          Back to products
        </Link>
      </div>
      <AddProductForm />
    </>
  );
}
