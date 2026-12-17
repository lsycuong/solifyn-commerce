import { apiFetch } from "@/lib/api";
import { 
  DownloadPaymentInfo, 
  VerifyLicenseResponse, 
  ActivateLicenseResponse 
} from "../types";

/**
 * Fetches public payment information for the download portal.
 */
export async function getDownloadPaymentInfo(id: string, fetcher = apiFetch): Promise<DownloadPaymentInfo> {
  return fetcher(`/payments/download/${id}`, { isPublic: true });
}

/**
 * Verifies a license key for a specific product and payment.
 */
export async function verifyLicense(
  productId: string, 
  key: string, 
  paymentId: string
): Promise<VerifyLicenseResponse> {
  return apiFetch(`/licenses/verify`, {
    method: 'POST',
    body: { productId, key, paymentId },
    isPublic: true
  });
}

/**
 * Activates a device/instance for a license.
 */
export async function activateLicense(payload: {
  productId: string;
  key: string;
  instanceName: string;
  instanceId: string;
  paymentId: string;
}): Promise<ActivateLicenseResponse> {
  return apiFetch(`/licenses/activate`, {
    method: 'POST',
    body: payload,
    isPublic: true
  });
}

/**
 * Deactivates a specific instance.
 */
export async function deactivateInstance(instanceId: string): Promise<{ success: boolean }> {
  return apiFetch(`/licenses/deactivate/${instanceId}`, {
    method: 'POST',
    isPublic: true
  });
}
