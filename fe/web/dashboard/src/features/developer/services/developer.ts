import { apiFetch } from "@/lib/api";
import { 
  ApiKey, 
  CreatedApiKeyResponse, 
  WebhookEndpoint, 
  CreatedWebhookResponse, 
  WebhookDelivery 
} from "../types";

export async function fetchApiKeys(): Promise<ApiKey[]> {
  const res = await apiFetch("/developer/api-keys");
  return res || [];
}

export async function createApiKey(name: string, allowWrite: boolean): Promise<CreatedApiKeyResponse> {
  return apiFetch("/developer/api-keys", {
    method: "POST",
    body: { name, allowWrite },
  });
}

export async function deleteApiKey(id: string): Promise<{ success: boolean }> {
  return apiFetch(`/developer/api-keys/${id}`, {
    method: "DELETE",
  });
}

export async function fetchWebhookEndpoints(): Promise<WebhookEndpoint[]> {
  const res = await apiFetch("/developer/webhooks");
  return res || [];
}

export async function createWebhookEndpoint(
  url: string, 
  description: string, 
  events: string[]
): Promise<CreatedWebhookResponse> {
  return apiFetch("/developer/webhooks", {
    method: "POST",
    body: { url, description, events },
  });
}

export async function updateWebhookEndpoint(
  id: string, 
  body: { url?: string; description?: string; events?: string[]; status?: string }
): Promise<WebhookEndpoint> {
  return apiFetch(`/developer/webhooks/${id}`, {
    method: "PATCH",
    body,
  });
}

export async function deleteWebhookEndpoint(id: string): Promise<{ success: boolean }> {
  return apiFetch(`/developer/webhooks/${id}`, {
    method: "DELETE",
  });
}

export async function fetchWebhookDeliveries(endpointId: string): Promise<WebhookDelivery[]> {
  const res = await apiFetch(`/developer/webhooks/${endpointId}/deliveries`);
  return res || [];
}

export async function fetchWebhookPortalUrl(): Promise<{ url: string }> {
  return apiFetch("/developer/webhooks/app-portal");
}
