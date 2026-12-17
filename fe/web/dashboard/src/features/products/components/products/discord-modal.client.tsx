"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, RefreshCw, AlertCircle, ExternalLink, MessageSquare } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Select } from "@/components/ui/Select";
import { SideModal } from "@/components/ui/SideModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface DiscordModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: {
    discordGuildId?: string;
    discordRoleId?: string;
  };
  onApply: (data: { discordGuildId: string; discordRoleId: string }) => void;
}

function openDiscordPopup(url: string): Window | null {
  const width = 1024;
  const height = 700;
  const left = Math.round((window.screen.width - width) / 2);
  const top = Math.round((window.screen.height - height) / 2);
  return window.open(
    url,
    "discord-bot-install",
    `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
  );
}

export function DiscordModal({ isOpen, onClose, initialData, onApply }: DiscordModalProps) {
  const t = useTranslations("products");
  const params = useParams();
  const productId = params?.id as string;
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [selectedRole, setSelectedRole] = useState(initialData.discordRoleId || "");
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
      await apiFetch("/discord/disconnect", { method: "POST" });
      setRoles([]);
      setSelectedRole("");
      toast.success(t('discordModal.disconnectSuccess') || "Discord disconnected successfully.");
    } catch (err: any) {
      console.error("Failed to disconnect Discord:", err);
      setError(err.message || "Failed to disconnect Discord.");
    } finally {
      setDisconnecting(false);
    }
  };

  const fetchRoles = async () => {
    setLoading(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      const data = await apiFetch("/discord/roles");
      if (Array.isArray(data)) {
        setRoles(data);
      } else {
        setRoles([]);
      }
    } catch (err: any) {
      console.error("Failed to fetch Discord roles:", err);
      setError(t("discordModal.loadError") || "Failed to load Discord roles. Please ensure the bot is invited to your server.");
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

  const handleConnectBot = async () => {
    setConnecting(true);
    setError(null);
    try {
      const { apiFetch } = await import("@/lib/api");
      const data: any = await apiFetch(`/discord/install${productId ? `?productId=${productId}` : ""}`);
      if (data && data.url) {
        const popup = openDiscordPopup(data.url);
        if (!popup) {
          window.location.href = data.url;
          return;
        }
        popupRef.current = popup;

        stopPopupCheck();
        popupCheckRef.current = setInterval(() => {
          if (popup.closed) {
            stopPopupCheck();
            setConnecting(false);
            fetchRoles();
          }
        }, 1500);
      } else {
        throw new Error(t("discordModal.urlError") || "Failed to generate installation URL.");
      }
    } catch (err: any) {
      setError(err.message || t("discordModal.initError") || "Failed to initialize Discord Bot installation.");
      setConnecting(false);
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "DISCORD_CONNECTED") {
        stopPopupCheck();
        setConnecting(false);
        fetchRoles();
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
      fetchRoles();
      setSelectedRole(initialData.discordRoleId || "");
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    return () => {
      stopPopupCheck();
    };
  }, []);

  const handleApply = () => {
    if (!selectedRole) return;
    onApply({
      discordGuildId: initialData.discordGuildId || "", // Passed through initially or resolved on save
      discordRoleId: selectedRole,
    });
    onClose();
  };

  const roleOptions = roles
    .filter(r => r.name !== "@everyone") // Don't list default @everyone role
    .map((r) => ({ value: r.id, label: r.name }));

  const headerTitle = (
    <div className="flex items-center gap-2">
      <MessageSquare className="w-4 h-4 text-blue-500" />
      <span>{t("discordModal.title") || "Discord Server Integration"}</span>
    </div>
  );

  const footer = (
    <div className="flex items-center justify-end gap-3 w-full">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
      >
        {t("discordModal.cancel") || "Cancel"}
      </button>
      <button
        type="button"
        onClick={handleApply}
        disabled={!selectedRole}
        className="px-4 py-2 text-xs font-medium bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-200 dark:hover:bg-zinc-300 dark:text-black rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
      >
        {t("discordModal.save") || "Save"}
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
          <div className="space-y-2 flex-1">
            <p className="leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={handleConnectBot}
              disabled={connecting}
              className="inline-flex items-center gap-1 font-semibold text-red-500 dark:text-red-300 hover:underline bg-transparent border-0 p-0 cursor-pointer outline-none focus:ring-0 disabled:opacity-50"
            >
              {connecting ? t("discordModal.connecting") || "Connecting..." : t("discordModal.connectBtn") || "Invite Bot"} <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Role Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t("discordModal.selectRole") || "Select Discord Role to Grant"}
          </label>
          <button
            type="button"
            onClick={fetchRoles}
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
        ) : roles.length > 0 ? (
          <div className="space-y-2">
            <Select
              options={roleOptions}
              value={selectedRole}
              onChange={setSelectedRole}
              placeholder={t("discordModal.chooseRole") || "Choose a role"}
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
                  <><Loader2 className="w-2.5 h-2.5 animate-spin" /> {t("discordModal.disconnecting") || "Disconnecting..."}</>
                ) : (
                  <>{t("discordModal.disconnect") || "Disconnect Discord"}</>
                )}
              </button>
              <button
                type="button"
                onClick={handleConnectBot}
                disabled={connecting}
                className="inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 bg-transparent border-0 p-0 cursor-pointer outline-none focus:ring-0 disabled:opacity-50 transition-colors"
              >
                {connecting ? (
                  <><Loader2 className="w-2.5 h-2.5 animate-spin" /> {t("discordModal.connecting") || "Connecting..."}</>
                ) : (
                  <>{t("discordModal.manageBot") || "Invite/Change Server"} <ExternalLink className="w-2.5 h-2.5" /></>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-6 px-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-center">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t("discordModal.noConnectedServer") || "No Discord server connected or no roles available."}
            </p>
            <button
              type="button"
              onClick={handleConnectBot}
              disabled={connecting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111] hover:bg-zinc-800 text-white dark:bg-zinc-200 dark:hover:bg-zinc-300 dark:text-black rounded-lg text-xs font-medium transition-all active:scale-[0.97] disabled:opacity-50"
            >
              {connecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
              {connecting ? t("discordModal.opening") || "Opening Discord..." : t("discordModal.connectBtn") || "Invite Discord Bot"}
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showConfirmDisconnect}
        onClose={() => setShowConfirmDisconnect(false)}
        onConfirm={() => {
          setShowConfirmDisconnect(false);
          performDisconnect();
        }}
        title={t("discordModal.disconnect") || "Disconnect Discord"}
        description={t("discordModal.disconnectConfirm") || "Are you sure you want to disconnect Discord? This will remove Discord server access from your store configuration."}
        confirmText={t("discordModal.disconnect") || "Disconnect"}
        cancelText={t("discordModal.cancel") || "Cancel"}
        isDestructive
        isLoading={disconnecting}
      />
    </SideModal>
  );
}
