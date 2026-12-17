"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  HelpCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/ui/BackButton";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useUser } from "@/context/UserContext";
import { CURRENCIES, getCurrencyDivisor } from "@/lib/currencies";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// New sub-components
import { ProductDetailsSection } from "./product-details-section.client";
import { PricingSection } from "./product-pricing-section.client";
import { MediaDescriptionSection } from "./product-media-description-section.client";
import { EntitlementsSection } from "./product-entitlements-section.client";
import { AdvancedSettingsSection } from "./product-advanced-settings-section.client";
import { CustomFieldsSection } from "./product-custom-fields-section.client";

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initialData?: any;
}

const unitToDays = {
  days: 1,
  weeks: 7,
  months: 30,
  years: 365
};

function valueUnitToDays(value: string | number, unit: string) {
  const v = parseInt(value.toString()) || 0;
  return v * (unitToDays[unit as keyof typeof unitToDays] || 1);
}

function daysToValueUnit(totalDays: number | null) {
  if (!totalDays) return { value: "", unit: "months" };

  if (totalDays % 365 === 0) return { value: (totalDays / 365).toString(), unit: "years" };
  if (totalDays % 30 === 0) return { value: (totalDays / 30).toString(), unit: "months" };
  if (totalDays % 7 === 0) return { value: (totalDays / 7).toString(), unit: "weeks" };
  return { value: totalDays.toString(), unit: "days" };
}

const mapDataToForm = (data: any, mode: string) => ({
  id: data.whopId || data.id || "",
  name: mode === "edit" ? (data.name || "") : `${data.name} (Copy)`,
  taxCategory: data.taxCategory || "saas",
  currency: data.currency || "USD",
  description: data.description || "",
  imageUrl: data.imageUrl || "",
  pricingType: data.pricingType || "SINGLE_PAYMENT",
  price: data.price ? data.price.toString() : "",
  discount: data.discount ? data.discount.toString() : "",
  billingPeriodValue: data.billingPeriod ? daysToValueUnit(data.billingPeriod).value : "1",
  billingPeriodUnit: data.billingPeriod ? daysToValueUnit(data.billingPeriod).unit : "months",
  trialPeriodDays: data.trialPeriodDays ? data.trialPeriodDays.toString() : "0",
  subscriptionPeriodValue: data.expirationDays ? daysToValueUnit(data.expirationDays).value : "12",
  subscriptionPeriodUnit: data.expirationDays ? daysToValueUnit(data.expirationDays).unit : "years",
  brandId: data.brandId || "",
  statementDescriptor: data.statementDescriptor || "",
  payWhatYouWant: !!data.payWhatYouWant,
  suggestedPrice: data.suggestedPrice ? data.suggestedPrice.toString() : "",
  metadata: data.metadata ? (Object.entries(data.metadata).map(([k, v]) => ({ key: k, value: v as string }))) : [],
  hasLicenseKey: !!data.hasLicenseKey,
  hasDigitalDelivery: !!data.hasDigitalDelivery,
  hasGithubAccess: !!data.hasGithubAccess,
  githubRepo: data.githubRepo || "",
  githubPermission: data.githubPermission || "pull",
  hasDiscordAccess: !!data.hasDiscordAccess,
  discordGuildId: data.discordGuildId || "",
  discordRoleId: data.discordRoleId || "",
  hasFramerAccess: !!data.hasFramerAccess,
  framerTemplateId: data.framerTemplateId || "",
  framerEntitlementName: (data.metadata?.framerEntitlementName) || (data.customFields?.framerEntitlementName) || "",
  isTaxInclusive: !!data.isTaxInclusive,
  fileUrl: data.fileUrl || "",
  digitalLink: data.digitalLink || "",
  downloadLimit: data.defaultDownloadLimit ? data.defaultDownloadLimit.toString() : "",
  expiryValue: data.defaultExpiryHours ? data.defaultExpiryHours.toString() : "",
  expiryUnit: data.defaultExpiryUnit || "months",
  instructions: data.instructions || "",
  activationLimit: data.activationLimit || "",
  activationMessage: data.activationMessage || "",
  files: data.productFiles ? data.productFiles.map((pf: any) => pf.file) : [],
  fileIds: data.productFiles ? data.productFiles.map((pf: any) => pf.fileId) : [],
  licenseKey: data.licenseKey || "",
  merchant_id: data.merchant_id || "",
  customFields: data.customFields || [],
  stock: data.stock !== undefined ? data.stock : null,
  productMeters: data.productMeters || [],
  isListed: data.isListed !== undefined ? data.isListed : true,
  addons: data.addons || [],
  isFree: !!data.isFree,
});

export default function ProductForm({ mode, productId, initialData }: ProductFormProps) {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const duplicateFrom = searchParams.get("duplicateFrom");
  const t = useTranslations('products');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode === "edit" && !initialData);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fetchInProgress = useRef(false);

  const [form, setForm] = useState(() => {
    if (initialData) return mapDataToForm(initialData, mode);
    return {
      name: "",
      taxCategory: "saas",
      currency: "USD",
      description: "",
      imageUrl: "",
      pricingType: "one_time",
      price: "",
      discount: "",
      billingPeriodValue: "1",
      billingPeriodUnit: "months",
      trialPeriodDays: "0",
      subscriptionPeriodValue: "10",
      subscriptionPeriodUnit: "years",
      brandId: "",
      statementDescriptor: "",
      payWhatYouWant: false,
      suggestedPrice: "",
      metadata: [] as { key: string; value: string }[],
      hasLicenseKey: false,
      hasDigitalDelivery: false,
      hasGithubAccess: false,
      githubRepo: "",
      githubPermission: "pull",
      hasDiscordAccess: false,
      discordGuildId: "",
      discordRoleId: "",
      hasFramerAccess: false,
      framerTemplateId: "",
      framerEntitlementName: "",
      isTaxInclusive: false,
      fileUrl: "",
      digitalLink: "",
      downloadLimit: "",
      expiryValue: "",
      expiryUnit: "months",
      instructions: "",
      activationLimit: "",
      activationMessage: "",
      files: [] as { name: string; size: number; url: string }[],
      fileIds: [] as string[],
      licenseKey: "",
      merchant_id: "",
      customFields: [] as any[],
      stock: null as number | null,
      productMeters: [] as any[],
      isListed: true,
      addons: [] as any[],
      isFree: false,
    };
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [brands, setBrands] = useState<{ label: string; value: string; statementDescriptor?: string }[]>([]);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    if (initialData) {
      return {
        details: true,
        pricing: true,
        media: !!initialData.imageUrl || !!initialData.description,
        entitlements: !!initialData.hasLicenseKey || !!initialData.hasDigitalDelivery || !!initialData.hasGithubAccess || !!initialData.hasDiscordAccess || !!initialData.hasFramerAccess,
        customFields: initialData.customFields && initialData.customFields.length > 0,
        advanced: !!initialData.payWhatYouWant || !!initialData.isTaxInclusive || (initialData.metadata && Object.keys(initialData.metadata).length > 0)
      };
    }
    return {
      details: true,
      pricing: true,
      media: false,
      entitlements: false,
      customFields: false,
      advanced: false
    };
  });
  const [showTaxConfirm, setShowTaxConfirm] = useState(false);
  const [showPayConfirm, setShowPayConfirm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currencies, setCurrencies] = useState<{ label: string; value: string }[]>(
    CURRENCIES.map(c => ({ label: c.label, value: c.code }))
  );

  // Initial data fetch (currencies, categories, merchant settings)
  useEffect(() => {
    if (form.pricingType !== "SINGLE_PAYMENT" && form.payWhatYouWant) {
      setForm(prev => ({ ...prev, payWhatYouWant: false }));
    }
  }, [form.pricingType]);

  useEffect(() => {
    const fetchBaseData = async () => {
      try {
        const [currenciesData, merchantData, brandsData] = await Promise.all([
          apiFetch("/checkout/supported-currencies"),
          apiFetch("/user/settings"),
          apiFetch("/user/brands")
        ]);

        if (currenciesData && Array.isArray(currenciesData)) {
          setCurrencies(currenciesData);
        }

        if (merchantData?.defaultCurrency && mode === "create") {
          setForm(prev => ({ ...prev, currency: merchantData.defaultCurrency }));
        }

        if (brandsData && Array.isArray(brandsData)) {
          const brandOptions = brandsData.map((b: any) => ({
            label: b.name,
            value: b.id,
            statementDescriptor: b.statementDescriptor || ""
          }));
          setBrands(brandOptions);

          if (mode === "create" && brandOptions.length > 0) {
            setForm(prev => ({
              ...prev,
              brandId: brandOptions[0].value,
              statementDescriptor: brandOptions[0].statementDescriptor || ""
            }));
          }
        }
      } catch (error) {
        console.error("Failed to fetch base data:", error);
      }
    };
    fetchBaseData();
  }, [mode]);

  // Fetch product data for Edit or Duplicate mode (only if initialData is not provided)
  useEffect(() => {
    if (initialData) return;

    const sourceId = mode === "edit" ? productId : duplicateFrom;
    if (sourceId && !userLoading && user) {
      const fetchProduct = async () => {
        if (fetchInProgress.current) return;
        fetchInProgress.current = true;
        try {
          const data = await apiFetch(`/products/${sourceId}`);
          setForm(mapDataToForm(data, mode));

          // Automatically open sections that contain data
          setOpenSections({
            details: true,
            pricing: true,
            media: !!data.imageUrl || !!data.description,
            entitlements: !!data.hasLicenseKey || !!data.hasDigitalDelivery || !!data.hasGithubAccess || !!data.hasDiscordAccess || !!data.hasFramerAccess,
            customFields: data.customFields && data.customFields.length > 0,
            advanced: !!data.payWhatYouWant || !!data.isTaxInclusive || (data.metadata && Object.keys(data.metadata).length > 0)
          });
        } catch (error) {
          console.error("Failed to fetch product:", error);
        } finally {
          setFetching(false);
          fetchInProgress.current = false;
        }
      };
      fetchProduct();
    }
  }, [mode, productId, duplicateFrom, user, userLoading, initialData]);

  // Sync merchant_id if needed
  useEffect(() => {
    if (user?.id && !form.merchant_id && !fetching) {
      setForm(prev => ({ ...prev, merchant_id: user.id }));
    }
  }, [user, form.merchant_id, fetching]);

  // Automatically open entitlements section if returning from GitHub connection
  useEffect(() => {
    if (searchParams.get("github_success") === "true") {
      // If loaded inside a popup, notify parent and close self
      if (typeof window !== "undefined" && window.opener) {
        window.opener.postMessage({ type: "GITHUB_CONNECTED" }, "*");
        window.close();
        return;
      }
      // Otherwise (normal tab fallback), just expand the section
      setOpenSections(prev => ({ ...prev, entitlements: true }));
    }
  }, [searchParams]);

  // Automatically open entitlements section if returning from Discord connection
  useEffect(() => {
    if (searchParams.get("discord_success") === "true") {
      // If loaded inside a popup, notify parent and close self
      if (typeof window !== "undefined" && window.opener) {
        window.opener.postMessage({ type: "DISCORD_CONNECTED" }, "*");
        window.close();
        return;
      }
      // Otherwise (normal tab fallback), just expand the section
      setOpenSections(prev => ({ ...prev, entitlements: true }));
    }
  }, [searchParams]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, imageUrl: t('errors.fileTooLarge') }));
      return;
    }

    setUploading(true);
    setErrors(prev => ({ ...prev, imageUrl: "" }));
    const formData = new FormData();
    formData.append("file", file);

    try {
      const data = await apiFetch("/upload", {
        method: "POST",
        body: formData,
      });
      setForm({ ...form, imageUrl: data.url });
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (files: FileList | File[]) => {
    setUploading(true);
    const uploadedFiles: { id?: string; name: string; size: number; url: string }[] = [];
    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

    try {
      const fileArray = Array.from(files);
      for (const file of fileArray) {
        if (file.size > 10 * 1024 * 1024) continue;

        const formData = new FormData();
        formData.append("file", file);

        const data = await apiFetch("/upload", {
          method: "POST",
          body: formData,
        });

        if (data && data.url) {
          // Save to our database library
          const dbFile = await apiFetch("/digital-files", {
            method: "POST",
            body: {
              name: file.name,
              size: file.size,
              url: data.url,
              type: file.type
            }
          });

          uploadedFiles.push(dbFile);
        }
      }
      setForm(prev => ({
        ...prev,
        files: [...prev.files, ...uploadedFiles].slice(0, 10),
        fileIds: [...(prev.fileIds || []), ...uploadedFiles.map(f => f.id).filter((id): id is string => !!id)].slice(0, 10)
      }));
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const setError = (field: string, message: string) => {
    setErrors(prev => ({ ...prev, [field]: message }));
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);

    // Validation
    const newErrors: Record<string, string> = {};
    if (!form.name?.trim()) newErrors.name = t('errors.nameRequired');
    if (!form.taxCategory) newErrors.taxCategory = t('errors.taxCategoryRequired');

    // Price validation: minimum 1
    const priceVal = parseFloat(form.price);
    if (!form.isFree && (isNaN(priceVal) || priceVal < 1)) {
      newErrors.price = t('errors.minPrice');
    }

    if (form.pricingType === 'renewal' || form.pricingType === 'usage_based' || form.pricingType === 'Subscription') {
      if (!form.billingPeriodValue || parseInt(form.billingPeriodValue) <= 0) {
        newErrors.billingPeriodValue = t('errors.required');
      }
    }

    if (form.pricingType === 'usage_based') {
      if (!form.productMeters || form.productMeters.length === 0) {
        newErrors.productMeters = t('errors.metersRequired');
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);

      // Get the first error key and its corresponding element
      const firstErrorKey = Object.keys(newErrors)[0];

      // Map form keys to input IDs if they differ
      const idMap: Record<string, string> = {
        name: 'product-name',
        price: 'product-price',
        taxCategory: 'product-tax-category',
        billingPeriodValue: 'billing-period-value',
        subscriptionPeriodValue: 'subscription-period-value',
        productMeters: 'product-meters-container'
      };

      // Auto-expand the section containing the error
      if (['name', 'taxCategory', 'brandId'].includes(firstErrorKey)) {
        setOpenSections(prev => ({ ...prev, details: true }));
      } else if (['price', 'billingPeriodValue', 'subscriptionPeriodValue', 'productMeters'].includes(firstErrorKey)) {
        setOpenSections(prev => ({ ...prev, pricing: true }));
      }

      const targetId = idMap[firstErrorKey] || `error-${firstErrorKey}`;

      // Use a longer delay and multiple attempts to ensure smooth scroll after accordion opens
      setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Focus after a bit more delay to prevent "jumping"
          setTimeout(() => {
            element.focus({ preventScroll: true });
          }, 400);
        }
      }, 200);
      return;
    }

    setErrors({});

    try {
      const url = mode === "create" ? "/products" : `/products/${productId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      // Convert metadata array to object
      const metadataObj = form.metadata.reduce((acc, curr) => {
        if (curr.key.trim()) acc[curr.key.trim()] = curr.value;
        return acc;
      }, {} as Record<string, any>);

      await apiFetch(url, {
        method,
        body: JSON.stringify({
          // --- DTO-allowed fields only (no UI-only helper fields) ---
          name: form.name,
          description: form.description || undefined,
          price: parseFloat(form.price) || 0,
          currency: form.currency,
          imageUrl: form.imageUrl || undefined,
          taxCategory: form.taxCategory,
          pricingType: form.pricingType,
          discount: form.discount ? parseFloat(form.discount) : 0,
          hasLicenseKey: !!form.hasLicenseKey,
          hasDigitalDelivery: !!form.hasDigitalDelivery,
          hasGithubAccess: !!form.hasGithubAccess,
          githubRepo: form.githubRepo || undefined,
          githubPermission: form.githubPermission || undefined,
          hasDiscordAccess: !!form.hasDiscordAccess,
          discordGuildId: form.discordGuildId || undefined,
          discordRoleId: form.discordRoleId || undefined,
          hasFramerAccess: !!form.hasFramerAccess,
          framerTemplateId: form.framerTemplateId || undefined,
          isTaxInclusive: !!form.isTaxInclusive,
          digitalLink: form.digitalLink || undefined,
          instructions: form.instructions || undefined,
          activationLimit: form.activationLimit ? parseInt(form.activationLimit.toString(), 10) : null,
          activationMessage: form.activationMessage || undefined,
          expiryValue: form.expiryValue || undefined,
          expiryUnit: form.expiryUnit || undefined,
          brandId: form.brandId || null,
          billingPeriod: (form.pricingType === 'renewal' || form.pricingType === 'usage_based')
            ? valueUnitToDays(form.billingPeriodValue, form.billingPeriodUnit)
            : null,
          trialPeriodDays: (form.pricingType === 'renewal' || form.pricingType === 'usage_based') ? parseInt(form.trialPeriodDays) : null,
          expirationDays: null,
          statementDescriptor: form.statementDescriptor || undefined,
          payWhatYouWant: !!form.payWhatYouWant,
          metadata: {
            ...metadataObj,
            framerEntitlementName: form.framerEntitlementName || undefined,
          },
          addons: form.addons || [],
          customFields: (form.customFields || []).filter((f: any) => f.name?.trim()),
          stock: form.stock,
          isListed: form.isListed,
          fileIds: form.fileIds || [],
          productMeters: form.productMeters || [],
          licenseKey: form.licenseKey || undefined,
          isFree: !!form.isFree,
        })
      });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      router.refresh();
      router.push("/products");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to save product.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-600 dark:text-zinc-300" />
      </div>
    );
  }

  const isCreate = mode === "create";

  return (
    <div className="max-w-8xl mx-auto pb-32 pt-6 ">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div className="flex items-center gap-3">
          <BackButton
            fallbackUrl="/products"
            className="w-10 h-10 rounded-lg bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all shrink-0"
          />
          <div className="space-y-1">
            <h1 className="text-xl text-zinc-950 dark:text-zinc-200 tracking-tighter">
              {isCreate ? t('title.add') : t('title.edit')}
            </h1>
            <p className=" text-zinc-650 dark:text-zinc-400 text-sm">
              {t('sections.detailsDesc')}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-4 w-full sm:w-auto">
          <a href="#" className="hidden sm:flex items-center gap-2 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200  transition-colors">
            <HelpCircle className="w-4 h-4" />
            {t('documentation')}
          </a>
          <button
            onClick={() => handleSave()}
            disabled={loading || uploading}
            className="px-3 py-2 bg-[#111]  dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-300 text-zinc-200 dark:text-black rounded-md  transition-all active:scale-95 shadow-xl shadow-zinc-500/10 disabled:opacity-50 flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isCreate
              ? (loading ? t('actions.creating') : t('actions.add'))
              : (loading ? t('actions.saving') : t('actions.save'))
            }
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10">
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="lg:col-span-1 space-y-8">
          <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl">

            <ProductDetailsSection
              form={form}
              setForm={setForm}
              brands={brands}
              isOpen={openSections.details}
              onToggle={() => setOpenSections({ ...openSections, details: !openSections.details })}
              errors={errors}
              clearError={clearError}
              t={t}
            />

            <PricingSection
              form={form}
              setForm={setForm}
              isOpen={openSections.pricing}
              onToggle={() => setOpenSections({ ...openSections, pricing: !openSections.pricing })}
              currencies={currencies}
              currency={form.currency}
              errors={errors}
              clearError={clearError}
              setError={setError}
              t={t}
              mode={mode}
            />

            <MediaDescriptionSection
              form={form}
              setForm={setForm}
              isOpen={openSections.media}
              onToggle={() => setOpenSections({ ...openSections, media: !openSections.media })}
              fileInputRef={fileInputRef}
              handleImageUpload={handleImageUpload}
              uploading={uploading}
              errors={errors}
              t={t}
            />

            <EntitlementsSection
              form={form}
              setForm={setForm}
              isOpen={openSections.entitlements}
              onToggle={() => setOpenSections({ ...openSections, entitlements: !openSections.entitlements })}
              handleFileUpload={handleFileUpload}
              uploading={uploading}
              t={t}
            />

            <CustomFieldsSection
              form={form}
              setForm={setForm}
              isOpen={openSections.customFields}
              onToggle={() => setOpenSections({ ...openSections, customFields: !openSections.customFields })}
              t={t}
            />

            <AdvancedSettingsSection
              form={form}
              setForm={setForm}
              isOpen={openSections.advanced}
              onToggle={() => setOpenSections({ ...openSections, advanced: !openSections.advanced })}
              onTaxToggle={() => setShowTaxConfirm(true)}
              onPayToggle={() => setShowPayConfirm(true)}
              t={t}
            />

          </div>

          <div className="pt-3 flex items-center justify-end gap-4">
            <Link
              href="/products"
              className="px-6 py-2.5  text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-200 transition-colors"
            >
              {t('actions.cancel')}
            </Link>
            <button
              type="submit"
              disabled={loading || uploading}
              className="px-3 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg   hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isCreate
                ? (loading ? t('actions.creating') : t('actions.add'))
                : (loading ? t('actions.saving') : t('actions.save'))
              }
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={showTaxConfirm}
        onClose={() => setShowTaxConfirm(false)}
        onConfirm={() => {
          setForm({ ...form, isTaxInclusive: !form.isTaxInclusive });
          setShowTaxConfirm(false);
        }}
        title={t('messages.changeTaxModel')}
        description={t('messages.changeTaxModelDesc', { action: form.isTaxInclusive ? t('messages.disable').toLowerCase() : t('messages.enable').toLowerCase() })}
        confirmText={form.isTaxInclusive ? t('messages.disable') : t('messages.enable')}
      />

      <ConfirmModal
        isOpen={showPayConfirm}
        onClose={() => setShowPayConfirm(false)}
        onConfirm={() => {
          setForm({ ...form, payWhatYouWant: !form.payWhatYouWant });
          setShowPayConfirm(false);
        }}
        title={t('messages.changePricingModel')}
        description={t('messages.changePricingModelDesc', { action: form.payWhatYouWant ? t('messages.disable').toLowerCase() : t('messages.enable').toLowerCase() })}
        confirmText={form.payWhatYouWant ? t('messages.disable') : t('messages.enable')}
      />


    </div>
  );
}
