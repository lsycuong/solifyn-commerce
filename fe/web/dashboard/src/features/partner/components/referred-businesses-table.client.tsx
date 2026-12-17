"use client";

import { useTranslations } from "next-intl";
import { Store, HelpCircle } from "lucide-react";
import { ReferredBusiness } from "../types";

interface ReferredBusinessesTableProps {
  referred: ReferredBusiness[];
}

export function ReferredBusinessesTable({ referred }: ReferredBusinessesTableProps) {
  const t = useTranslations("Partner");

  return (
    <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
        <Store className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        {t("referredBusinesses")}
      </h3>
      {referred.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          <HelpCircle className="w-8 h-8 text-zinc-400 mx-auto mb-2.5" />
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 max-w-sm mx-auto">
            {t("noReferred")}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-6 sm:mx-0">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                  {t("tableName")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                  {t("tableJoined")}
                </th>
                <th className="px-6 py-3 font-semibold text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-right">
                  {t("tableEarned")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-white/5">
              {referred.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors"
                >
                  <td className="px-6 py-3.5 font-medium text-zinc-900 dark:text-zinc-200">
                    {item.title}
                  </td>
                  <td className="px-6 py-3.5 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3.5 text-right font-semibold text-zinc-900 dark:text-zinc-200">
                    ${item.totalEarned.toFixed(2)}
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
