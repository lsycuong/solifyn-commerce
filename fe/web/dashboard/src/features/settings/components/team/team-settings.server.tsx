import { apiFetch, isRedirectError } from "@/lib/api-server";
import { cookies } from "next/headers";
import TeamSettingsClient from "./team-settings.client";
import { UserProfileResponse, TeamMember } from "../../types";

export default async function TeamSettings({ locale }: { locale: string }) {
  let user: UserProfileResponse;
  let teamMembers: TeamMember[] = [];
  let activeBusinessId: string | null = null;

  try {
    const cookieStore = await cookies();
    activeBusinessId = cookieStore.get("solifyn_active_business_id")?.value || null;

    const userRes = await apiFetch("/auth/me");
    user = userRes?.body || userRes;

    if (!activeBusinessId && user?.businesses && user.businesses.length > 0) {
      activeBusinessId = user.businesses[0].id;
    }

    if (activeBusinessId) {
      const teamRes = await apiFetch(`/business/${activeBusinessId}/team`);
      teamMembers = teamRes || [];
    }
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("[TeamSettings Server] Failed to prefetch data:", error);
    user = {
      firstName: "",
      lastName: "",
      email: "",
      avatarUrl: "",
      businesses: [],
      lastLoginAt: null,
      lastLoginIp: "",
      lastLoginLocation: "",
      currentLoginAt: null,
      currentLoginIp: "",
      currentLoginLocation: "",
    };
  }

  return (
    <TeamSettingsClient
      locale={locale}
      initialData={{
        user,
        teamMembers,
        activeBusinessId,
      }}
    />
  );
}
