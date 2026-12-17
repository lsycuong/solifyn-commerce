"use client";

import { useState, useEffect } from "react";
import { Download, Key, UploadCloud, Check, Sliders, Trash2, FileText, Trash, Loader2, HelpCircle, Layers } from "lucide-react";
import { GithubModal } from "./github-modal.client";
import { DiscordModal } from "./discord-modal.client";
import { FramerModal } from "./framer-modal.client";
import { Section } from "./product-section-wrapper.client";
import { Tooltip } from "@/components/ui/Tooltip";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface EntitlementsSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  handleFileUpload?: (files: FileList | File[]) => Promise<void>;
  uploading?: boolean;
  t: any;
}

const formatSize = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};

import { LicenseModal } from "@/features/sales/components/licenses/license-modal.client";

import { SideModal as SharedSideModal } from "@/components/ui/SideModal";

export function EntitlementsSection({
  form,
  setForm,
  isOpen,
  onToggle,
  handleFileUpload,
  uploading,
  t
}: EntitlementsSectionProps) {
  const searchParams = useSearchParams();
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);
  const [isDiscordModalOpen, setIsDiscordModalOpen] = useState(false);
  const [isFramerModalOpen, setIsFramerModalOpen] = useState(false);

  // Automatically open the GitHub modal if returning from a successful connection
  useEffect(() => {
    if (searchParams.get("github_success") === "true") {
      setIsGithubModalOpen(true);
    }
  }, [searchParams]);

  // Automatically open the Discord modal if returning from a successful connection
  useEffect(() => {
    if (searchParams.get("discord_success") === "true") {
      setIsDiscordModalOpen(true);
    }
  }, [searchParams]);

  // Library State
  const [libraryFiles, setLibraryFiles] = useState<any[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [viewMode, setViewMode] = useState<'upload' | 'library'>('upload');

  const fetchLibrary = async () => {
    setLoadingLibrary(true);
    try {
      const { apiFetch } = await import("@/lib/api");
      const data = await apiFetch("/digital-files");
      setLibraryFiles(data);
    } catch (error) {
      console.error("Failed to fetch library:", error);
    } finally {
      setLoadingLibrary(false);
    }
  };

  const toggleFileInProduct = (file: any) => {
    const isSelected = form.fileIds?.includes(file.id);
    if (isSelected) {
      // Remove
      setForm({
        ...form,
        fileIds: form.fileIds.filter((id: string) => id !== file.id),
        files: form.files.filter((f: any) => f.id !== file.id)
      });
    } else {
      // Add (limit to 10)
      if ((form.fileIds?.length || 0) >= 10) return;
      setForm({
        ...form,
        fileIds: [...(form.fileIds || []), file.id],
        files: [...(form.files || []), file]
      });
    }
  };


  return (
    <Section
      id="entitlements"
      title={
        <div className="flex items-center gap-2">
          {t('sections.entitlements')}
          <Tooltip
            position="top"
            content={
              <div className="space-y-2 p-1">
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {t('entitlementsTooltip.description')}
                </p>
                <div className="pt-1 border-t border-zinc-100 dark:border-zinc-800">
                  <Link
                    href="/settings/communication"
                    className="text-zinc-900 dark:text-zinc-200  hover:underline flex items-center gap-1"
                  >
                    {t('entitlementsTooltip.configureLink')}
                  </Link>
                </div>
              </div>
            }
          >
            <HelpCircle className="w-4 h-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors cursor-help" />
          </Tooltip>
        </div>
      }
      description={t('sections.entitlementsDesc')}
      icon={<Download className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        {/* License Key Item */}
        <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${form.hasLicenseKey ? 'bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100 text-zinc-200 dark:text-black' : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}>
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-tight">{t('fields.licenseKey')}</h4>
              {form.hasLicenseKey ? (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                  {(!form.activationLimit || form.activationLimit === "0") ? t('fields.unlimitedActivations') : t('fields.activations', { count: form.activationLimit })} | {(!form.expiryValue || form.expiryValue === "0") ? t('fields.neverExpire') : t('fields.expiresIn', { value: form.expiryValue, unit: form.expiryUnit === 'days' ? t('fields.days').toLowerCase() : form.expiryUnit === 'weeks' ? t('fields.weeks').toLowerCase() : form.expiryUnit === 'months' ? t('fields.months').toLowerCase() : t('fields.years').toLowerCase() })}
                </p>
              ) : (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.licenseKeyDesc')}</p>
              )}
            </div>
          </div>
          {form.hasLicenseKey ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsLicenseModalOpen(true)}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  hasLicenseKey: false,
                  licenseKey: "",
                  expiryValue: "",
                  activationLimit: "",
                  activationMessage: ""
                })}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsLicenseModalOpen(true)}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-950 dark:text-zinc-200 rounded-lg text-xs  transition-all active:scale-95"
            >
              {t('fields.attach')}
            </button>
          )}
        </div>

        {/* Digital Product Delivery Item */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${form.hasDigitalDelivery ? 'bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100 text-zinc-200 dark:text-black' : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}>
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-tight">{t('fields.digitalDelivery')}</h4>
              {form.hasDigitalDelivery ? (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                  {form.files.length > 0 && `${form.files.length} files`}{form.files.length > 0 && form.digitalLink && ' | '}{form.digitalLink && t('fields.externalLink')}
                </p>
              ) : (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.digitalDeliveryDesc')}</p>
              )}
            </div>
          </div>
          {form.hasDigitalDelivery ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setIsDeliveryModalOpen(true);
                  fetchLibrary();
                }}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, hasDigitalDelivery: false, files: [], fileIds: [], digitalLink: "" })}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsDeliveryModalOpen(true);
                fetchLibrary();
              }}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-950 dark:text-zinc-200 rounded-lg text-xs  transition-all active:scale-95"
            >
              {t('fields.attach')}
            </button>
          )}
        </div>

        {/* GitHub Access Item */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${form.hasGithubAccess ? 'bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100 text-zinc-200 dark:text-black' : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}>
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </div>
            <div>
              <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-tight">{t('fields.githubAccess')}</h4>
              {form.hasGithubAccess ? (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                  {form.githubRepo} ({form.githubPermission || 'pull'})
                </p>
              ) : (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.githubAccessDesc')}</p>
              )}
            </div>
          </div>
          {form.hasGithubAccess ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsGithubModalOpen(true)}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  hasGithubAccess: false,
                  githubRepo: "",
                  githubPermission: ""
                })}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsGithubModalOpen(true)}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-950 dark:text-zinc-200 rounded-lg text-xs  transition-all active:scale-95"
            >
              {t('fields.attach')}
            </button>
          )}
        </div>

        {/* Discord Access Item */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${form.hasDiscordAccess ? 'bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100 text-zinc-200 dark:text-black' : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}>
              <svg viewBox="0 0 127.14 96.36" className="w-5 h-5 fill-current">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.34,2.51-2a75.58,75.58,0,0,0,73,0c.8.69,1.63,1.38,2.51,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,50.12,123.77,27.27,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
              </svg>
            </div>
            <div>
              <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-tight">{t('fields.discordAccess') || "Discord Access"}</h4>
              {form.hasDiscordAccess ? (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                  {t('fields.roleId') || "Role ID"}: {form.discordRoleId}
                </p>
              ) : (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.discordAccessDesc') || "Provide automated Discord server roles after payment"}</p>
              )}
            </div>
          </div>
          {form.hasDiscordAccess ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsDiscordModalOpen(true)}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  hasDiscordAccess: false,
                  discordGuildId: "",
                  discordRoleId: ""
                })}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsDiscordModalOpen(true)}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-950 dark:text-zinc-200 rounded-lg text-xs  transition-all active:scale-95"
            >
              {t('fields.attach')}
            </button>
          )}
        </div>

        {/* Framer Access Item */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${form.hasFramerAccess ? 'bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100 text-zinc-200 dark:text-black' : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="#0055FF" viewBox="0 0 256 256" className="size-5"><path d="M200,104H128L56,40H200ZM56,168l72,72V168h72l-72-64H56Z" opacity="0.2"></path><path d="M208,104V40a8,8,0,0,0-8-8H56a8,8,0,0,0-5.31,14L107,96H56a8,8,0,0,0-8,8v64a8,8,0,0,0,2.34,5.66l72,72A8,8,0,0,0,136,240V176h64a8,8,0,0,0,5.31-14L149,112h51A8,8,0,0,0,208,104Zm-29,56H128a8,8,0,0,0-8,8v52.69l-56-56V112h61Zm13-64H131L77,48H192Z"></path></svg>
            </div>
            <div>
              <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-tight">{t('framerModal.title') || "Framer Template Access"}</h4>
              {form.hasFramerAccess ? (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                  {form.framerEntitlementName || "Framer Template Access"}
                </p>
              ) : (
                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('framerModal.description') || "Deliver single-use Framer Remix links to customers"}</p>
              )}
            </div>
          </div>
          {form.hasFramerAccess ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsFramerModalOpen(true)}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setForm({
                  ...form,
                  hasFramerAccess: false,
                  framerTemplateId: "",
                  framerEntitlementName: ""
                })}
                className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsFramerModalOpen(true)}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-950 dark:text-zinc-200 rounded-lg text-xs  transition-all active:scale-95"
            >
              {t('fields.attach')}
            </button>
          )}
        </div>
      </div>

      {/* License Modal */}
      <LicenseModal
        isOpen={isLicenseModalOpen}
        onClose={() => setIsLicenseModalOpen(false)}
        t={t}
        initialData={{
          licenseKey: form.licenseKey,
          expiryValue: form.expiryValue,
          expiryUnit: form.expiryUnit,
          activationLimit: form.activationLimit,
          activationMessage: form.activationMessage
        }}
        onApply={(data) => {
          setForm({
            ...form,
            hasLicenseKey: true,
            licenseKey: data.licenseKey,
            expiryValue: data.expiryValue,
            expiryUnit: data.expiryUnit,
            activationLimit: data.activationLimit,
            activationMessage: data.activationMessage
          });
          setIsLicenseModalOpen(false);
        }}
      />

      {/* GitHub Modal */}
      <GithubModal
        isOpen={isGithubModalOpen}
        onClose={() => setIsGithubModalOpen(false)}
        initialData={{
          githubRepo: form.githubRepo,
          githubPermission: form.githubPermission,
        }}
        onApply={(data) => {
          setForm({
            ...form,
            hasGithubAccess: true,
            githubRepo: data.githubRepo,
            githubPermission: data.githubPermission,
          });
        }}
      />

      {/* Discord Modal */}
      <DiscordModal
        isOpen={isDiscordModalOpen}
        onClose={() => setIsDiscordModalOpen(false)}
        initialData={{
          discordGuildId: form.discordGuildId,
          discordRoleId: form.discordRoleId,
        }}
        onApply={(data) => {
          setForm({
            ...form,
            hasDiscordAccess: true,
            discordGuildId: data.discordGuildId || form.discordGuildId,
            discordRoleId: data.discordRoleId,
          });
        }}
      />

      {/* Framer Modal */}
      <FramerModal
        isOpen={isFramerModalOpen}
        onClose={() => setIsFramerModalOpen(false)}
        initialData={{
          framerTemplateId: form.framerTemplateId,
          framerEntitlementName: form.framerEntitlementName,
        }}
        onApply={(data) => {
          setForm({
            ...form,
            hasFramerAccess: true,
            framerTemplateId: data.framerTemplateId,
            framerEntitlementName: data.framerEntitlementName,
          });
        }}
      />

      {/* Delivery Modal */}
      <SharedSideModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        title={t('fields.digitalDelivery')}
        description={t('fields.digitalDeliveryDesc')}
        footer={
          <button
            type="button"
            onClick={() => {
              setForm({ ...form, hasDigitalDelivery: true });
              setIsDeliveryModalOpen(false);
            }}
            className="w-full py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg  hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            {t('fields.apply')}
          </button>
        }
      >
        <div className="space-y-8">
          <div className="space-y-3">
            {/* View Mode Switcher */}
            <div className="flex p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => setViewMode('upload')}
                className={`flex-1 py-1.5 text-xs  rounded-md transition-all ${viewMode === 'upload' ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-200 ' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900'}`}
              >
                {t('fields.uploadFiles')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('library');
                  if (libraryFiles.length === 0) fetchLibrary();
                }}
                className={`flex-1 py-1.5 text-xs  rounded-md transition-all ${viewMode === 'library' ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-200 ' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900'}`}
              >
                {t('fields.library') || "Library"}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className=" text-zinc-900 dark:text-zinc-200">
                {viewMode === 'upload' ? t('fields.selectedFiles') : t('fields.allFiles')}
              </label>
              {form.files.length > 0 && viewMode === 'upload' && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, files: [], fileIds: [] })}
                  className="text-xs text-red-500 hover:text-red-600  transition-colors"
                >
                  {t('fields.removeAll')}
                </button>
              )}
            </div>

            {viewMode === 'upload' ? (
              <div className="space-y-4">
                {form.files.length > 0 ? (
                  <div className="grid gap-2">
                    {form.files.map((file: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 group">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs  text-zinc-900 dark:text-zinc-200 truncate">{file.name}</p>
                            <p className="text-zinc-600 dark:text-zinc-300">{formatSize(file.size)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newFiles = [...form.files];
                            const newFileIds = [...(form.fileIds || [])];
                            newFiles.splice(idx, 1);
                            if (newFileIds.length > idx) newFileIds.splice(idx, 1);
                            setForm({ ...form, files: newFiles, fileIds: newFileIds });
                          }}
                          className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-all"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    onClick={() => {
                      if (uploading) return;
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.multiple = true;
                      input.onchange = (e: any) => {
                        if (handleFileUpload) handleFileUpload(e.target.files);
                      };
                      input.click();
                    }}
                    className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg p-10 flex flex-col items-center justify-center gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-300 group-hover:scale-110 transition-transform">
                      {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <UploadCloud className="w-6 h-6" />}
                    </div>
                    <div className="text-center">
                      <p className=" text-zinc-900 dark:text-zinc-200">{uploading ? t('fields.uploading') : t('fields.uploadFiles')}</p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.fileSpecs')}</p>
                    </div>
                  </div>
                )}

                {form.files.length > 0 && form.files.length < 10 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (uploading) return;
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.multiple = true;
                      input.onchange = (e: any) => {
                        if (handleFileUpload) handleFileUpload(e.target.files);
                      };
                      input.click();
                    }}
                    disabled={uploading}
                    className="w-full py-2.5 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg text-xs  text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                    {uploading ? t('fields.uploading') : t('fields.addMoreFiles')}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {loadingLibrary ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                    <p className="text-xs text-zinc-600 dark:text-zinc-300">{t('fields.loadingLibrary') || "Loading library..."}</p>
                  </div>
                ) : libraryFiles.length > 0 ? (
                  <div className="grid gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                    {libraryFiles.map((file) => {
                      const isSelected = form.fileIds?.includes(file.id);
                      return (
                        <div
                          key={file.id}
                          onClick={() => toggleFileInProduct(file)}
                          className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${isSelected ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900/5 dark:bg-zinc-200/5' : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0">
                              <FileText className={`w-4 h-4 ${isSelected ? 'text-zinc-900 dark:text-zinc-200' : 'text-zinc-600 dark:text-zinc-400 '}`} />
                            </div>
                            <div className="min-w-0">
                              <p className={`text-xs  truncate ${isSelected ? 'text-zinc-900 dark:text-zinc-200' : 'text-zinc-900 dark:text-zinc-200'}`}>{file.name}</p>
                              <p className="text-zinc-600 dark:text-zinc-300">{formatSize(file.size)}</p>
                            </div>
                          </div>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${isSelected ? 'bg-zinc-900 dark:bg-zinc-200 border-zinc-900 dark:border-zinc-100' : 'border-zinc-300 dark:border-zinc-700'}`}>
                            {isSelected && <Check className="w-3 h-3 text-zinc-200 dark:text-black" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <p className="text-zinc-600 dark:text-zinc-300">{t('fields.libraryEmpty') || "No files in library yet."}</p>
                  </div>
                )}
              </div>
            )}

            <p className="text-xs text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 text-center mt-4">{t('fields.fileDeliveryDesc')}</p>
          </div>

          <div className="space-y-3">
            <label className=" text-zinc-900 dark:text-zinc-200">{t('fields.externalLink')}</label>
            <input
              type="url"
              placeholder="https://..."
              className="w-full mt-3 px-4 py-3 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 "
              value={form.digitalLink}
              onChange={(e) => setForm({ ...form, digitalLink: e.target.value })}
            />
          </div>

          <div className="space-y-3">
            <label className=" text-zinc-900 dark:text-zinc-200">{t('fields.instructions')}</label>
            <textarea
              rows={4}
              placeholder={t('fields.descriptionPlaceholder')}
              className="w-full mt-3 px-4 py-3 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  resize-none"
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            />
          </div>
        </div>
      </SharedSideModal>
    </Section>
  );
}
