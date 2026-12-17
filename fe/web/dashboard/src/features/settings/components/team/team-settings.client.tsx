"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { apiFetch } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { Toast } from "@/components/ui/Toast";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import SettingsTabs from "../shared/settings-tabs.client";
import TeamMemberTable from "./TeamMemberTable.client";
import InviteTeamModal from "./InviteTeamModal.client";
import { TeamMember, TeamSettingsInitialData } from "../../types";

interface TeamSettingsClientProps {
  locale: string;
  initialData: TeamSettingsInitialData;
}

export default function TeamSettingsClient({ initialData }: TeamSettingsClientProps) {
  const t = useTranslations("TeamSettings");
  const { activeBusinessId, user: currentUser } = useUser();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialData.teamMembers);
  const [loading, setLoading] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Actions loading state
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null);

  // Toast state
  const [toast, setToast] = useState<{ isOpen: boolean; message: string; type: "success" | "error" }>({
    isOpen: false,
    message: "",
    type: "success",
  });

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ isOpen: true, message, type });
  }, []);

  // Determine role of the current user on the active business
  const activeBusiness = currentUser?.businesses?.find((b) => b.id === activeBusinessId);
  const isOwner = activeBusiness?.ownerUserId === currentUser?.id;
  const currentMember = teamMembers.find((m) => m.userId === currentUser?.id);
  const currentUserRole = isOwner ? "owner" : currentMember?.role || "viewer";

  // Reload member list when active business changes
  const fetchMembers = useCallback(async (bizId: string) => {
    setLoading(true);
    try {
      const res = await apiFetch(`/business/${bizId}/team`);
      setTeamMembers(res || []);
    } catch (err: unknown) {
      console.error("[TeamSettings] Failed to fetch team members:", err);
      const msg = err instanceof Error ? err.message : "Failed to load team members";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (activeBusinessId) {
      fetchMembers(activeBusinessId);
    }
  }, [activeBusinessId, fetchMembers]);

  // Resend invitation
  const handleResend = async (member: TeamMember) => {
    setResendingId(member.id);
    try {
      await apiFetch(`/business/${activeBusinessId}/team/${member.id}/resend`, {
        method: "POST",
      });
      showToast(t("resendSuccess"));
    } catch (err: unknown) {
      console.error("[TeamSettings] Resend error:", err);
      const msg = err instanceof Error ? err.message : t("resendError");
      showToast(msg, "error");
    } finally {
      setResendingId(null);
    }
  };

  // Remove member
  const handleRemove = async () => {
    if (!memberToRemove) return;
    setRemovingId(memberToRemove.id);
    try {
      await apiFetch(`/business/${activeBusinessId}/team/${memberToRemove.id}`, {
        method: "DELETE",
      });
      showToast(t("removeSuccess"));
      setMemberToRemove(null);
      if (activeBusinessId) {
        await fetchMembers(activeBusinessId);
      }
    } catch (err: unknown) {
      console.error("[TeamSettings] Remove error:", err);
      const msg = err instanceof Error ? err.message : t("removeError");
      showToast(msg, "error");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
      <SettingsTabs />

      {/* Header and Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
            {t("title")}
          </h1>
          <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 leading-relaxed">{t("subtitle")}</p>
        </div>
        {currentUserRole !== "viewer" && (
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="inline-flex items-center gap-2 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black hover:bg-zinc-900 dark:hover:bg-zinc-100 px-3 py-2 rounded-lg transition duration-300 active:scale-95 cursor-pointer font-semibold"
          >
            <span>{t("inviteBtn")}</span>
          </button>
        )}
      </div>

      {/* Team Members Data Table */}
      <TeamMemberTable
        teamMembers={teamMembers}
        loading={loading}
        currentUserRole={currentUserRole}
        onResendInvite={handleResend}
        onRemoveMember={setMemberToRemove}
        resendingId={resendingId}
        removingId={removingId}
      />

      {/* Invite Modal */}
      <InviteTeamModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        currentUserRole={currentUserRole}
        activeBusinessId={activeBusinessId}
        onSuccess={async () => {
          if (activeBusinessId) {
            await fetchMembers(activeBusinessId);
          }
        }}
        showToast={showToast}
      />

      {/* Remove Confirm Modal */}
      <ConfirmModal
        isOpen={memberToRemove !== null}
        onClose={() => setMemberToRemove(null)}
        onConfirm={handleRemove}
        title={t("removeTitle")}
        description={
          <span>
            Are you sure you want to remove <strong>{memberToRemove?.email}</strong> from the team? They will
            lose access to this business dashboard immediately.
          </span>
        }
        confirmText="Remove Member"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={removingId !== null}
      />

      {/* Toast Messages */}
      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
}
