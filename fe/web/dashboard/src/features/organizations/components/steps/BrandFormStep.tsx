import React from "react";
import { Upload, RefreshCw, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

export interface BrandFormData {
  name: string;
  websiteUrl: string;
  supportEmail: string;
  description: string;
  logoUrl: string;
}

interface BrandFormStepProps {
  formData: BrandFormData;
  onChange: (data: BrandFormData) => void;
  logoUploading: boolean;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const BrandFormStep: React.FC<BrandFormStepProps> = ({
  formData,
  onChange,
  logoUploading,
  onLogoUpload
}) => {
  const t = useTranslations("CreateEntityDrawer");

  return (
    <div className="space-y-6">
      {/* Brand Name */}
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {t("brandForm.name")} <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={e => onChange({ ...formData, name: e.target.value })}
          className="w-full mt-2 px-3.5 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-400 dark:focus:border-zinc-700 text-zinc-900 dark:text-zinc-200  placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
          placeholder={t("brandForm.namePlaceholder")}
        />
      </div>

      {/* Website URL */}
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {t("brandForm.websiteUrl")}
        </label>
        <div className="flex mt-2 items-stretch border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-transparent focus-within:ring-2 focus-within:ring-zinc-500/20 focus-within:border-zinc-400 dark:focus-within:border-zinc-700 transition-all">
          <div className="flex items-center px-4 bg-zinc-50 dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 select-none ">
            https://
          </div>
          <input
            type="text"
            value={formData.websiteUrl}
            onChange={e => onChange({ ...formData, websiteUrl: e.target.value })}
            className="flex-1 px-3.5 py-2.5 bg-transparent outline-none text-zinc-900 dark:text-zinc-200  placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            placeholder={t("brandForm.websiteUrlPlaceholder")}
          />
        </div>
      </div>

      {/* Support Email */}
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("brandForm.supportEmail")}</label>
        <input
          type="email"
          value={formData.supportEmail}
          onChange={e => onChange({ ...formData, supportEmail: e.target.value })}
          className="w-full mt-2 px-3.5 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-400 dark:focus:border-zinc-700 text-zinc-900 dark:text-zinc-200  placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
          placeholder={t("brandForm.supportEmailPlaceholder")}
        />
      </div>

      {/* Brand Description */}
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {t("brandForm.description")} <span className="text-red-500">*</span>
        </label>
        <textarea
          required
          value={formData.description}
          onChange={e => onChange({ ...formData, description: e.target.value })}
          rows={4}
          className="w-full mt-2 px-3.5 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-400 dark:focus:border-zinc-700 text-zinc-900 dark:text-zinc-200  placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none transition-all"
          placeholder={t("brandForm.descriptionPlaceholder")}
        />
      </div>

      {/* Brand Logo Upload Area */}
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("brandForm.logo")}</label>
        <div
          onClick={() => document.getElementById(`new-brand-logo-modal-upload`)?.click()}
          className="border mt-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 rounded-xl p-6 bg-zinc-50/50 dark:bg-[#09090b] flex flex-col items-center justify-center gap-3 text-center cursor-pointer transition-all group/upload relative overflow-hidden min-h-[160px]"
        >
          {logoUploading ? (
            <RefreshCw className="w-6 h-6 animate-spin text-zinc-400" />
          ) : formData.logoUrl ? (
            <>
              <img src={formData.logoUrl} alt={t("brandForm.logoUploaded")} className="w-24 h-24 rounded-xl object-cover border border-zinc-200 dark:border-zinc-800" />
              <div className="absolute top-2 right-2 flex gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange({ ...formData, logoUrl: "" });
                  }}
                  className="p-1.5 bg-red-500 hover:bg-red-600 rounded-lg text-zinc-200 transition-all  active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-10 h-10  rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 group-hover/upload:scale-110 transition-all">
                <Upload className="w-5 h-5 text-zinc-400" />
              </div>
              <div className="space-y-1">
                <p className=" text-zinc-900 dark:text-zinc-200">{t("brandForm.logoUpload")}</p>
                <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("brandForm.logoSpecs")}</p>
              </div>
            </>
          )}
          <input
            type="file"
            id="new-brand-logo-modal-upload"
            className="hidden"
            accept="image/*"
            onChange={onLogoUpload}
          />
        </div>
      </div>
    </div>
  );
};
