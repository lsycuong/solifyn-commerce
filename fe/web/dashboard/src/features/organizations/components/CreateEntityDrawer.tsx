import React, { useState, useEffect } from "react";
import { SideModal } from "@/components/ui/SideModal";
import { RefreshCw } from "lucide-react";
import { apiFetch, getActiveSession } from "@/lib/api";
import { Toast } from "@/components/ui/Toast";
import { useTranslations } from "next-intl";

// Import steps
import { EntitySelectionStep } from "./steps/EntitySelectionStep";
import { BusinessFormStep, BusinessFormData } from "./steps/BusinessFormStep";
import { BrandFormStep, BrandFormData } from "./steps/BrandFormStep";

export interface CreateEntityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORIES = ["SaaS/AI or Digital products", "Physical products", "Edtech", "Service", "Financial Service", "Gaming", "Others"];

export const CreateEntityDrawer: React.FC<CreateEntityDrawerProps> = ({ isOpen, onClose, onSuccess }) => {
  const t = useTranslations("CreateEntityDrawer");
  const [step, setStep] = useState<"selection" | "business-form" | "brand-form">("selection");
  const [loading, setLoading] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);

  const [businessForm, setBusinessForm] = useState<BusinessFormData>({
    title: "",
    websiteUrl: "",
    country: "",
    category: "Digital products"
  });

  const [brandForm, setBrandForm] = useState<BrandFormData>({
    name: "",
    websiteUrl: "",
    supportEmail: "",
    description: "",
    logoUrl: ""
  });

  useEffect(() => {
    if (isOpen) {
      setStep("selection");
      setError(null);
      setBusinessForm({
        title: "",
        websiteUrl: "",
        country: "",
        category: "Digital products"
      });
      setBrandForm({
        name: "",
        websiteUrl: "",
        supportEmail: "",
        description: "",
        logoUrl: ""
      });
    }
  }, [isOpen]);

  const handleCreateBusiness = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!businessForm.title.trim()) {
      setError(t("businessForm.nameRequired"));
      return;
    }
    if (!businessForm.country) {
      setError(t("businessForm.countryRequired"));
      return;
    }

    setLoading(true);
    setError(null);

    let finalWebsiteUrl: string | undefined = undefined;
    if (businessForm.websiteUrl && businessForm.websiteUrl.trim()) {
      finalWebsiteUrl = businessForm.websiteUrl.trim();
      if (!finalWebsiteUrl.startsWith("http://") && !finalWebsiteUrl.startsWith("https://")) {
        finalWebsiteUrl = `https://${finalWebsiteUrl}`;
      }
    }

    try {
      const res = await apiFetch("/user/full-business", {
        method: "POST",
        body: {
          ...businessForm,
          websiteUrl: finalWebsiteUrl || undefined
        }
      });

      const newBusinessId = res.businessId || res.id || res.data?.id;
      if (typeof document !== 'undefined' && newBusinessId) {
        const getCookie = (name: string) => {
          const value = `; ${document.cookie}`;
          const parts = value.split(`; ${name}=`);
          if (parts.length === 2) return parts.pop()?.split(';').shift();
          return undefined;
        };
        const isLive = getCookie('solifyn_is_live') !== 'false';
        const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `${isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test'}=${newBusinessId}; path=/; max-age=31536000; SameSite=Lax${secure}`;
        document.cookie = `solifyn_active_business_id=${newBusinessId}; path=/; max-age=31536000; SameSite=Lax${secure}`;
      }

      onSuccess();
      onClose();

      const segments = window.location.pathname.split('/');
      const locale = (segments[1] === 'en' || segments[1] === 'vi') ? `/${segments[1]}` : '';
      window.location.href = `${locale}/get-started`;
    } catch (err: any) {
      console.error(err);
      setError(err.message || t("messages.businessError"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBrand = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!brandForm.name.trim()) {
      setError(t("brandForm.nameRequired"));
      return;
    }
    if (!brandForm.description.trim()) {
      setError(t("brandForm.descriptionRequired"));
      return;
    }

    setLoading(true);
    setError(null);

    let finalWebsiteUrl: string | undefined = undefined;
    if (brandForm.websiteUrl && brandForm.websiteUrl.trim()) {
      finalWebsiteUrl = brandForm.websiteUrl.trim();
      if (!finalWebsiteUrl.startsWith("http://") && !finalWebsiteUrl.startsWith("https://")) {
        finalWebsiteUrl = `https://${finalWebsiteUrl}`;
      }
    }

    try {
      await apiFetch("/user/brand", {
        method: "POST",
        body: {
          ...brandForm,
          websiteUrl: finalWebsiteUrl || undefined,
          supportEmail: brandForm.supportEmail?.trim() || undefined
        }
      });

      onSuccess();
      onClose();
      setShowToast(true);
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setError(err.message || t("messages.brandError"));
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError(t("messages.fileSizeError"));
      return;
    }

    setLogoUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const { apiUrl, token } = getActiveSession();

      const res = await fetch(`${apiUrl}/upload`, {
        method: "POST",
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
        body: formData
      });

      if (!res.ok) throw new Error(t("messages.uploadFailed"));
      const data = await res.json();

      const relativeUrl = data.url.startsWith("/") ? data.url : `/${data.url}`;
      const finalUrl = data.url.startsWith("http") ? data.url : `${apiUrl}${relativeUrl}`;

      setBrandForm(prev => ({
        ...prev,
        logoUrl: finalUrl
      }));
    } catch (uploadErr: any) {
      console.error(uploadErr);
      setError(uploadErr.message || t("messages.uploadError"));
    } finally {
      setLogoUploading(false);
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case "selection":
        return t("steps.selection");
      case "business-form":
        return t("steps.businessForm");
      case "brand-form":
        return t("steps.brandForm");
      default:
        return t("steps.default");
    }
  };

  return (
    <>
      <SideModal
        isOpen={isOpen}
        onClose={onClose}
        title={getStepTitle()}
      >
        <div className="p-3 space-y-6 flex-1 bg-white dark:bg-[#0a0a0a] overflow-visible">
          {error && (
            <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500  flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              {error}
            </div>
          )}

          {step === "selection" && (
            <EntitySelectionStep onSelect={(nextStep) => setStep(nextStep)} />
          )}

          {step === "business-form" && (
            <BusinessFormStep
              formData={businessForm}
              onChange={setBusinessForm}
              categories={CATEGORIES}
            />
          )}

          {step === "brand-form" && (
            <BrandFormStep
              formData={brandForm}
              onChange={setBrandForm}
              logoUploading={logoUploading}
              onLogoUpload={handleLogoUpload}
            />
          )}
          {step !== "selection" ? (
            <div className="flex items-center justify-end gap-3 w-full">
              <button
                type="button"
                onClick={() => setStep("selection")}
                className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200  dark:bg-[#18181b] dark:hover:bg-[#27272a] rounded-lg  text-zinc-700 dark:text-zinc-200 transition-all active:scale-[0.97]"
              >
                {t("actions.back")}
              </button>
              <button
                onClick={() => step === "business-form" ? handleCreateBusiness() : handleCreateBrand()}
                disabled={loading || logoUploading}
                className="px-3 py-2 bg-black hover:bg-zinc-900  dark:bg-zinc-200 dark:hover:bg-zinc-100 text-zinc-200 dark:text-black rounded-lg  transition-all flex items-center gap-1.5  disabled:opacity-50 active:scale-[0.97]"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : step === "business-form" ? (
                  t("actions.addBusiness")
                ) : (
                  t("actions.addBrand")
                )}
              </button>
            </div>
          ) : null}
        </div>
      </SideModal>
      <Toast
        isOpen={showToast}
        onClose={() => setShowToast(false)}
        message={t("messages.brandSuccess")}
        type="success"
      />
    </>
  );
};
