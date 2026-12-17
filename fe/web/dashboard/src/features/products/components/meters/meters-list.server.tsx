import { apiFetch, isRedirectError } from "@/lib/api-server";
import { MetersView } from "./meters-view.client";
import { Meter, MeterDetails } from "../../types/meter";

interface MetersListProps {
  locale: string;
  selectedId?: string;
}

export async function MetersList({ locale, selectedId }: MetersListProps) {
  let meters: Meter[] = [];
  let initialMeterDetails: MeterDetails | null = null;

  try {
    const response = await apiFetch("/meters");
    meters = response.items || response || [];

    const effectiveId = selectedId || meters.filter(m => !m.archived)[0]?.id || meters[0]?.id;

    if (effectiveId) {
      initialMeterDetails = await apiFetch(`/meters/${effectiveId}`);
    }
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch meters on server:", error);
  }

  return (
    <MetersView
      initialMeters={meters}
      initialMeterDetails={initialMeterDetails}
      selectedIdFromUrl={selectedId}
      locale={locale}
    />
  );
}
