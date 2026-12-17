"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, RefreshCw, AlertCircle, ExternalLink } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Select } from "@/components/ui/Select";
import { SideModal } from "@/components/ui/SideModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface GithubModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: {
    githubRepo?: string;
    githubPermission?: string;
  };
  onApply: (data: { githubRepo: string; githubPermission: string }) => void;
}

function openGithubPopup(url: string): Window | null {
  const width = 1024;
  const height = 700;
  const left = Math.round((window.screen.width - width) / 2);
  const top = Math.round((window.screen.height - height) / 2);
  return window.open(
    url,
    "github-app-install",
    `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
  );
}

export function GithubModal({ isOpen, onClose, initialData, onApply }: GithubModalProps) {
  const t = useTranslations('products');
  const params = useParams();
  const productId = params?.id as string;
  const [repos, setRepos] = useState<{ id: number; fullName: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(initialData.githubRepo || "");
  const [permission, setPermission] = useState(initialData.githubPermission || "pull");
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDisconnect, setShowConfirmDisconnect] = useState(false);
  const popupRef = useRef<Window | null>(null);
  const popupCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleDisconnect = () => {
    setShowConfirmDisconnect(true);
  };

  const performDisconnect = async () => {
    setDisconnecting(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      await apiFetch("/github/disconnect", { method: "POST" });
      setRepos([]);
      setSelectedRepo("");
      toast.success(t('githubModal.disconnectSuccess') || "GitHub disconnected successfully.");
    } catch (err: any) {
      console.error("Failed to disconnect GitHub:", err);
      setError(err.message || "Failed to disconnect GitHub.");
    } finally {
      setDisconnecting(false);
    }
  };

  const permissionOptions = [
    { value: "pull", label: `pull — ${t('githubModal.permissions.pull')}` },
    { value: "triage", label: `triage — ${t('githubModal.permissions.triage')}` },
    { value: "push", label: `push — ${t('githubModal.permissions.push')}` },
    { value: "maintain", label: `maintain — ${t('githubModal.permissions.maintain')}` },
    { value: "admin", label: `admin — ${t('githubModal.permissions.admin')}` },
  ];

  const fetchRepos = async () => {
    setLoading(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      const data = await apiFetch("/github/repos");
      if (Array.isArray(data)) {
        setRepos(data);
      } else {
        setRepos([]);
      }
    } catch (err: any) {
      console.error("Failed to fetch GitHub repos:", err);
      setError(t('githubModal.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const stopPopupCheck = () => {
    if (popupCheckRef.current) {
      clearInterval(popupCheckRef.current);
      popupCheckRef.current = null;
    }
  };

  const handleConnectApp = async () => {
    setConnecting(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      const data: any = await apiFetch(`/github/install${productId ? `?productId=${productId}` : ""}`);
      if (data && data.url) {
        // Open in a popup instead of redirecting the current window
        const popup = openGithubPopup(data.url);
        if (!popup) {
          // Fallback if popups are blocked
          window.location.href = data.url;
          return;
        }
        popupRef.current = popup;

        // Poll every 1.5s to detect when the popup closes (user cancelled without connecting)
        stopPopupCheck();
        popupCheckRef.current = setInterval(() => {
          if (popup.closed) {
            stopPopupCheck();
            setConnecting(false);
            // Attempt to refresh repos in case the user completed the flow
            fetchRepos();
          }
        }, 1500);
      } else {
        throw new Error(t('githubModal.urlError'));
      }
    } catch (err: any) {
      setError(err.message || t('githubModal.initError'));
      setConnecting(false);
    }
  };

  // Listen for postMessage from the popup
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "GITHUB_CONNECTED") {
        stopPopupCheck();
        setConnecting(false);
        fetchRepos();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      stopPopupCheck();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchRepos();
      setSelectedRepo(initialData.githubRepo || "");
      setPermission(initialData.githubPermission || "pull");
    }
  }, [isOpen, initialData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPopupCheck();
    };
  }, []);

  const handleApply = () => {
    if (!selectedRepo) return;
    onApply({
      githubRepo: selectedRepo,
      githubPermission: permission,
    });
    onClose();
  };

  const repoOptions = repos.map((r) => ({ value: r.fullName, label: r.fullName }));

  const footer = (
    <div className="flex items-center justify-end gap-3 w-full">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
      >
        {t('githubModal.cancel')}
      </button>
      <button
        type="button"
        onClick={handleApply}
        disabled={!selectedRepo}
        className="px-4 py-2 text-xs font-medium bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
      >
        {t('githubModal.save')}
      </button>
    </div>
  );

  return (
    <SideModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('githubModal.title')}
      footer={footer}
      maxWidth="max-w-md"
    >
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-lg text-xs text-red-600 dark:text-red-400 mb-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-2 flex-1">
            <p className="leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={handleConnectApp}
              disabled={connecting}
              className="inline-flex items-center gap-1 font-semibold text-red-500 dark:text-red-300 hover:underline bg-transparent border-0 p-0 cursor-pointer outline-none focus:ring-0 disabled:opacity-50"
            >
              {connecting ? t('githubModal.connecting') : t('githubModal.connectBtn')} <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Repository Selector */}
      <div className="space-y-2 mb-6">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('githubModal.selectRepo')}</label>
          <button
            type="button"
            onClick={fetchRepos}
            disabled={loading}
            className="text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-6 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-400 dark:text-zinc-500" />
          </div>
        ) : repos.length > 0 ? (
          <div className="space-y-2">
            <Select
              options={repoOptions}
              value={selectedRepo}
              onChange={setSelectedRepo}
              placeholder={t('githubModal.chooseRepo')}
              searchable={true}
              dropDirection="down"
            />
            <div className="flex justify-between items-center mt-2">
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="inline-flex items-center gap-1 text-[10px] text-red-500 hover:text-red-700 bg-transparent border-0 p-0 cursor-pointer outline-none focus:ring-0 disabled:opacity-50 transition-colors font-medium"
              >
                {disconnecting ? (
                  <><Loader2 className="w-2.5 h-2.5 animate-spin" /> {t('githubModal.disconnecting') || "Disconnecting..."}</>
                ) : (
                  <>{t('githubModal.disconnect') || "Disconnect GitHub"}</>
                )}
              </button>
              <button
                type="button"
                onClick={handleConnectApp}
                disabled={connecting}
                className="inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 bg-transparent border-0 p-0 cursor-pointer outline-none focus:ring-0 disabled:opacity-50 transition-colors"
              >
                {connecting ? (
                  <><Loader2 className="w-2.5 h-2.5 animate-spin" /> {t('githubModal.connecting')}</>
                ) : (
                  <>{t('githubModal.manageApp')} <ExternalLink className="w-2.5 h-2.5" /></>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-6 px-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-center">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t('githubModal.noRepos')}
            </p>
            <button
              type="button"
              onClick={handleConnectApp}
              disabled={connecting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] disabled:opacity-50"
            >
              {connecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
              {connecting ? t('githubModal.opening') : t('githubModal.connectBtn')}
            </button>
          </div>
        )}
      </div>

      {/* Permission Level Selector */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('githubModal.permissionLevel')}</label>
        <Select
          options={permissionOptions}
          value={permission}
          onChange={setPermission}
          searchable={false}
          dropDirection="up"
        />
      </div>

      <ConfirmModal
        isOpen={showConfirmDisconnect}
        onClose={() => setShowConfirmDisconnect(false)}
        onConfirm={() => {
          setShowConfirmDisconnect(false);
          performDisconnect();
        }}
        title={t('githubModal.disconnect') || "Disconnect GitHub"}
        description={t('githubModal.disconnectConfirm') || "Are you sure you want to disconnect GitHub? This will remove repository access from your store configuration."}
        confirmText={t('githubModal.disconnect') || "Disconnect"}
        cancelText={t('githubModal.cancel') || "Cancel"}
        isDestructive
        isLoading={disconnecting}
      />
    </SideModal>
  );
}
