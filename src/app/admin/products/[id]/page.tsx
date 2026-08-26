import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getAdminCategories, getAdminProductById } from "@/lib/admin/products/queries";
import { ProductForm } from "@/components/admin/product-form";
import { VariantsManager } from "@/components/admin/variants-manager";
import { ImagesManager } from "@/components/admin/images-manager";
import { ProductWizardSteps, type WizardStepStatus } from "@/components/admin/product-wizard-steps";
import { EditPageToast } from "./edit-page-toast";
import { ICON_SIZE } from "@/lib/design-tokens";

export const metadata: Metadata = { title: "Edit Product — Owner Console" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ toast?: string }>;
}) {
  const { id } = await params;
  const { toast } = await searchParams;

  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) notFound();

  const hasVariants = product.variants.length > 0;
  const hasImages = product.images.length > 0;
  const variantsStatus: WizardStepStatus = hasVariants ? "complete" : "current";
  const photosStatus: WizardStepStatus = hasImages ? "complete" : hasVariants ? "current" : "upcoming";

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-ink-soft hover:text-wine-600"
        >
          <ArrowLeft size={ICON_SIZE.xs} /> Back to products
        </Link>
        {product.isActive && (
          <a
            href={`/products/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-ink-soft hover:text-wine-600"
          >
            View on storefront <ExternalLink size={ICON_SIZE.xs} />
          </a>
        )}
      </div>

      <h1 className="font-[family-name:var(--font-display)] text-2xl text-ink mb-1">{product.name}</h1>
      <p className="text-sm text-ink-soft mb-5 font-mono">{product.sku}</p>

      <ProductWizardSteps
        steps={[
          { label: "Details", status: "complete" },
          { label: "Variants", status: variantsStatus },
          { label: "Photos", status: photosStatus },
        ]}
      />

      <EditPageToast toast={toast} />

      <div className="space-y-6">
        <ProductForm mode="edit" product={product} categories={categories} />
        <div id="variants-section">
          <VariantsManager productId={product.id} variants={product.variants} />
        </div>
        <ImagesManager productId={product.id} images={product.images} />
      </div>
    </div>
  );
}
