"use client";

import { useActionState, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField, FormSection } from "./form-section";
import { InlineNotice } from "./inline-notice";
import { createProduct, updateProduct, type AdminActionState } from "@/lib/admin/products/actions";
import {
  productSchema,
  readProductFormValues,
  fieldErrorsFromZodIssues,
  slugify,
} from "@/lib/validation/product";
import { useUnsavedChangesGuard } from "@/lib/hooks/use-unsaved-changes-guard";
import type { AdminProductDetail, AdminCategory } from "@/lib/admin/products/types";

const initialState: AdminActionState = {};

function ToggleRow({
  label,
  hint,
  name,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border border-ink/10 px-4 py-3">
      <div>
        <p className="text-sm text-ink">{label}</p>
        <p className="text-xs text-ink-soft mt-0.5">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
      {/* Shadow input so the toggle state actually submits with the form. */}
      <input type="checkbox" name={name} checked={checked} readOnly hidden />
    </div>
  );
}

export function ProductForm({
  mode,
  product,
  categories,
}: {
  mode: "create" | "edit";
  product?: AdminProductDetail;
  categories: AdminCategory[];
}) {
  const boundAction =
    mode === "edit" && product
      ? updateProduct.bind(null, product.id)
      : createProduct;
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    boundAction,
    initialState
  );

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");

  const [madeToOrder, setMadeToOrder] = useState(product?.madeToOrder ?? false);
  const [isActive, setIsActive] = useState(product?.isActive ?? false);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival ?? false);
  const [isBestseller, setIsBestseller] = useState(product?.isBestseller ?? false);

  // Errors caught before the round-trip (blocked submit) vs. errors the
  // server came back with (bad SKU/slug race, etc.) — merged for display
  // so the admin sees one consistent set of field errors either way.
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const fieldError = (field: string) => state.fieldErrors?.[field] ?? clientErrors[field];

  // Tracks whether the form has input that hasn't been saved yet, so
  // navigating away (in-app or browser-level) can warn before it's lost.
  // `formTouched` is cleared optimistically the moment a valid submit
  // goes out; if the server then rejects it (`state.error`), nothing
  // was actually persisted, so the derived `dirty` flips back to true
  // on its own without an extra effect/setState round-trip.
  const [formTouched, setDirty] = useState(false);
  const dirty = formTouched || !!state.error;
  useUnsavedChangesGuard(dirty);

  function clearFieldError(field: string) {
    setClientErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function onNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
    clearFieldError("name");
    setDirty(true);
  }

  function onToggle(setter: (v: boolean) => void) {
    return (checked: boolean) => {
      setter(checked);
      setDirty(true);
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const raw = readProductFormValues(formData);
    const parsed = productSchema.safeParse(raw);

    if (!parsed.success) {
      event.preventDefault();
      const errors = fieldErrorsFromZodIssues(parsed.error.issues);
      setClientErrors(errors);
      // Bring the first invalid field into view — with ~15 fields
      // across several sections, a validation error off-screen is
      // easy to miss otherwise.
      const firstField = Object.keys(errors)[0];
      const el = firstField ? event.currentTarget.elements.namedItem(firstField) : null;
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
      }
      return;
    }

    setClientErrors({});
    // Validation passed — the native submission proceeds to the
    // server action below, so treat this as "saving" rather than
    // dirty. If the server rejects it, `dirty` (derived above from
    // `state.error`) flips back to true on its own.
    setDirty(false);
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} onChange={() => setDirty(true)} className="space-y-6">
      {state.error && <InlineNotice tone="error">{state.error}</InlineNotice>}
      {state.success && <InlineNotice tone="success">{state.success}</InlineNotice>}
      {Object.keys(clientErrors).length > 0 && !state.error && (
        <InlineNotice tone="error">Please check the highlighted fields.</InlineNotice>
      )}

      <FormSection title="Basic Information">
        <FormField htmlFor="name" label="Product name" error={fieldError("name")}>
          <Input
            id="name"
            name="name"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            invalid={!!fieldError("name")}
          />
        </FormField>

        <FormField htmlFor="sku" label="SKU" error={fieldError("sku")} hint="Optional. Leave blank to auto-generate (e.g. SGR-XXXXX)">
          <Input
            id="sku"
            name="sku"
            placeholder="Auto-generated if blank"
            defaultValue={product?.sku}
            onChange={() => clearFieldError("sku")}
            invalid={!!fieldError("sku")}
          />
        </FormField>

        <FormField htmlFor="categoryId" label="Category" error={fieldError("categoryId")}>
          <Select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={product?.categoryId ?? ""}
            onChange={() => clearFieldError("categoryId")}
            invalid={!!fieldError("categoryId")}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="md:col-span-2">
          <FormField htmlFor="description" label="Description" error={fieldError("description")}>
            <Textarea
              id="description"
              name="description"
              rows={5}
              defaultValue={product?.description ?? ""}
              onChange={() => clearFieldError("description")}
              invalid={!!fieldError("description")}
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection title="Pricing">
        <FormField htmlFor="mrp" label="MRP (₹)" error={fieldError("mrp")}>
          <Input
            id="mrp"
            name="mrp"
            type="number"
            min="0"
            step="1"
            required
            defaultValue={product?.mrp}
            onChange={() => clearFieldError("mrp")}
            invalid={!!fieldError("mrp")}
          />
        </FormField>

        <FormField
          htmlFor="price"
          label="Selling price (₹)"
          error={fieldError("price")}
          hint="Must not exceed MRP"
        >
          <Input
            id="price"
            name="price"
            type="number"
            min="0"
            step="1"
            required
            defaultValue={product?.price}
            onChange={() => clearFieldError("price")}
            invalid={!!fieldError("price")}
          />
        </FormField>
      </FormSection>

      <FormSection title="Fashion Details" description="Shown on the product page.">
        <FormField htmlFor="fabric" label="Fabric" error={fieldError("fabric")}>
          <Input id="fabric" name="fabric" placeholder="e.g. Pure Silk" defaultValue={product?.fabric ?? ""} />
        </FormField>

        <FormField htmlFor="work" label="Work" error={fieldError("work")}>
          <Input id="work" name="work" placeholder="e.g. Zardozi Embroidery" defaultValue={product?.work ?? ""} />
        </FormField>

        <FormField htmlFor="occasion" label="Occasion" error={fieldError("occasion")}>
          <Input id="occasion" name="occasion" placeholder="e.g. Bridal, Festive" defaultValue={product?.occasion ?? ""} />
        </FormField>

        <FormField htmlFor="careInstructions" label="Care instructions" error={fieldError("careInstructions")}>
          <Input id="careInstructions" name="careInstructions" defaultValue={product?.careInstructions ?? ""} />
        </FormField>

        <div className="md:col-span-2 flex items-start justify-between gap-4 border border-ink/10 px-4 py-3">
          <div>
            <p className="text-sm text-ink">Made to order</p>
            <p className="text-xs text-ink-soft mt-0.5">Ships after a stitching/customization lead time.</p>
          </div>
          <Switch checked={madeToOrder} onCheckedChange={onToggle(setMadeToOrder)} aria-label="Made to order" />
          <input type="checkbox" name="madeToOrder" checked={madeToOrder} readOnly hidden />
        </div>
      </FormSection>

      <FormSection title="SEO" description="Optional — falls back to the product name/description if left blank.">
        <FormField htmlFor="slug" label="URL slug" error={fieldError("slug")} hint="Optional. Auto-generates from product name if blank.">
          <Input
            id="slug"
            name="slug"
            placeholder="e.g. gorgeous-red-saree"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
              clearFieldError("slug");
            }}
            invalid={!!fieldError("slug")}
          />
        </FormField>
        
        <FormField htmlFor="metaTitle" label="Meta title" error={fieldError("metaTitle")}>
          <Input id="metaTitle" name="metaTitle" maxLength={70} defaultValue={product?.metaTitle ?? ""} />
        </FormField>

        <FormField htmlFor="metaDescription" label="Meta description" error={fieldError("metaDescription")}>
          <Input id="metaDescription" name="metaDescription" maxLength={160} defaultValue={product?.metaDescription ?? ""} />
        </FormField>
      </FormSection>

      <FormSection title="Publishing">
        <ToggleRow
          label="Active"
          hint="Visible on the storefront."
          name="isActive"
          checked={isActive}
          onChange={onToggle(setIsActive)}
        />
        <ToggleRow
          label="Featured"
          hint="Shown in featured/homepage sections."
          name="isFeatured"
          checked={isFeatured}
          onChange={onToggle(setIsFeatured)}
        />
        <ToggleRow
          label="New arrival"
          hint="Tagged in the New Arrivals collection."
          name="isNewArrival"
          checked={isNewArrival}
          onChange={onToggle(setIsNewArrival)}
        />
        <ToggleRow
          label="Bestseller"
          hint="Tagged and boosted in bestselling sort."
          name="isBestseller"
          checked={isBestseller}
          onChange={onToggle(setIsBestseller)}
        />
      </FormSection>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
        </Button>
        {mode === "create" && (
          <p className="text-xs text-ink-soft">
            You&apos;ll add variants and photos on the next screen, once the product exists.
          </p>
        )}
      </div>
    </form>
  );
}

