import { apiFetch } from "@/lib/api";
import { Meter, MeterDetails } from "../types/meter";

export async function fetchMeters(status?: "active" | "archived" | "all"): Promise<Meter[]> {
  const query = status ? `?status=${status}` : '';
  const res = await apiFetch(`/meters${query}`);
  return res.items || res || [];
}

export async function fetchMeter(id: string, startDate?: string, endDate?: string): Promise<MeterDetails> {
  const params = new URLSearchParams();
  if (startDate) params.set("start_date", startDate);
  if (endDate) params.set("end_date", endDate);
  const query = params.toString() ? `?${params.toString()}` : "";
  return apiFetch(`/meters/${id}${query}`);
}

export async function createMeter(data: { name: string; eventName: string; aggregationType: string }): Promise<Meter> {
  return apiFetch("/meters", {
    method: "POST",
    body: data,
  });
}


export async function deleteMeter(id: string): Promise<void> {
  return apiFetch(`/meters/${id}`, {
    method: "DELETE",
  });
}

export async function unarchiveMeter(id: string): Promise<void> {
  return apiFetch(`/meters/${id}/unarchive`, {
    method: "PATCH",
  });
}
