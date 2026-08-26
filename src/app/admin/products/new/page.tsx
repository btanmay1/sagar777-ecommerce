import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAdminCategories } from "@/lib/admin/products/queries";
import { ProductForm } from "@/components/admin/product-form";
import { ProductWizardSteps } from "@/components/admin/product-wizard-steps";
import { ICON_SIZE } from "@/lib/design-tokens";

export const metadata: Metadata = { title: "New Product — Owner Console" };

export default async function NewProductPage() {
  const categories = await getAdminCategories();

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs text-ink-soft hover:text-wine-600 mb-4"
      >
        <ArrowLeft size={ICON_SIZE.xs} /> Back to products
      </Link>

      <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink mb-1">New product</h1>
      <p className="text-sm text-ink-soft mb-5">
        Fill in the basics to create the product, then add variants and photos.
      </p>

      <ProductWizardSteps
        steps={[
          { label: "Details", status: "current" },
          { label: "Variants", status: "upcoming" },
          { label: "Photos", status: "upcoming" },
        ]}
      />

      <ProductForm mode="create" categories={categories} />
    </div>
  );
}
