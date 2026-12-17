"use client";

import ArchivedView from "@/components/ui/ArchivedView";
import { RotateCcw, Folder } from "lucide-react";

export default function ArchivedCollectionClient({ locale }: { locale: string }) {
  return (
    <ArchivedView
      namespace="Collections"
      apiPath="/collections"
      backPath="/products/collections"
      title="Archived Collections"
      searchFields={["name"]}
      columns={[
        { key: "name", label: "Name" },
        { key: "products", label: "Products Count" },
        { key: "created", label: "Created At" },
        { key: "actions", label: "", align: "right" }
      ]}
      renderRow={(item, isSelected, toggleSelect, actionLoading, handleUnarchive) => (
        <>
          <td className="px-6 py-4">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => toggleSelect(item.id)}
              className="rounded border-zinc-300 text-black focus:ring-black"
            />
          </td>
          <td className="px-6 py-4  text-zinc-900 dark:text-zinc-200">
            <div className="flex items-center gap-2">
              <Folder className="w-4 h-4 text-zinc-400" />
              {item.name || "Untitled Collection"}
            </div>
          </td>
          <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">
            {item.productsCount ?? item._count?.products ?? 0}
          </td>
          <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">
            {new Date(item.createdAt).toLocaleDateString()}
          </td>
          <td className="px-6 py-4 text-right">
            <button
              onClick={() => handleUnarchive(item.id)}
              disabled={actionLoading === `unarchive-${item.id}`}
              className="p-1 hover:bg-zinc-100 dark:hover:bg-white/5 rounded text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </td>
        </>
      )}
    />
  );
}
