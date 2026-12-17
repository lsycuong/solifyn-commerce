import React, { useMemo } from "react";
import { Briefcase, MapPin, Tag } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { useTranslations } from "next-intl";
import { Country } from "country-state-city";

export interface BusinessFormData {
  title: string;
  websiteUrl: string;
  country: string;
  category: string;
}

interface BusinessFormStepProps {
  formData: BusinessFormData;
  onChange: (data: BusinessFormData) => void;
  categories: string[];
}

export const BusinessFormStep: React.FC<BusinessFormStepProps> = ({ formData, onChange, categories }) => {
  const t = useTranslations("CreateEntityDrawer");

  const countries = useMemo(() => {
    return Country.getAllCountries().map((c) => ({
      value: c.name,
      searchLabel: c.name,
      label: (
        <div className="flex items-center gap-2">
          <img src={`https://flagcdn.com/${c.isoCode.toLowerCase()}.svg`} alt={c.name} className="w-4.5 h-3 object-cover rounded-sm" />
          <span className="truncate">{c.name}</span>
        </div>
      )
    })).sort((a, b) => a.searchLabel.localeCompare(b.searchLabel));
  }, []);


  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case "SaaS/AI or Digital products":
        return t("categories.digital");
      case "Physical products":
        return t("categories.physical");
      case "Edtech":
        return t("categories.edtech");
      case "Service":
        return t("categories.service");
      case "Financial Service":
        return t("categories.financial");
      case "Gaming":
        return t("categories.gaming");
      case "Others":
        return t("categories.others");
      default:
        return cat;
    }
  };

  return (
    <div className="space-y-6 ">
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {t("businessForm.name")} <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            required
            placeholder={t("businessForm.namePlaceholder")}
            value={formData.title}
            onChange={e => onChange({ ...formData, title: e.target.value })}
            className="w-full mt-2 pl-4 pr-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-400 dark:focus:border-zinc-700 text-zinc-900 dark:text-zinc-200  placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
          />
        </div>
      </div>

      {/* Website URL */}
      <div className="space-y-2">
        <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {t("businessForm.websiteUrl")}
        </label>
        <div className="flex mt-2 items-stretch border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-transparent focus-within:ring-2 focus-within:ring-zinc-500/20 focus-within:border-zinc-400 dark:focus-within:border-zinc-700 transition-all">
          <div className="flex items-center px-4 border-r border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 select-none ">
            https://
          </div>
          <input
            type="text"
            value={formData.websiteUrl}
            onChange={e => onChange({ ...formData, websiteUrl: e.target.value })}
            className="flex-1 px-3.5 py-2.5 bg-transparent outline-none text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            placeholder={t("businessForm.websiteUrlPlaceholder")}
          />
        </div>
      </div>

      {/* Country & Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            {t("businessForm.country")} <span className="text-red-500">*</span>
          </label>
          <Select
            options={countries}
            value={formData.country}
            onChange={val => onChange({ ...formData, country: val })}
            placeholder={t("businessForm.countryPlaceholder")}
            prefixIcon={<MapPin className="w-4 h-4 text-zinc-500 dark:text-zinc-600" />}
            className="mt-2"
          />
        </div>

        <div className="space-y-2">
          <label className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            {t("businessForm.category")} <span className="text-red-500">*</span>
          </label>
          <Select
            options={categories.map(cat => ({ value: cat, label: getCategoryLabel(cat), searchLabel: getCategoryLabel(cat) }))}
            value={formData.category}
            onChange={val => onChange({ ...formData, category: val })}
            placeholder={t("businessForm.categoryPlaceholder")}
            prefixIcon={<Tag className="w-4 h-4 text-zinc-500 dark:text-zinc-600" />}
            className="mt-2"
          />
        </div>
      </div>
    </div>
  );
};

