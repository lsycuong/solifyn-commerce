import { apiFetch, isRedirectError } from "@/lib/api-server";
import { UserProfileResponse } from "../../types";
import RecoverySettingsClient from "./recovery-settings.client";

export default async function RecoverySettings({ locale }: { locale: string }) {
  let userData: UserProfileResponse;

  try {
    const res = await apiFetch("/auth/me");
    userData = res?.body || res;
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("[RecoverySettings Server] Failed to fetch user profile:", error);
    // Secure safe fallbacks
    userData = {
      firstName: "",
      lastName: "",
      email: "",
      avatarUrl: "",
      lastLoginAt: null,
      lastLoginIp: "",
      lastLoginLocation: "",
      currentLoginAt: null,
      currentLoginIp: "",
      currentLoginLocation: "",
    };
  }

  return (
    <RecoverySettingsClient
      locale={locale}
      initialData={{ user: userData }}
    />
  );
}
