import { apiFetch } from "@/lib/api";
import { UserProfileResponse, Brand, CurrencyOption } from "../types";

export async function fetchMe(): Promise<UserProfileResponse> {
  const res = await apiFetch("/auth/me");
  return res?.body || res;
}

export async function fetchSupportedCurrencies(): Promise<CurrencyOption[]> {
  const res = await apiFetch("/checkout/supported-currencies");
  return (res?.body || res) || [];
}

export async function fetchBrands(): Promise<Brand[]> {
  const res = await apiFetch("/user/brands");
  return (res?.body || res) || [];
}
