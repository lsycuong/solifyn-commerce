import { apiFetch } from "@/lib/api";
import type { CreateBusinessPayload, BusinessResponse } from "../types";
import type { 
  OtpSendPayload, 
  OtpSendResponse, 
  OtpVerifyPayload, 
  VerifyOtpResponse 
} from "@/features/auth/types";

/**
 * Creates a full business profile for the authenticated merchant context.
 */
export async function createBusiness(payload: CreateBusinessPayload): Promise<BusinessResponse> {
  return apiFetch("/user/full-business", {
    method: "POST",
    body: payload,
  }) as Promise<BusinessResponse>;
}

/**
 * Initiates an OTP delivery to a prospective merchant's guest email address.
 */
export async function sendOtp(payload: OtpSendPayload): Promise<OtpSendResponse> {
  return apiFetch("/auth/otp/send", {
    method: "POST",
    body: payload,
    baseUrl: process.env.NEXT_PUBLIC_API_URL_LIVE,
  }) as Promise<OtpSendResponse>;
}

/**
 * Validates the verification OTP token to authenticate the user and obtain an access_token.
 */
export async function verifyOtp(payload: OtpVerifyPayload): Promise<VerifyOtpResponse> {
  return apiFetch("/auth/otp/verify", {
    method: "POST",
    body: payload,
  }) as Promise<VerifyOtpResponse>;
}
