import { apiFetch, isRedirectError } from "@/lib/api-server";
import { CollectionsTable } from "./collections-table.client";

export async function CollectionsList() {
  let collections = [];
  try {
    collections = await apiFetch("/collections");
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch collections on server:", error);
  }

  return <CollectionsTable initialCollections={collections} />;
}
