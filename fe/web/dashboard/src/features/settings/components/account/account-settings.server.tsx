import { apiFetch, isRedirectError } from "@/lib/api-server";
import { UserProfileResponse } from "../../types";
import AccountSettingsClient from "./account-settings.client";

export default async function AccountSettings({ locale }: { locale: string }) {
  let userData: UserProfileResponse;

  try {
    const res = await apiFetch("/auth/me");
    userData = res?.body || res;
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("[AccountSettings Server] Failed to fetch user profile:", error);
    // Graceful degradation: pass safe defaults if fetch fails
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
    <AccountSettingsClient
      locale={locale}
      initialData={{ user: userData }}
    />
  );
}
