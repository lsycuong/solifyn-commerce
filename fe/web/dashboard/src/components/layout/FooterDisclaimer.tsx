"use client";

import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface FooterDisclaimerProps {
  showMerchantPolicy?: boolean;
  className?: string;
  paragraphClassName?: string;
  linkClassName?: string;
}

export function FooterDisclaimer({
  showMerchantPolicy = false,
  className,
  paragraphClassName,
  linkClassName,
}: FooterDisclaimerProps) {
  const t = useTranslations("FooterDisclaimer");

  return (
    <div className={cn("relative w-full flex justify-center py-8 px-6 text-center z-10", className)}>
      <p
        className={cn(
          "text-neutral-500 dark:text-neutral-400 leading-normal",
          showMerchantPolicy ? "max-w-[420px]" : "max-w-[400px]",
          paragraphClassName
        )}
      >
        {t("agreeToSolifyn")}{" "}
        {showMerchantPolicy && (
          <>
            <a
              href="https://solifyn.com/seller-terms"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors",
                !showMerchantPolicy && "font-semibold",
                linkClassName
              )}
            >
              {t("merchantAcceptancePolicy")}
            </a>
            {", "}
          </>
        )}
        <a
          href="https://solifyn.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors",
            !showMerchantPolicy && "font-semibold",
            linkClassName
          )}
        >
          {t("termsOfService")}
        </a>{" "}
        {t("and")}{" "}
        <a
          href="https://solifyn.com/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors",
            !showMerchantPolicy && "font-semibold",
            linkClassName
          )}
        >
          {t("privacyPolicy")}
        </a>
        {t("ofSolifyn") && ` ${t("ofSolifyn")}`}
      </p>
    </div>
  );
}
