import { apiFetch, isRedirectError } from "@/lib/api-server";
import { UserProfileResponse, CurrencyOption, Brand } from "../../types";
import BusinessSettingsClient from "./business-settings.client";

export default async function BusinessSettings({ locale }: { locale: string }) {
  let user: UserProfileResponse;
  let currencies: CurrencyOption[] = [];
  let brands: Brand[] = [];

  try {
    const [userRes, currenciesRes, brandsRes] = await Promise.all([
      apiFetch("/auth/me"),
      apiFetch("/checkout/supported-currencies"),
      apiFetch("/user/brands")
    ]);

    user = userRes?.body || userRes;
    currencies = (currenciesRes?.body || currenciesRes) || [];
    brands = (brandsRes?.body || brandsRes) || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    user = {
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
    <BusinessSettingsClient
      locale={locale}
      initialData={{ user, currencies, brands }}
    />
  );
}
