export interface User {
  id: string;
  email: string;
  isOnboarded: boolean;
  createdAt: string;
  updatedAt: string;
  businesses?: Array<{ id: string; title: string }>;
}

export interface VerifyOtpResponse {
  access_token: string;
  user: User;
}

export interface OtpSendResponse {
  message?: string;
  success?: boolean;
}

export interface OtpSendPayload {
  email: string;
}

export interface OtpVerifyPayload {
  email: string;
  code: string;
}
