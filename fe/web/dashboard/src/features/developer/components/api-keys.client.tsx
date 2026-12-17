"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Key, Trash2, Calendar, Copy, Check, Info } from "lucide-react";
import { SideModal } from "@/components/ui/SideModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef } from "@/components/ui/data-table";
import { fetchApiKeys, createApiKey, deleteApiKey } from "../services/developer";
import { ApiKey } from "../types";

const INITIAL_COLUMNS_CONFIG = [
  { id: "name", label: "table.name", align: "left" as const },
  { id: "access", label: "table.access", align: "left" as const },
  { id: "created", label: "table.created", align: "left" as const },
  { id: "expires", label: "table.expires", align: "left" as const },
  { id: "lastUsed", label: "table.lastUsed", align: "left" as const },
  { id: "actions", label: "", align: "right" as const, hideMenu: true },
];

export function ApiKeysClient() {
  const t = useTranslations("DeveloperApiKeys");
  const tCommon = useTranslations("common");

  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);

  // Creation State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [allowWrite, setAllowWrite] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [newKeyCopied, setNewKeyCopied] = useState(false);

  // Revoke State
  const [revokeTarget, setRevokeTarget] = useState<ApiKey | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // Toolbar & Table state
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "created", direction: "desc" }
  });

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      setLoading(true);
      const data = await fetchApiKeys();
      setKeys(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load API keys");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyName.trim()) return;

    try {
      setIsCreating(true);
      const res = await createApiKey(keyName, allowWrite);
      setNewRawKey(res.apiKey);
      toast.success(t("toast.createSuccess"));
      // Refresh list
      const updated = await fetchApiKeys();
      setKeys(updated);
    } catch (err: any) {
      toast.error(err.message || t("toast.createError"));
    } finally {
      setIsCreating(false);
    }
  };

  const handleCloseCreate = () => {
    setIsCreateOpen(false);
    setKeyName("");
    setAllowWrite(true);
    setNewRawKey(null);
    setNewKeyCopied(false);
  };

  const handleCopyNewKey = () => {
    if (!newRawKey) return;
    navigator.clipboard.writeText(newRawKey);
    setNewKeyCopied(true);
    toast.success(tCommon("untitled")); // We can use sonner toast or standard
    setTimeout(() => setNewKeyCopied(false), 2000);
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    try {
      setIsRevoking(true);
      await deleteApiKey(revokeTarget.id);
      toast.success(t("toast.revokeSuccess"));
      setKeys((prev) => prev.filter((k) => k.id !== revokeTarget.id));
      setRevokeTarget(null);
    } catch (err: any) {
      toast.error(err.message || t("toast.revokeError"));
    } finally {
      setIsRevoking(false);
    }
  };

  const columns: ColumnDef<ApiKey>[] = useMemo(() => [
    {
      id: "name",
      label: "table.name",
      align: "left",
      renderCell: (key) => (
        <span className=" text-zinc-900 dark:text-zinc-200">
          {key.name}
        </span>
      )
    },
    {
      id: "access",
      label: "table.access",
      align: "left",
      renderCell: (key) => (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs  transition-colors ${key.allowWrite
          ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200/50 dark:border-blue-500/20"
          : "bg-zinc-50 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-700/50"
          }`}>
          {key.allowWrite ? t("permissions.readWrite") : t("permissions.readOnly")}
        </span>
      )
    },
    {
      id: "created",
      label: "table.created",
      align: "left",
      renderCell: (key) => (
        <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          <Calendar className="w-3.5 h-3.5 text-zinc-400" />
          {new Date(key.createdAt).toLocaleDateString()}
        </div>
      )
    },
    {
      id: "expires",
      label: "table.expires",
      align: "left",
      renderCell: (key) => (
        <span className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {key.expiresAt ? new Date(key.expiresAt).toLocaleDateString() : "Never"}
        </span>
      )
    },
    {
      id: "lastUsed",
      label: "table.lastUsed",
      align: "left",
      renderCell: (key) => (
        <span className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {key.lastUsedAt ? new Date(key.lastUsedAt).toLocaleString() : "Never"}
        </span>
      )
    },
    {
      id: "actions",
      label: "",
      align: "right",
      hideMenu: true,
      renderCell: (key) => (
        <div onClick={(e) => e.stopPropagation()}>
          {key.status === "ACTIVE" && (
            <button
              onClick={() => setRevokeTarget(key)}
              className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
              title={t("revokeBtn")}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ], [t]);

  const sortedData = useMemo(() => {
    return [...keys].sort((a, b) => {
      if (!tableState.sortConfig.key) return 0;
      const direction = tableState.sortConfig.direction === "asc" ? 1 : -1;

      let aVal: any = a[tableState.sortConfig.key as keyof ApiKey];
      let bVal: any = b[tableState.sortConfig.key as keyof ApiKey];

      if (tableState.sortConfig.key === "created") {
        aVal = a.createdAt;
        bVal = b.createdAt;
      } else if (tableState.sortConfig.key === "lastUsed") {
        aVal = a.lastUsedAt || "";
        bVal = b.lastUsedAt || "";
      } else if (tableState.sortConfig.key === "access") {
        aVal = a.allowWrite ? 1 : 0;
        bVal = b.allowWrite ? 1 : 0;
      } else if (tableState.sortConfig.key === "expires") {
        aVal = a.expiresAt || "";
        bVal = b.expiresAt || "";
      }

      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }, [keys, tableState.sortConfig]);

  const paginatedData = useMemo(() => {
    return sortedData.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  }, [sortedData, pageNumber, pageSize]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl  tracking-tight text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
            <Key className="w-6 h-6 text-zinc-600 dark:text-zinc-400" />
            {t("title")}
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            {t("subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <DataTableViewOptions
            columns={INITIAL_COLUMNS_CONFIG}
            visibleColumns={tableState.visibleColumns}
            onToggleVisibility={tableState.toggleVisibility}
            isOpen={isEditColumnsOpen}
            onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
            onClose={() => setIsEditColumnsOpen(false)}
            bt={t}
          />
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-3 py-2  rounded-md bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all  active:scale-[0.98]"
          >
            {t("createBtn")}
          </button>
        </div>
      </div>

      {/* Table Section */}
      <PaginatedDataTable
        data={paginatedData}
        columns={columns}
        tableState={tableState}
        loading={loading}
        loadingText="Loading API Keys..."
        emptyText={t("noKeys")}
        getKey={(key) => key.id}
        bt={t}
        pagination={{
          pageSize,
          setPageSize,
          pageNumber,
          setPageNumber,
          totalCount: sortedData.length
        }}
      />

      {/* SideModal for Creation */}
      <SideModal
        isOpen={isCreateOpen}
        onClose={handleCloseCreate}
        title={t("createBtn")}
      >
        {!newRawKey ? (
          <form onSubmit={handleCreate} className="space-y-6">
            <div className="space-y-2">
              <label className=" text-zinc-700 dark:text-zinc-300">
                {t("nameField")}
              </label>
              <input
                type="text"
                required
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder={t("namePlaceholder")}
                className="w-full px-3.5 mt-3 py-2 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:text-zinc-200"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 transition-all">
              <div className="space-y-0.5 max-w-[80%]">
                <label htmlFor="allowWriteKey" className=" text-zinc-900 dark:text-zinc-200 cursor-pointer">
                  {t("allowWriteField")}
                </label>
                <p className="text-xs mt-2 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                  {t("allowWriteDesc")}
                </p>
              </div>
              <button
                type="button"
                id="allowWriteKey"
                onClick={() => setAllowWrite(!allowWrite)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 ${allowWrite ? "bg-zinc-900 dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white dark:bg-zinc-900  ring-0 transition duration-200 ease-in-out ${allowWrite ? "translate-x-5" : "translate-x-0"
                    }`}
                />
              </button>
            </div>

            <div className="flex justify-end gap-3 ">
              <button
                type="button"
                onClick={handleCloseCreate}
                className="px-4 py-2  border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all"
              >
                {tCommon("cancel")}
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex items-center gap-2 px-3 py-2  bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 rounded-lg transition-all"
              >
                {isCreating && (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                )}
                {t("createBtn")}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
              <p className="text-amber-800 dark:text-amber-400 leading-relaxed ">
                {t("copyNotice")}
              </p>
            </div>

            <div className="space-y-2">
              <label className=" text-zinc-700 dark:text-zinc-300">
                {t("title")}
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 border border-zinc-200 dark:border-white/10 rounded-lg mt-3">
                <span className="truncate text-zinc-800 dark:text-zinc-200 select-all flex-1 w-full sm:w-auto text-center sm:text-left">
                  {newRawKey}
                </span>
                <button
                  type="button"
                  onClick={handleCopyNewKey}
                  className="w-full sm:w-auto inline-flex items-center justify-center p-2.5 sm:p-2 border border-zinc-200 dark:border-white/10 rounded-md transition-all shrink-0"
                >
                  {newKeyCopied ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-zinc-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCloseCreate}
                className="px-3 py-2  bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 rounded-lg transition-all active:scale-95"
              >
                {tCommon("close")}
              </button>
            </div>
          </div>
        )}
      </SideModal>

      {/* Revoke Confirm Modal */}
      <ConfirmModal
        isOpen={!!revokeTarget}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevoke}
        title={t("revokeTitle")}
        description={t("revokeDesc")}
        confirmText={t("revokeBtn")}
        cancelText={tCommon("cancel")}
        isDestructive
        isLoading={isRevoking}
      />
    </div>
  );
}
