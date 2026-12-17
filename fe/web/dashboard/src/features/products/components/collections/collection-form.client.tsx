"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { apiFetch, getActiveSession } from "@/lib/api";
import {
  Save, ArrowLeft, Loader2, Info
} from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useUser } from "@/context/UserContext";
import { CollectionDetailsSection } from "./collection-details-section.client";
import { ProductSelectionSection } from "./product-selection-section.client";

interface CollectionFormProps {
  mode: "create" | "edit";
  id?: string;
}

export default function CollectionForm({ mode, id }: CollectionFormProps) {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const duplicateFrom = searchParams.get("duplicateFrom");
  const t = useTranslations('Collections');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [fetching, setFetching] = useState(mode === "edit" || !!duplicateFrom);

  const [form, setForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
    products: [] as { id: string; quantity: number }[],
    merchant_id: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const fetchInProgress = useRef(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    details: true,
    products: true,
    media: false
  });

  const [showBrandError, setShowBrandError] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const uniqueBrands = useMemo(() => {
    const brandMap = new Map<string, string>();
    products.forEach(p => {
      const bId = p.brandId || "no_brand";
      const bName = p.brandRel?.name || "No Brand";
      if (!brandMap.has(bId)) {
        brandMap.set(bId, bName);
      }
    });
    return Array.from(brandMap.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

  useEffect(() => {
    if (uniqueBrands.length > 0 && !selectedBrand) {
      setSelectedBrand(uniqueBrands[0].id);
    }
  }, [uniqueBrands, selectedBrand]);

  useEffect(() => {
    const fetchBaseData = async () => {
      try {
        const [productsData] = await Promise.all([
          apiFetch("/products")
        ]);
        setProducts(productsData);
      } catch (error) {
        console.error(error);
      } finally {
        if (mode === "create") setLoading(false);
      }
    };
    fetchBaseData();
  }, [mode]);

  useEffect(() => {
    const sourceId = mode === "edit" ? id : duplicateFrom;
    if (sourceId && !userLoading && user) {
      const fetchCollection = async () => {
        if (fetchInProgress.current) return;
        fetchInProgress.current = true;
        try {
          const collection = await apiFetch(`/collections/${sourceId}`);
          setForm({
            name: mode === "edit" ? collection.name : `${collection.name} (Copy)`,
            description: collection.description || "",
            imageUrl: collection.imageUrl || "",
            products: collection.products.map((p: any) => ({
              id: p?.id,
              quantity: p?.quantity || 1,
            })).filter((p: any) => p.id),
            merchant_id: collection.merchant_id || ""
          });

        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
          setFetching(false);
          fetchInProgress.current = false;
        }
      };
      fetchCollection();
    }
  }, [mode, id, duplicateFrom, user, userLoading]);

  useEffect(() => {
    if (user?.id && !form.merchant_id && !loading) {
      setForm(prev => ({ ...prev, merchant_id: user.id }));
    }
  }, [user, form.merchant_id, loading]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const { apiUrl, token } = getActiveSession();

      const res = await fetch(`${apiUrl}/upload`, {
        method: "POST",
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
        body: formData,
        credentials: "include"
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setForm(prev => ({ ...prev, imageUrl: data.url }));
    } catch (error) {
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};
    if (!form.name) newErrors.name = t('fields.nameRequired') || "Name is required";
    if (form.products.length === 0) newErrors.products = t('messages.selectAtLeastOne');

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    setSaving(true);
    try {
      const url = mode === "create" ? "/collections" : `/collections/${id}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const { merchant_id, ...submitData } = form;
      await apiFetch(url, {
        method,
        body: JSON.stringify(submitData)
      });
      router.refresh();
      router.push("/products/collections");
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-600 dark:text-zinc-300" />
      </div>
    );
  }

  const isCreate = mode === "create";

  return (
    <div className="min-h-screen text-zinc-950 dark:text-zinc-200">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div className="flex items-center gap-5">
            <Link
              href="/products/collections"
              className="w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all  hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-xl  tracking-tight text-zinc-900 dark:text-zinc-200">
                  {isCreate ? t('createTitle') : t('editTitle')}
                </h1>

              </div>
              <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ">{t('sections.detailsDesc')}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 px-6 py-2.5 rounded-lg   hover:opacity-90 transition-all disabled:opacity-50 active:scale-95 tracking-wide"
            >
              {isCreate
                ? (saving ? t('actions.creating') : t('actions.create'))
                : (saving ? t('actions.saving') : t('actions.save'))
              }
            </button>
          </div>
        </header>

        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl shadow-zinc-200/20 dark:shadow-none">
            <CollectionDetailsSection
              form={form}
              setForm={setForm}
              isOpen={openSections.details}
              onToggle={() => setOpenSections({ ...openSections, details: !openSections.details })}
              t={t}
              fileInputRef={fileInputRef}
              handleUpload={handleUpload}
              uploading={uploading}
              errors={errors}
            />

            <ProductSelectionSection
              form={form}
              setForm={setForm}
              isOpen={openSections.products}
              onToggle={() => setOpenSections({ ...openSections, products: !openSections.products })}
              products={products}
              t={t}
              user={user}
              setShowBrandError={setShowBrandError}
              selectedBrand={selectedBrand}
              setSelectedBrand={setSelectedBrand}
              uniqueBrands={uniqueBrands}
              errors={errors}
            />
          </div>


        </div>
      </div>

      <ConfirmModal
        isOpen={showBrandError}
        onClose={() => setShowBrandError(false)}
        onConfirm={() => setShowBrandError(false)}
        title={t('errors.brandMismatch')}
        description={t('errors.brandMismatchDesc')}
        confirmText={t('errors.understand')}
      />
    </div>
  );
}
