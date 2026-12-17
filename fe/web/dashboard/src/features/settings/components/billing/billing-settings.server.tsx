import { apiFetch, isRedirectError } from "@/lib/api-server";
import BillingSettingsClient from "./billing-settings.client";

export default async function BillingSettings({ locale }: { locale: string }) {
  let user: any = null;
  let billingHistory: any[] = [];
  let plans: any[] = [];

  try {
    const [userRes, billingHistoryRes, plansRes] = await Promise.all([
      apiFetch("/auth/me"),
      apiFetch("/user/billing/history"),
      apiFetch("/billing/plans", { isPublic: true }),   // public endpoint — no auth header needed
    ]);

    user = userRes?.body || userRes;
    billingHistory = (billingHistoryRes?.body || billingHistoryRes) || [];
    plans = (plansRes?.body || plansRes) || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to load plans & billing settings data:", error);
    user = {
      firstName: "",
      lastName: "",
      email: "",
      avatarUrl: "",
      plan: "STARTER",
      applicationFeePercent: 0.03,
      applicationFeeFlat: 0.15,
    };
  }

  return (
    <BillingSettingsClient
      locale={locale}
      initialData={{ user, billingHistory, plans }}
    />
  );
}
