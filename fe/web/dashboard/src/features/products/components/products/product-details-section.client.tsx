"use client";

import { useEffect } from "react";
import { Package } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Section } from "./product-section-wrapper.client";

interface ProductDetailsSectionProps {
  form: any;
  setForm: (form: any) => void;
  brands: { label: string; value: string; statementDescriptor?: string }[];
  isOpen: boolean;
  onToggle: () => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
  t: any;
}

export function ProductDetailsSection({
  form,
  setForm,
  brands,
  isOpen,
  onToggle,
  errors,
  clearError,
  t
}: ProductDetailsSectionProps) {
  useEffect(() => {
    if (!form.brandId && brands && brands.length > 0) {
      const firstBrand = brands[0];
      const newFields: any = { brandId: firstBrand.value };
      if (firstBrand.statementDescriptor) {
        newFields.statementDescriptor = firstBrand.statementDescriptor;
      }
      setForm({ ...form, ...newFields });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.brandId, brands]);

  return (
    <Section
      id="details"
      title={t('sections.details')}
      description={t('sections.detailsDesc')}
      icon={<Package className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 gap-8">
        <div className="space-y-2" id="error-container-name">
          <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">
            {t('fields.name')} <span className="text-red-500">*</span>
          </label>
          <input
            required
            id="product-name"
            type="text"
            placeholder={t('fields.namePlaceholder')}
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              clearError('name');
            }}
            className={`w-full mt-1.5 px-3 py-2.5 bg-transparent border ${errors.name ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600`}
          />
          {errors.name && <p className="text-red-600 ml-1 mt-1  animate-in fade-in slide-in-from-top-1">{errors.name}</p>}
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1">{t('fields.nameDesc')}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
        <div className="space-y-2">
          <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">
            {t('fields.brand')} <span className="text-red-500">*</span>
          </label>
          <Select
            value={form.brandId}
            onChange={(val) => {
              const selectedBrand = brands.find(b => b.value === val);
              const newFields: any = { brandId: val };
              if (selectedBrand?.statementDescriptor) {
                newFields.statementDescriptor = selectedBrand.statementDescriptor;
              }
              setForm({ ...form, ...newFields });
            }}
            options={brands}
            placeholder={t('fields.brandPlaceholder')}
            className="mt-1.5"
          />
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1 mt-2">{t('fields.brandDesc')}</p>
        </div>

        <div className="space-y-2" id="error-container-taxCategory">
          <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">
            {t('fields.taxCategory')} <span className="text-red-500">*</span>
          </label>
          <Select
            id="product-tax-category"
            value={form.taxCategory}
            onChange={(val) => {
              setForm({ ...form, taxCategory: val });
              clearError('taxCategory');
            }}
            options={[
              { label: t('fields.saas'), value: "saas" },
              { label: t('fields.digitalProducts'), value: "digital_products" },
              { label: t('fields.physicalProducts'), value: "physical_products" },
              { label: t('fields.service'), value: "service" },
            ]}
            className={`mt-1.5 ${errors.taxCategory ? 'border-red-500' : ''}`}
          />
          {errors.taxCategory && <p className="text-red-600 ml-1 mt-1  animate-in fade-in slide-in-from-top-1">{errors.taxCategory}</p>}
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1 mt-2">{t('fields.taxCategoryDesc')}</p>
        </div>
      </div>
    </Section>
  );
}
