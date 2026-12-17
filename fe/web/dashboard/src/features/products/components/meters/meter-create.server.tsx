import { Suspense } from "react";
import { apiFetch } from "@/lib/api-server";
import { Meter } from "../../types/meter";
import { MeterFormClient } from "./meter-form.client";
import { MeterFormSkeleton } from "./meter-form-skeleton";

interface MeterCreateServerProps {
  duplicateId?: string;
  locale: string;
}

export async function MeterCreateServer({ duplicateId, locale }: MeterCreateServerProps) {
  let initialData: Meter | undefined = undefined;

  if (duplicateId) {
    try {
      const res = await apiFetch(`/meters/${duplicateId}`);
      initialData = res?.body || res;
    } catch (error) {
      console.error("[MeterCreateServer] Failed to fetch meter for duplication:", error);
    }
  }

  return (
    <Suspense fallback={<MeterFormSkeleton />}>
      <MeterFormClient initialData={initialData} duplicateId={duplicateId} />
    </Suspense>
  );
}
