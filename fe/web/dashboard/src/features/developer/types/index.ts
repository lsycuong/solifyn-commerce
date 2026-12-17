export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  status: string;
  allowWrite: boolean;
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface CreatedApiKeyResponse {
  id: string;
  name: string;
  prefix: string;
  status: string;
  apiKey: string;
  allowWrite: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  description: string;
  events: string[];
  status: string;
  maskedSecret: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatedWebhookResponse {
  id: string;
  url: string;
  description: string;
  events: string[];
  status: string;
  secret: string;
  createdAt: string;
}

export interface WebhookDelivery {
  id: string;
  endpointId: string;
  event: string;
  payload: any;
  responseStatus: number | null;
  responseBody: string | null;
  durationMs: number | null;
  status: string;
  createdAt: string;
}
