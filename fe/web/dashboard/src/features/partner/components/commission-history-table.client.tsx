"use client";

import { useTranslations } from "next-intl";
import { ReceiptText, HelpCircle } from "lucide-react";
import { CommissionLedger } from "../types";

interface CommissionHistoryTableProps {
  commissions: CommissionLedger[];
}

export function CommissionHistoryTable({ commissions }: CommissionHistoryTableProps) {
  const t = useTranslations("Partner");

  return (
    <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
        <ReceiptText className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        {t("commissionHistory")}
      </h3>
      {commissions.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          <HelpCircle className="w-8 h-8 text-zinc-400 mx-auto mb-2.5" />
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 max-w-sm mx-auto">
            {t("noCommissionHistory")}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-6 sm:mx-0">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                  {t("tableDate")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                  {t("tableReferredStore")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                  {t("tableSourceType")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-right">
                  {t("tableGrossAmount")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-right">
                  {t("tablePlatformFee")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-right">
                  {t("tableCommissionRate")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-center">
                  {t("tableStatus")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-white/5">
              {commissions.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors"
                >
                  <td className="px-6 py-3.5 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-zinc-900 dark:text-zinc-200">
                    {item.business?.title || t("unknown")}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full border border-zinc-200 dark:border-white/10 text-[10px] font-medium leading-none text-zinc-600 dark:text-zinc-300"
                    >
                      {item.sourceType === "TRANSFER"
                        ? t("sourceTransfer")
                        : t("sourcePayment")}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right text-zinc-600 dark:text-zinc-300">
                    ${Number(item.grossAmount).toFixed(2)}
                  </td>
                  <td className="px-6 py-3.5 text-right text-zinc-600 dark:text-zinc-300">
                    ${Number(item.applicationFee).toFixed(2)}
                  </td>
                  <td className="px-6 py-3.5 text-right font-semibold text-zinc-900 dark:text-zinc-200">
                    ${Number(item.commissionAmount).toFixed(2)}
                  </td>
                  <td className="px-6 py-3.5 text-center">
                    <span
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-zinc-200 dark:border-white/10 text-[10px] font-medium leading-none text-zinc-600 dark:text-zinc-300"
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
