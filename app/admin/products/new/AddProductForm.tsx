"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useRef, useState } from "react";

const availableSizes = ["XS", "S", "M", "L", "XL", "XXL"];

type DraftForm = {
  name: string;
  category: "t-shirts" | "hoodies";
  subtitle: string;
  description: string;
  priceRupees: string;
  skuPrefix: string;
  sizes: string[];
  colors: string;
  initialStock: string;
  reorderLevel: string;
  weightGrams: string;
  material: string;
  fit: string;
  care: string;
  badge: string;
  hsnCode: string;
  gstPercent: string;
};

const initialForm: DraftForm = {
  name: "",
  category: "t-shirts",
  subtitle: "240 GSM / Oversized / Unisex",
  description: "",
  priceRupees: "",
  skuPrefix: "DAWN",
  sizes: ["S", "M", "L", "XL"],
  colors: "Black",
  initialStock: "0",
  reorderLevel: "0",
  weightGrams: "300",
  material: "240 GSM compact cotton jersey",
  fit: "Dropped shoulder, roomy chest and an oversized unisex fit",
  care: "Cold wash inside out. Dry in shade. Do not iron directly on print.",
  badge: "",
  hsnCode: "",
  gstPercent: "0",
};

export default function AddProductForm() {
  const router = useRouter();
  const requestId = useRef<string | null>(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<DraftForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const colors = form.colors
    .split(",")
    .map((color) => color.trim())
    .filter(Boolean);
  const variantCount = form.sizes.length * colors.length;

  function update<K extends keyof DraftForm>(key: K, value: DraftForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function toggleSize(size: string) {
    update(
      "sizes",
      form.sizes.includes(size)
        ? form.sizes.filter((item) => item !== size)
        : [...form.sizes, size],
    );
  }

  function goTo(nextStep: number) {
    const nextErrors: Record<string, string> = {};
    if (step === 1) {
      if (form.name.trim().length < 2) nextErrors.name = "Add a product name.";
      if (form.description.trim().length < 20) {
        nextErrors.description = "Add a short product description.";
      }
      if (!Number(form.priceRupees) || Number(form.priceRupees) < 100) {
        nextErrors.priceRupees = "Add a price of at least INR 100.";
      }
    }
    if (step === 2) {
      if (form.sizes.length === 0) nextErrors.sizes = "Choose a size.";
      if (colors.length === 0 || colors.length > 4) {
        nextErrors.colors = "Add between one and four colours.";
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setStep(nextStep);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || step !== 3) return;

    setSubmitting(true);
    setErrors({});
    requestId.current ??= crypto.randomUUID();

    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: requestId.current,
          name: form.name,
          category: form.category,
          subtitle: form.subtitle,
          description: form.description,
          basePricePaise: Math.round(Number(form.priceRupees) * 100),
          skuPrefix: form.skuPrefix,
          sizes: form.sizes,
          colors,
          initialStock: Number(form.initialStock),
          reorderLevel: Number(form.reorderLevel),
          weightGrams: Number(form.weightGrams),
          material: form.material,
          fit: form.fit,
          care: form.care,
          badge: form.badge,
          hsnCode: form.hsnCode,
          gstRateBps: Math.round(Number(form.gstPercent) * 100),
        }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        error?: string;
        fields?: Record<string, string>;
      };

      if (!response.ok || !result.ok) {
        if (result.fields) {
          const fieldErrors = normaliseServerErrors(result.fields);
          setErrors(fieldErrors);
          setStep(
            ["name", "category", "description", "priceRupees"].some(
              (field) => fieldErrors[field],
            )
              ? 1
              : 2,
          );
        } else {
          setErrors({ form: result.error ?? "Try again." });
        }
        return;
      }

      router.push("/admin/products?created=1");
      router.refresh();
    } catch {
      setErrors({
        form: "The draft could not be saved. Check your connection and retry.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="admin-product-form" onSubmit={submit}>
      <ol className="admin-stepper" aria-label="Add product progress">
        {["Details", "Options", "Review"].map((label, index) => {
          const number = index + 1;
          return (
            <li
              className={
                number === step ? "is-active" : number < step ? "is-done" : ""
              }
              aria-current={number === step ? "step" : undefined}
              key={label}
            >
              <span>{number < step ? "✓" : number}</span>
              {label}
            </li>
          );
        })}
      </ol>

      {errors.form ? (
        <p className="admin-form-alert" role="alert">
          {errors.form}
        </p>
      ) : null}

      <section className="admin-form-panel">
        {step === 1 ? (
          <ProductDetailsStep form={form} errors={errors} update={update} />
        ) : null}
        {step === 2 ? (
          <ProductOptionsStep
            form={form}
            errors={errors}
            colors={colors}
            variantCount={variantCount}
            update={update}
            toggleSize={toggleSize}
          />
        ) : null}
        {step === 3 ? (
          <ProductReview form={form} colors={colors} variants={variantCount} />
        ) : null}
      </section>

      <div className="admin-form-actions">
        <p>
          {step === 3
            ? "Saved as a private draft. Publishing will be a separate reviewed action."
            : "You can review everything before it is saved."}
        </p>
        <div>
          {step > 1 ? (
            <button
              className="admin-secondary-action"
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={submitting}
            >
              Back
            </button>
          ) : null}
          {step < 3 ? (
            <button
              className="admin-primary-action"
              type="button"
              onClick={() => goTo(step + 1)}
            >
              Continue
            </button>
          ) : (
            <button
              className="admin-primary-action"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save private draft"}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function ProductDetailsStep({
  form,
  errors,
  update,
}: {
  form: DraftForm;
  errors: Record<string, string>;
  update: <K extends keyof DraftForm>(key: K, value: DraftForm[K]) => void;
}) {
  return (
    <>
      <FormIntro
        number="01"
        title="Product details"
        body="The customer-facing essentials. Images are added later through the media library."
      />
      <div className="admin-form-grid">
        <Field label="Product name" error={errors.name} wide>
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="e.g. Midnight Transit Tee"
            maxLength={90}
            autoFocus
          />
        </Field>
        <Field label="Category" error={errors.category}>
          <select
            value={form.category}
            onChange={(event) =>
              update(
                "category",
                event.target.value as DraftForm["category"],
              )
            }
          >
            <option value="t-shirts">T-shirts</option>
            <option value="hoodies">Hoodies</option>
          </select>
        </Field>
        <Field label="Price (INR)" error={errors.priceRupees}>
          <input
            type="number"
            min="100"
            max="100000"
            step="1"
            inputMode="numeric"
            value={form.priceRupees}
            onChange={(event) => update("priceRupees", event.target.value)}
            placeholder="1799"
          />
        </Field>
        <Field label="Short line" hint="Shown below the product name." wide>
          <input
            value={form.subtitle}
            onChange={(event) => update("subtitle", event.target.value)}
            maxLength={140}
          />
        </Field>
        <Field
          label="Description"
          error={errors.description}
          hint="Explain the idea and what makes it distinctive."
          wide
        >
          <textarea
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            rows={5}
            maxLength={1600}
            placeholder="A concise description of the piece..."
          />
        </Field>
      </div>
    </>
  );
}

function ProductOptionsStep({
  form,
  errors,
  colors,
  variantCount,
  update,
  toggleSize,
}: {
  form: DraftForm;
  errors: Record<string, string>;
  colors: string[];
  variantCount: number;
  update: <K extends keyof DraftForm>(key: K, value: DraftForm[K]) => void;
  toggleSize: (size: string) => void;
}) {
  return (
    <>
      <FormIntro
        number="02"
        title="Options and stock"
        body="Each colour-size combination becomes its own SKU and stock record."
      />
      <div className="admin-form-grid">
        <Field label="Sizes" error={errors.sizes} wide>
          <div className="admin-option-chips">
            {availableSizes.map((size) => (
              <button
                className={form.sizes.includes(size) ? "is-selected" : ""}
                type="button"
                aria-pressed={form.sizes.includes(size)}
                onClick={() => toggleSize(size)}
                key={size}
              >
                {size}
              </button>
            ))}
          </div>
        </Field>
        <Field
          label="Colours"
          error={errors.colors}
          hint="Separate up to four colours with commas."
          wide
        >
          <input
            value={form.colors}
            onChange={(event) => update("colors", event.target.value)}
            placeholder="Black, Cream"
          />
        </Field>
        <div className="admin-variant-summary">
          <strong>{variantCount}</strong>
          <span>
            variants from {form.sizes.length} sizes × {colors.length} colours
          </span>
        </div>
        <Field
          label="Initial stock per variant"
          error={errors.initialStock}
          hint="Use zero until physical stock is confirmed."
        >
          <input
            type="number"
            min="0"
            step="1"
            value={form.initialStock}
            onChange={(event) => update("initialStock", event.target.value)}
          />
        </Field>
        <Field label="Low-stock alert" error={errors.reorderLevel}>
          <input
            type="number"
            min="0"
            step="1"
            value={form.reorderLevel}
            onChange={(event) => update("reorderLevel", event.target.value)}
          />
        </Field>
        <Field label="SKU prefix" error={errors.skuPrefix}>
          <input
            value={form.skuPrefix}
            onChange={(event) => update("skuPrefix", event.target.value)}
            maxLength={24}
          />
        </Field>
        <Field
          label="Shipping weight (g)"
          error={errors.weightGrams}
          hint="Approximate packed product weight."
        >
          <input
            type="number"
            min="0"
            max="5000"
            step="1"
            value={form.weightGrams}
            onChange={(event) => update("weightGrams", event.target.value)}
          />
        </Field>
        <Field label="Material" wide>
          <input
            value={form.material}
            onChange={(event) => update("material", event.target.value)}
            maxLength={220}
          />
        </Field>
        <Field label="Fit" wide>
          <input
            value={form.fit}
            onChange={(event) => update("fit", event.target.value)}
            maxLength={220}
          />
        </Field>
        <Field label="Care instructions" wide>
          <textarea
            value={form.care}
            onChange={(event) => update("care", event.target.value)}
            rows={3}
            maxLength={300}
          />
        </Field>
        <Field label="Badge" hint="Optional: New, Limited, Studio Piece.">
          <input
            value={form.badge}
            onChange={(event) => update("badge", event.target.value)}
            maxLength={40}
          />
        </Field>
        <Field label="HSN code" error={errors.hsnCode} hint="Confirm with CA.">
          <input
            value={form.hsnCode}
            onChange={(event) => update("hsnCode", event.target.value)}
            inputMode="numeric"
            maxLength={8}
          />
        </Field>
        <Field
          label="GST rate (%)"
          error={errors.gstPercent}
          hint="Draft value only; confirm before publishing."
        >
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={form.gstPercent}
            onChange={(event) => update("gstPercent", event.target.value)}
          />
        </Field>
      </div>
    </>
  );
}

function ProductReview({
  form,
  colors,
  variants,
}: {
  form: DraftForm;
  colors: string[];
  variants: number;
}) {
  return (
    <>
      <FormIntro
        number="03"
        title="Review the draft"
        body="Saving is safe: this product remains private and cannot be purchased."
      />
      <dl className="admin-review-grid">
        <Review label="Product" value={form.name} />
        <Review
          label="Price"
          value={new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
          }).format(Number(form.priceRupees))}
        />
        <Review label="Category" value={form.category} />
        <Review label="Sizes" value={form.sizes.join(", ")} />
        <Review label="Colours" value={colors.join(", ")} />
        <Review label="Variants" value={String(variants)} />
        <Review
          label="Starting stock"
          value={`${form.initialStock || "0"} per variant`}
        />
        <Review label="Status" value="Private draft" />
      </dl>
      <div className="admin-draft-notice">
        <strong>Not visible on dawnclothing.in</strong>
        <p>
          Images, tax details, copy and stock can be checked before a separate
          publish action is enabled.
        </p>
      </div>
    </>
  );
}

function FormIntro({
  number,
  title,
  body,
}: {
  number: string;
  title: string;
  body: string;
}) {
  return (
    <header className="admin-form-intro">
      <span>{number}</span>
      <div>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
    </header>
  );
}

function Field({
  label,
  error,
  hint,
  wide = false,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`admin-field${wide ? " is-wide" : ""}`}>
      <span>{label}</span>
      {children}
      {error ? <small className="is-error">{error}</small> : null}
      {!error && hint ? <small>{hint}</small> : null}
    </label>
  );
}

function Review({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || "Not added"}</dd>
    </div>
  );
}

function normaliseServerErrors(
  fields: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [
      key === "basePricePaise"
        ? "priceRupees"
        : key === "gstRateBps"
          ? "gstPercent"
          : key,
      value,
    ]),
  );
}
