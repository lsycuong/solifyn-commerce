"use client";

import { useState, useEffect } from "react";
import { Loader2, Plus, ArrowLeft, AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/Select";
import { SideModal } from "@/components/ui/SideModal";

interface FramerTemplate {
  id: string;
  name: string;
  remixLink: string;
  description?: string;
}

interface FramerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: {
    framerTemplateId?: string;
    framerEntitlementName?: string;
  };
  onApply: (data: { framerTemplateId: string; framerEntitlementName: string }) => void;
}

export function FramerModal({ isOpen, onClose, initialData, onApply }: FramerModalProps) {
  const t = useTranslations("products");
  const [templates, setTemplates] = useState<FramerTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialData.framerTemplateId || "");
  const [entitlementName, setEntitlementName] = useState(initialData.framerEntitlementName || "");

  // Create Form State
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateRemixLink, setNewTemplateRemixLink] = useState("");
  const [newTemplateDescription, setNewTemplateDescription] = useState("");

  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      const data = await apiFetch("/framer/templates");
      if (Array.isArray(data)) {
        setTemplates(data);
      } else {
        setTemplates([]);
      }
    } catch (err: any) {
      console.error("Failed to fetch Framer templates:", err);
      setError(t("framerModal.loadError") || "Failed to load templates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTemplates();
      setSelectedTemplateId(initialData.framerTemplateId || "");
      setEntitlementName(initialData.framerEntitlementName || "");
      setIsCreatingNew(false);
      setError(null);
    }
  }, [isOpen, initialData]);

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName || !newTemplateRemixLink) return;

    setCreating(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      const newTemplate = await apiFetch("/framer/templates", {
        method: "POST",
        body: JSON.stringify({
          name: newTemplateName,
          remixLink: newTemplateRemixLink,
          description: newTemplateDescription || undefined,
        }),
      });

      if (newTemplate && newTemplate.id) {
        setTemplates((prev) => [newTemplate, ...prev]);
        setSelectedTemplateId(newTemplate.id);
        setIsCreatingNew(false);
        // Clear fields
        setNewTemplateName("");
        setNewTemplateRemixLink("");
        setNewTemplateDescription("");
      } else {
        throw new Error("Invalid template returned.");
      }
    } catch (err: any) {
      console.error("Failed to create template:", err);
      setError(err.message || t("framerModal.createError") || "Failed to create template.");
    } finally {
      setCreating(false);
    }
  };

  const handleApply = () => {
    if (!selectedTemplateId) return;
    onApply({
      framerTemplateId: selectedTemplateId,
      framerEntitlementName: entitlementName || "Framer Template Access",
    });
    onClose();
  };

  const templateOptions = templates.map((tmpl) => ({
    value: tmpl.id,
    label: tmpl.name,
  }));

  const headerTitle = (
    <div className="flex items-center gap-2">
      {isCreatingNew && (
        <button
          type="button"
          onClick={() => {
            setIsCreatingNew(false);
            setError(null);
          }}
          className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}
      <span>
        {isCreatingNew
          ? t("framerModal.createNewTemplate") || "Create New Template"
          : t("framerModal.title") || "Framer Template"}
      </span>
    </div>
  );

  const footer = isCreatingNew ? (
    <div className="flex items-center justify-end gap-3 w-full">
      <button
        type="button"
        onClick={() => {
          setIsCreatingNew(false);
          setError(null);
        }}
        className="px-4 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
      >
        {t("framerModal.cancel") || "Cancel"}
      </button>
      <button
        type="submit"
        form="framer-template-form"
        disabled={creating || !newTemplateName || !newTemplateRemixLink}
        className="px-4 py-2 text-xs font-medium bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 flex items-center gap-1.5"
      >
        {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {t("framerModal.createTemplate") || "Create template"}
      </button>
    </div>
  ) : (
    <div className="flex items-center justify-end gap-3 w-full">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
      >
        {t("framerModal.cancel") || "Cancel"}
      </button>
      <button
        type="button"
        onClick={handleApply}
        disabled={!selectedTemplateId}
        className="px-4 py-2 text-xs font-medium bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
      >
        {t("framerModal.attach") || "Attach"}
      </button>
    </div>
  );

  return (
    <SideModal
      isOpen={isOpen}
      onClose={onClose}
      title={headerTitle}
      footer={footer}
      maxWidth="max-w-md"
    >
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-lg text-xs text-red-600 dark:text-red-400 mb-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {isCreatingNew ? (
        <form id="framer-template-form" onSubmit={handleCreateTemplate} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t("framerModal.templateName") || "Template Name"}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Portfolio Template"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              className="w-full px-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t("framerModal.remixLink") || "Remix Link"}
            </label>
            <input
              type="url"
              required
              placeholder="https://framer.com/projects/..."
              value={newTemplateRemixLink}
              onChange={(e) => setNewTemplateRemixLink(e.target.value)}
              className="w-full px-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t("framerModal.description") || "Description"}
            </label>
            <textarea
              rows={3}
              placeholder="Optional description"
              value={newTemplateDescription}
              onChange={(e) => setNewTemplateDescription(e.target.value)}
              className="w-full px-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none"
            />
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Select Existing Template */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t("framerModal.selectTemplate") || "Select a template"}
            </label>
            {loading ? (
              <div className="flex items-center justify-center py-6 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin text-zinc-400 dark:text-zinc-500" />
              </div>
            ) : templates.length > 0 ? (
              <div className="space-y-3">
                <Select
                  options={templateOptions}
                  value={selectedTemplateId}
                  onChange={setSelectedTemplateId}
                  placeholder={t("framerModal.selectTemplate") || "Select a template"}
                  searchable={true}
                  dropDirection="down"
                />
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t("framerModal.createNewTemplate") || "Create new template"}
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-6 px-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-center">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  No templates found. Create one to get started.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-200 dark:hover:bg-zinc-300 dark:text-black rounded-lg text-xs font-semibold transition-all active:scale-[0.97]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t("framerModal.createNewTemplate") || "Create new template"}
                </button>
              </div>
            )}
          </div>

          {/* Entitlement Display Name */}
          {selectedTemplateId && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
              <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t("framerModal.name") || "Entitlement Name"}
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Premium Access"
                value={entitlementName}
                onChange={(e) => setEntitlementName(e.target.value)}
                className="w-full px-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>
          )}
        </div>
      )}
    </SideModal>
  );
}
