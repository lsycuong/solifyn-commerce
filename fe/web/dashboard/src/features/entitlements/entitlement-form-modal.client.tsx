import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, KeyRound, FileDown, Plus, ArrowLeft, AlertCircle } from "lucide-react";
import { SideModal } from "@/components/ui/SideModal";
import { Select } from "@/components/ui/Select";
import { useTranslations } from "next-intl";

interface EntitlementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: any;
  products: any[];
}

export function EntitlementFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  products,
}: EntitlementFormModalProps) {
  const t = useTranslations("Licenses");
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    type: "GITHUB",
    status: "ACTIVE",
    githubRepo: "",
    githubPermission: "pull",
    discordGuildId: "",
    discordRoleId: "",
    framerTemplateId: "",
    licenseKey: "",
    activationLimit: "",
    activationMessage: "",
    expiryHours: "",
    digitalLink: "",
    instructions: "",
    productIds: [] as string[],
  });

  const [saving, setSaving] = useState(false);

  // Framer template creation states
  const [isCreatingNewTemplate, setIsCreatingNewTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateRemixLink, setNewTemplateRemixLink] = useState("");
  const [newTemplateDescription, setNewTemplateDescription] = useState("");
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [creatingTemplate, setCreatingTemplate] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsCreatingNewTemplate(false);
      setNewTemplateName("");
      setNewTemplateRemixLink("");
      setNewTemplateDescription("");
      setTemplateError(null);
      setCreatingTemplate(false);

      if (initialData) {
        setForm({
          name: initialData.name || "",
          type: initialData.type || "GITHUB",
          status: initialData.status || "ACTIVE",
          githubRepo: initialData.githubRepo || "",
          githubPermission: initialData.githubPermission || "pull",
          discordGuildId: initialData.discordGuildId || "",
          discordRoleId: initialData.discordRoleId || "",
          framerTemplateId: initialData.framerTemplateId || "",
          licenseKey: initialData.licenseKey || "",
          activationLimit: initialData.activationLimit?.toString() || "",
          activationMessage: initialData.activationMessage || "",
          expiryHours: initialData.expiryHours?.toString() || "",
          digitalLink: initialData.digitalLink || "",
          instructions: initialData.instructions || "",
          productIds: initialData.products?.map((p: any) => p.id) || [],
        });
      } else {
        setForm({
          name: "",
          type: "GITHUB",
          status: "ACTIVE",
          githubRepo: "",
          githubPermission: "pull",
          discordGuildId: "",
          discordRoleId: "",
          framerTemplateId: "",
          licenseKey: "",
          activationLimit: "",
          activationMessage: "",
          expiryHours: "",
          digitalLink: "",
          instructions: "",
          productIds: [],
        });
      }
    }
  }, [isOpen, initialData]);

  // Dynamic Options Queries
  const { data: githubRepos = [], isLoading: reposLoading } = useQuery({
    queryKey: ["github", "repos"],
    queryFn: async () => {
      const { apiFetch } = await import("@/lib/api");
      const res = await apiFetch("/github/repos");
      return Array.isArray(res) ? res : [];
    },
    enabled: isOpen && form.type === "GITHUB",
  });

  const { data: discordRoles = [], isLoading: rolesLoading } = useQuery({
    queryKey: ["discord", "roles"],
    queryFn: async () => {
      const { apiFetch } = await import("@/lib/api");
      const res = await apiFetch("/discord/roles");
      return Array.isArray(res) ? res : [];
    },
    enabled: isOpen && form.type === "DISCORD",
  });

  const { data: framerTemplates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ["framer", "templates"],
    queryFn: async () => {
      const { apiFetch } = await import("@/lib/api");
      const res = await apiFetch("/framer/templates");
      return Array.isArray(res) ? res : [];
    },
    enabled: isOpen && form.type === "FRAMER",
  });

  const handleCreateTemplate = async () => {
    if (!newTemplateName || !newTemplateRemixLink) return;
    setCreatingTemplate(true);
    setTemplateError(null);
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
        await queryClient.invalidateQueries({ queryKey: ["framer", "templates"] });
        setForm((prev) => ({ ...prev, framerTemplateId: newTemplate.id }));
        setIsCreatingNewTemplate(false);
        setNewTemplateName("");
        setNewTemplateRemixLink("");
        setNewTemplateDescription("");
      } else {
        throw new Error("Invalid template returned.");
      }
    } catch (err: any) {
      console.error("Failed to create template:", err);
      setTemplateError(err.message || "Failed to create template.");
    } finally {
      setCreatingTemplate(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {
        name: form.name,
        type: form.type,
        status: form.status,
        productIds: form.productIds,
      };

      if (form.type === "GITHUB") {
        payload.githubRepo = form.githubRepo;
        payload.githubPermission = form.githubPermission;
      } else if (form.type === "DISCORD") {
        payload.discordRoleId = form.discordRoleId;
        payload.discordGuildId = form.discordGuildId || undefined;
      } else if (form.type === "FRAMER") {
        payload.framerTemplateId = form.framerTemplateId;
      } else if (form.type === "LICENSE") {
        payload.licenseKey = form.licenseKey || undefined;
        payload.activationLimit = form.activationLimit ? parseInt(form.activationLimit) : null;
        payload.activationMessage = form.activationMessage || null;
        payload.expiryHours = form.expiryHours ? parseInt(form.expiryHours) : null;
      } else if (form.type === "DIGITAL") {
        payload.digitalLink = form.digitalLink;
        payload.instructions = form.instructions || null;
      }

      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  const footer = (
    <div className="flex justify-end gap-3 w-full">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 text-xs text-zinc-500 hover:text-zinc-800 transition-colors"
      >
        {t("cancel") || "Cancel"}
      </button>
      <button
        type="submit"
        form="entitlement-form"
        disabled={saving || !form.name || isCreatingNewTemplate}
        className="px-4 py-2 text-xs bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5"
      >
        {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {t("save") || "Save"}
      </button>
    </div>
  );

  return (
    <SideModal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? t("editEntitlement") : t("createEntitlement")}
      footer={footer}
      maxWidth="max-w-md"
    >
      <form id="entitlement-form" onSubmit={handleSave} className="space-y-4">
        {/* Name */}
        <div className="space-y-1">
          <label className="text-xs text-zinc-500">{t("entitlementName")}</label>
          <input
            type="text"
            required
            placeholder={t("form.entitlementNamePlaceholder") || "e.g. Premium Github Repo Access"}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200"
          />
        </div>

        {/* Type */}
        <div className="space-y-1">
          <label className="text-xs text-zinc-500">{t("type")}</label>
          <Select
            options={[
              {
                value: "GITHUB",
                label: (
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-200 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                    <span>{t("form.githubAccess") || "GitHub Access"}</span>
                  </div>
                ),
                searchLabel: t("form.githubAccess") || "GitHub Access",
              },
              {
                value: "DISCORD",
                label: (
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-blue-500 fill-current" viewBox="0 0 127.14 96.36" xmlns="http://www.w3.org/2000/svg">
                      <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.34,2.51-2a75.58,75.58,0,0,0,73,0c.8.69,1.63,1.38,2.51,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,50.12,123.77,27.27,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
                    </svg>
                    <span>{t("form.discordAccess") || "Discord Role Access"}</span>
                  </div>
                ),
                searchLabel: t("form.discordAccess") || "Discord Role Access",
              },
              {
                value: "FRAMER",
                label: (
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-purple-500 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 2h14v6H12v6H5V2zm7 6h7v6H12V8zm0 6H5v6h7v-6z" />
                    </svg>
                    <span>{t("form.framerAccess") || "Framer Template Remix"}</span>
                  </div>
                ),
                searchLabel: t("form.framerAccess") || "Framer Template Remix",
              },
              {
                value: "LICENSE",
                label: (
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t("form.licenseAccess") || "Software License Key"}</span>
                  </div>
                ),
                searchLabel: t("form.licenseAccess") || "Software License Key",
              },
              {
                value: "DIGITAL",
                label: (
                  <div className="flex items-center gap-2">
                    <FileDown className="w-3.5 h-3.5 text-amber-500" />
                    <span>{t("form.digitalAccess") || "Digital Download Links"}</span>
                  </div>
                ),
                searchLabel: t("form.digitalAccess") || "Digital Download Links",
              },
            ]}
            value={form.type}
            onChange={(val) => setForm({ ...form, type: val })}
            searchable={false}
          />
        </div>

        {/* Status */}
        <div className="space-y-1">
          <label className="text-xs text-zinc-500">{t("table.status")}</label>
          <Select
            options={[
              { value: "ACTIVE", label: t("status.active") || "Active" },
              { value: "DISABLED", label: t("status.disabled") || "Disabled" },
            ]}
            value={form.status}
            onChange={(val) => setForm({ ...form, status: val })}
            searchable={false}
          />
        </div>

        {/* GITHUB Fields */}
        {form.type === "GITHUB" && (
          <div className="space-y-3 p-3 bg-zinc-50 dark:bg-zinc-900/30 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
              <svg className="w-4 h-4 text-zinc-900 dark:text-zinc-200 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {t("form.githubIntegration") || "GitHub Integration"}
              </span>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("githubRepo")}</label>
              {reposLoading ? (
                <div className="py-2 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-zinc-400" /></div>
              ) : (
                <Select
                  options={githubRepos.map((r: any) => ({ value: r.fullName, label: r.fullName }))}
                  value={form.githubRepo}
                  onChange={(val) => setForm({ ...form, githubRepo: val })}
                  placeholder={t("selectRepo")}
                  searchable={true}
                />
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("permissionLevel")}</label>
              <Select
                options={[
                  { value: "pull", label: t("form.permissions.pull") || "pull (Read-only)" },
                  { value: "triage", label: t("form.permissions.triage") || "triage" },
                  { value: "push", label: t("form.permissions.push") || "push (Write)" },
                  { value: "maintain", label: t("form.permissions.maintain") || "maintain" },
                  { value: "admin", label: t("form.permissions.admin") || "admin" },
                ]}
                value={form.githubPermission}
                onChange={(val) => setForm({ ...form, githubPermission: val })}
                searchable={false}
              />
            </div>
          </div>
        )}

        {/* DISCORD Fields */}
        {form.type === "DISCORD" && (
          <div className="space-y-3 p-3 bg-zinc-50 dark:bg-zinc-900/30 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
              <svg className="w-4 h-4 text-blue-500 fill-current" viewBox="0 0 127.14 96.36" xmlns="http://www.w3.org/2000/svg">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.34,2.51-2a75.58,75.58,0,0,0,73,0c.8.69,1.63,1.38,2.51,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,50.12,123.77,27.27,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
              </svg>
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {t("form.discordIntegration") || "Discord Integration"}
              </span>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("discordRole")}</label>
              {rolesLoading ? (
                <div className="py-2 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-zinc-400" /></div>
              ) : (
                <Select
                  options={discordRoles.filter((r: any) => r.name !== "@everyone").map((r: any) => ({ value: r.id, label: r.name }))}
                  value={form.discordRoleId}
                  onChange={(val) => setForm({ ...form, discordRoleId: val })}
                  placeholder={t("form.selectDiscordRole") || "Select Discord Role"}
                  searchable={true}
                />
              )}
            </div>
          </div>
        )}

        {/* FRAMER Fields */}
        {form.type === "FRAMER" && (
          <div className="space-y-3 p-3 bg-zinc-50 dark:bg-zinc-900/30 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="#0055FF" viewBox="0 0 256 256" className="size-5"><path d="M200,104H128L56,40H200ZM56,168l72,72V168h72l-72-64H56Z" opacity="0.2"></path><path d="M208,104V40a8,8,0,0,0-8-8H56a8,8,0,0,0-5.31,14L107,96H56a8,8,0,0,0-8,8v64a8,8,0,0,0,2.34,5.66l72,72A8,8,0,0,0,136,240V176h64a8,8,0,0,0,5.31-14L149,112h51A8,8,0,0,0,208,104Zm-29,56H128a8,8,0,0,0-8,8v52.69l-56-56V112h61Zm13-64H131L77,48H192Z"></path></svg>
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {t("form.framerIntegration") || "Framer Integration"}
              </span>
            </div>

            {templateError && (
              <div className="flex items-start gap-2 p-2.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-lg text-[11px] text-red-600 dark:text-red-400 animate-in fade-in duration-200">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{templateError}</p>
              </div>
            )}

            {!isCreatingNewTemplate ? (
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-500">{t("framerTemplate") || "Select Framer Template"}</label>
                {templatesLoading ? (
                  <div className="py-2 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-zinc-400" /></div>
                ) : (
                  <>
                    <Select
                      options={framerTemplates.map((t: any) => ({ value: t.id, label: t.name }))}
                      value={form.framerTemplateId}
                      onChange={(val) => setForm({ ...form, framerTemplateId: val })}
                      placeholder={t("form.selectFramerTemplate") || "Select Framer Template"}
                      searchable={true}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingNewTemplate(true);
                        setTemplateError(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors mt-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t("form.createNewFramerTemplate") || "Create new Framer template"}
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
                    {t("form.newFramerTemplate") || "New Framer Template"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingNewTemplate(false);
                      setTemplateError(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    {t("form.backToSelect") || "Back to Select"}
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 dark:text-zinc-500">{t("form.templateName") || "Template Name"}</label>
                  <input
                    type="text"
                    placeholder={t("form.templateNamePlaceholder") || "e.g. Portfolio Template"}
                    value={newTemplateName}
                    onChange={(e) => setNewTemplateName(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200 focus:border-zinc-350 dark:focus:border-zinc-700 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 dark:text-zinc-500">{t("form.remixLink") || "Remix Link"}</label>
                  <input
                    type="url"
                    placeholder={t("form.remixLinkPlaceholder") || "https://framer.com/projects/..."}
                    value={newTemplateRemixLink}
                    onChange={(e) => setNewTemplateRemixLink(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200 focus:border-zinc-350 dark:focus:border-zinc-700 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 dark:text-zinc-500">{t("form.templateDescription") || "Description"}</label>
                  <textarea
                    rows={2}
                    placeholder={t("form.templateDescriptionPlaceholder") || "Optional description"}
                    value={newTemplateDescription}
                    onChange={(e) => setNewTemplateDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200 resize-none focus:border-zinc-350 dark:focus:border-zinc-700 transition-colors"
                  />
                </div>

                <button
                  type="button"
                  disabled={creatingTemplate || !newTemplateName || !newTemplateRemixLink}
                  onClick={handleCreateTemplate}
                  className="w-full py-2 bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {creatingTemplate && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t("form.createTemplate") || "Create template"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* LICENSE Fields */}
        {form.type === "LICENSE" && (
          <div className="space-y-3 p-3 bg-zinc-50 dark:bg-zinc-900/30 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
              <KeyRound className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {t("form.licenseIntegration") || "License Key Config"}
              </span>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("licenseKey")}</label>
              <input
                type="text"
                placeholder={t("form.licenseKeyPlaceholder") || "Leave blank to generate unique keys per purchase"}
                value={form.licenseKey}
                onChange={(e) => setForm({ ...form, licenseKey: e.target.value })}
                className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-500">{t("fields.activationLimit")}</label>
                <input
                  type="number"
                  min="1"
                  placeholder={t("form.activationLimitPlaceholder") || "e.g. 3"}
                  value={form.activationLimit}
                  onChange={(e) => setForm({ ...form, activationLimit: e.target.value })}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-500">{t("fields.expiryPeriod")}</label>
                <input
                  type="number"
                  min="1"
                  placeholder={t("form.expiryPeriodPlaceholder") || "e.g. 720"}
                  value={form.expiryHours}
                  onChange={(e) => setForm({ ...form, expiryHours: e.target.value })}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("fields.activationMessage")}</label>
              <textarea
                rows={2}
                placeholder={t("form.activationMessagePlaceholder") || "Shown upon activation"}
                value={form.activationMessage}
                onChange={(e) => setForm({ ...form, activationMessage: e.target.value })}
                className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200 resize-none"
              />
            </div>
          </div>
        )}

        {/* DIGITAL Fields */}
        {form.type === "DIGITAL" && (
          <div className="space-y-3 p-3 bg-zinc-50 dark:bg-zinc-900/30 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
              <FileDown className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {t("form.digitalIntegration") || "Digital Download Config"}
              </span>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("downloadLink")}</label>
              <input
                type="url"
                required
                placeholder={t("form.downloadLinkPlaceholder") || "https://assets.solifyn.com/file.zip"}
                value={form.digitalLink}
                onChange={(e) => setForm({ ...form, digitalLink: e.target.value })}
                className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500">{t("instructions")}</label>
              <textarea
                rows={3}
                placeholder={t("instructionsPlaceholder")}
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none text-xs text-zinc-900 dark:text-zinc-200 resize-none"
              />
            </div>
          </div>
        )}

        {/* Linked Products Dropdown */}
        <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <label className="text-xs text-zinc-400 dark:text-zinc-500 block">
            {t("linkToProducts")}
          </label>
          {products.length > 0 ? (
            <Select
              isMulti
              options={products.map((p) => ({ value: p.id, label: p.name }))}
              value={form.productIds}
              onChange={(vals) => setForm({ ...form, productIds: vals })}
              placeholder={t("selectProducts")}
            />
          ) : (
            <p className="text-[11px] text-zinc-450 italic">{t("form.noProducts") || "No products available."}</p>
          )}
        </div>
      </form>
    </SideModal>
  );
}
