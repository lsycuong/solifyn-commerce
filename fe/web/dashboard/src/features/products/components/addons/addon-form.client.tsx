"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Loader2, UploadCloud, X } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { toast } from "sonner";
import { getCurrencySymbol, CURRENCIES } from "@/lib/currencies";
import { Select } from "@/components/ui/Select";
import { useTranslations } from "next-intl";

interface AddonFormProps {
  mode: "create" | "edit";
  addonProductId?: string;
}

const currencyOptions = CURRENCIES.map((c) => ({
  value: c.code,
  label: c.label,
}));

export default function AddonForm({ mode, addonProductId }: AddonFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const duplicateFrom = searchParams.get("duplicateFrom");
  const isEdit = mode === "edit";

  const t = useTranslations('addons');
  const tProd = useTranslations('products');

  const taxOptions = [
    { value: "digital_products", label: tProd('fields.digitalProducts') },
    { value: "saas", label: tProd('fields.saas') },
    { value: "physical_products", label: tProd('fields.physicalProducts') },
    { value: "service", label: tProd('fields.service') },
  ];

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [taxCategory, setTaxCategory] = useState("digital_products");
  const [imageUrl, setImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (field: string) => {
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleNameChange = (val: string) => {
    setName(val);
    clearError("name");
  };

  const handleDescriptionChange = (val: string) => {
    setDescription(val);
    clearError("description");
  };

  const handlePriceChange = (val: string) => {
    setPrice(val);
    const parsed = parseFloat(val);
    if (val !== "" && (isNaN(parsed) || parsed < 1)) {
      setErrors((prev) => ({ ...prev, price: t('form.priceRequired') }));
    } else {
      clearError("price");
    }
  };

  useEffect(() => {
    async function loadData() {
      const sourceId = isEdit ? addonProductId : duplicateFrom;
      if (!sourceId) return;
      setLoading(true);
      try {
        const data = await apiFetch(`/products/${sourceId}`);
        setName(isEdit ? (data.name || "") : (data.name ? `${data.name} (Copy)` : ""));
        setDescription(data.description || "");
        setPrice(data.price ? data.price.toString() : "");
        setCurrency(data.currency || "USD");
        setTaxCategory(data.taxCategory || "digital_products");
        setImageUrl(data.imageUrl || "");
      } catch {
        toast.error("Failed to load addon details.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [mode, addonProductId, duplicateFrom, isEdit]);

  const uploadFile = async (file: File) => {
    if (file.size > 3 * 1024 * 1024) { toast.error("Image must be under 3MB."); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const data = await apiFetch("/upload", { method: "POST", body: fd });
      if (data?.url) {
        setImageUrl(data.url);
        clearError("imageUrl");
        toast.success("Image uploaded.");
      }
    } catch { toast.error("Upload failed."); }
    finally { setUploading(false); }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) uploadFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) uploadFile(f);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = t('form.nameRequired');
    } else if (name.length > 15) {
      newErrors.name = t('form.nameMaxLength');
    }
    if (!description.trim()) {
      newErrors.description = t('form.descRequired');
    } else if (description.length > 100) {
      newErrors.description = t('form.descMaxLength');
    }
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) < 1) {
      newErrors.price = t('form.priceRequired');
    }
    if (!imageUrl) {
      newErrors.imageUrl = t('form.imageRequired');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error(t('form.fillRequired'));
      return;
    }

    setSaving(true);
    try {
      const body = { name, description, price: parseFloat(price), currency, taxCategory, imageUrl, pricingType: "addon", isListed: false };
      if (isEdit) {
        await apiFetch(`/products/${addonProductId}`, { method: "PATCH", body: JSON.stringify(body) });
        toast.success(t('form.updateSuccess'));
      } else {
        await apiFetch("/products", { method: "POST", body: JSON.stringify(body) });
        toast.success(t('form.createSuccess'));
      }
      router.push("/products/addons");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to save add-on.");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  const imgSrc = imageUrl
    ? (imageUrl.startsWith("http") ? imageUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${imageUrl}`)
    : null;

  return (
    <div className="max-w-7xl mx-auto pb-24 pt-8 px-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-3">
          <BackButton
            fallbackUrl="/products/addons"
            className="w-9 h-9 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-700 dark:text-zinc-300 bg-white dark:bg-[#111] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all flex items-center justify-center shrink-0"
          />
          <div>
            <h1 className="text-xl font-semibold text-zinc-950 dark:text-zinc-200 tracking-tight">
              {isEdit ? t('editAddon') : t('newAddon')}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 dark:text-zinc-455 mt-0.5">
              {isEdit ? t('editAddonDesc') : t('newAddonDesc')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            form="addon-form"
            type="submit"
            disabled={saving || uploading}
            className="h-9 px-4 text-sm font-medium bg-zinc-900 dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isEdit ? (saving ? t('form.saving') : t('form.saveChanges')) : (saving ? t('form.creating') : t('form.create'))}
          </button>
        </div>
      </div>

      <form id="addon-form" onSubmit={handleSave} className="space-y-6">

        {/* ── Row 1: Name + Description ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="block text-sm text-zinc-900 dark:text-zinc-200">
              {t('form.nameLabel')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder={t('form.namePlaceholder')}
              value={name}
              maxLength={15}
              onChange={(e) => handleNameChange(e.target.value)}
              className={`w-full px-4 py-2.5 bg-transparent border ${errors.name ? 'border-red-500 focus:ring-red-500/10' : 'border-zinc-200 dark:border-zinc-800 focus:ring-zinc-500/10'} rounded-lg outline-none focus:ring-1 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  text-sm`}
            />
            {errors.name && (
              <p className="text-xs text-red-500 animate-in fade-in slide-in-from-top-1">
                {errors.name}
              </p>
            )}
            <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">
              {t('form.nameDesc')} ({name.length}/15)
            </p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-sm text-zinc-900 dark:text-zinc-200">
              {t('form.descLabel')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder={t('form.descPlaceholder')}
              value={description}
              maxLength={100}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              className={`w-full px-4 py-2.5 bg-transparent border ${errors.description ? 'border-red-500 focus:ring-red-500/10' : 'border-zinc-200 dark:border-zinc-800 focus:ring-zinc-500/10'} rounded-lg outline-none focus:ring-1 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  text-sm`}
            />
            {errors.description && (
              <p className="text-xs text-red-500 animate-in fade-in slide-in-from-top-1">
                {errors.description}
              </p>
            )}
            <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">
              {t('form.descDesc')} ({description.length}/100)
            </p>
          </div>
        </div>

        {/* ── Row 2: Price + Tax Category ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Price */}
          <div className="space-y-1.5">
            <label className="block text-sm text-zinc-900 dark:text-zinc-200">
              {t('form.priceLabel')} <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1 group">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="10.99"
                  value={price}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  className={`w-full pl-4 pr-16 py-2.5 bg-transparent border ${errors.price ? 'border-red-500 focus:ring-red-500/10' : 'border-zinc-200 dark:border-zinc-800 focus:ring-zinc-500/10'} rounded-lg outline-none focus:ring-1 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  text-sm`}
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-zinc-950 dark:group-focus-within:text-zinc-200 transition-colors">
                  <span className="text-sm">
                    {getCurrencySymbol(currency)}
                  </span>
                </div>
              </div>
              <div className="w-44">
                <Select
                  value={currency}
                  onChange={(val) => setCurrency(val)}
                  options={currencyOptions}
                  disabled={false}
                />
              </div>
            </div>
            {errors.price && (
              <p className="text-xs text-red-500 animate-in fade-in slide-in-from-top-1">
                {errors.price}
              </p>
            )}
            <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">{t('form.priceDesc')}</p>
          </div>

          {/* Tax Category */}
          <div className="space-y-1.5">
            <label className="block text-sm text-zinc-900 dark:text-zinc-200">
              {t('form.taxLabel')} <span className="text-red-500">*</span>
            </label>
            <Select
              value={taxCategory}
              onChange={(val) => setTaxCategory(val)}
              options={taxOptions}
              disabled={false}
              searchable={false}
            />
            <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">{t('form.taxDesc')}</p>
          </div>
        </div>

        {/* ── Row 3: Image Upload ── */}
        <div className="space-y-1.5">
          <label className="block text-sm text-zinc-900 dark:text-zinc-200">
            {t('form.imageLabel')} <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
          />

          {imgSrc ? (
            <div className="relative group w-full max-w-sm rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
              <img src={imgSrc} alt="Preview" className="w-full h-44 object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 duration-200 px-3.5 py-1.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 text-xs font-medium rounded-lg shadow-lg"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={() => { setImageUrl(""); setErrors((prev) => ({ ...prev, imageUrl: t('form.imageRequired') })); }}
                  className="opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 duration-200 p-1.5 bg-red-500 text-zinc-200 rounded-lg shadow-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {uploading && (
                <div className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-zinc-900 dark:text-zinc-200" />
                </div>
              )}
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                cursor-pointer border-2 border-dashed rounded-xl transition-all duration-200 py-10 text-center
                ${isDragging
                  ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-800/30"
                  : errors.imageUrl
                    ? "border-red-500 hover:border-red-600 bg-red-500/5 dark:bg-red-500/5"
                    : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                }
              `}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Uploading...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <UploadCloud className={`w-7 h-7 ${errors.imageUrl ? "text-red-400" : "text-zinc-400"}`} />
                  <p className="text-sm text-zinc-650 dark:text-zinc-405">
                    <span className={`font-medium ${errors.imageUrl ? "text-red-600 dark:text-red-455" : "text-zinc-900 dark:text-zinc-200"}`}>{tProd('fields.clickToUpload')}</span> or drag and drop
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">PNG, JPG or WebP (Max. 3MB)</p>
                </div>
              )}
            </div>
          )}
          {errors.imageUrl && (
            <p className="text-xs text-red-500 animate-in fade-in slide-in-from-top-1">
              {errors.imageUrl}
            </p>
          )}
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">
            {t('form.imageDesc')}
          </p>
        </div>

      </form>
    </div>
  );
}
