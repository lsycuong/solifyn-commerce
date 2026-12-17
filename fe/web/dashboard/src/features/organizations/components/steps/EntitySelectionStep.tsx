import React from "react";
import { Monitor, Store } from "lucide-react";
import { useTranslations } from "next-intl";

interface EntitySelectionStepProps {
  onSelect: (step: "business-form" | "brand-form") => void;
}

export const EntitySelectionStep: React.FC<EntitySelectionStepProps> = ({ onSelect }) => {
  const t = useTranslations("CreateEntityDrawer");

  return (
    <div className="flex flex-col gap-6">
      {/* Brand Selection Card */}
      <div className="p-6 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/10 dark:bg-zinc-900/10 flex flex-col gap-4">
        <div className="w-12 h-12 rounded-lg border border-zinc-200 dark:border-zinc-800/70 bg-zinc-50 dark:bg-[#121214] flex items-center justify-center text-zinc-900 dark:text-zinc-200 ">
          <Monitor className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <h3 className=" text-base text-zinc-900 dark:text-zinc-200">
            {t("selection.brand.title")}
          </h3>
          <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 leading-relaxed">
            {t("selection.brand.description")}
          </p>
        </div>
        <button
          onClick={() => onSelect("brand-form")}
          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 dark:bg-[#1a1a1c] dark:hover:bg-[#27272a] text-zinc-200 dark:text-zinc-200  rounded-lg w-fit transition-colors active:scale-[0.98] border border-transparent dark:border-zinc-800/50 cursor-pointer"
        >
          {t("selection.brand.button")}
        </button>
      </div>

      {/* Business Selection Card */}
      <div className="p-6 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/10 dark:bg-zinc-900/10 flex flex-col gap-4">
        <div className="w-12 h-12 rounded-lg border border-zinc-200 dark:border-zinc-800/70 bg-zinc-50 dark:bg-[#121214] flex items-center justify-center text-zinc-900 dark:text-zinc-200 ">
          <Store className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <h3 className=" text-base text-zinc-900 dark:text-zinc-200">
            {t("selection.business.title")}
          </h3>
          <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 leading-relaxed">
            {t("selection.business.description")}
          </p>
        </div>
        <button
          onClick={() => onSelect("business-form")}
          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 dark:bg-[#1a1a1c] dark:hover:bg-[#27272a] text-zinc-200 dark:text-zinc-200  rounded-lg w-fit transition-colors active:scale-[0.98] border border-transparent dark:border-zinc-800/50 cursor-pointer"
        >
          {t("selection.business.button")}
        </button>
      </div>
    </div>
  );
};

