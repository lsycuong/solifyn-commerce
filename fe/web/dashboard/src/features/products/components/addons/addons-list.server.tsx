import { apiFetch, isRedirectError } from "@/lib/api-server";
import { AddonsTable } from "./addons-table.client";

export async function AddonsList() {
  let addons = [];
  try {
    addons = await apiFetch("/products/all-addons/list");
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch addons on server:", error);
  }

  return <AddonsTable initialAddons={addons} />;
}
