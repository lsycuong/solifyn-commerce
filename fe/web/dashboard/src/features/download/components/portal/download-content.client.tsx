"use client";

import { useState, useEffect } from "react";
import {
  Download, Lock, FileText, ArrowRight,
  RefreshCcw, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DownloadPaymentInfo, LicenseInfo } from "../../types";
import { verifyLicense, activateLicense } from "../../services/download";

interface Props {
  payment: DownloadPaymentInfo;
  paymentId: string;
}

export function DownloadContent({ payment, paymentId }: Props) {
  const [licenseKey, setLicenseKey] = useState("");
  const [license, setLicense] = useState<LicenseInfo | null>(null);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    // Restore license key from session storage
    const savedKey = sessionStorage.getItem(`license_${paymentId}`);
    if (savedKey) {
      setLicenseKey(savedKey);
      handleVerify(savedKey);
    }
  }, [paymentId]);

  const getDeviceId = () => {
    if (typeof window === 'undefined') return 'server';
    let id = localStorage.getItem('fyn_device_id');
    if (!id) {
      id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('fyn_device_id', id);
    }
    return id;
  };

  const handleVerify = async (keyOverride?: string) => {
    const key = keyOverride || licenseKey;
    if (!key) return;

    setVerifying(true);
    setError("");
    try {
      const res = await verifyLicense(payment.productId, key, paymentId);

      if (res.success) {
        setLicense(res.license);
        sessionStorage.setItem(`license_${paymentId}`, key);

        // Record usage (auto-activate for web browser)
        const deviceId = getDeviceId();
        const browserName = navigator.userAgent.split(') ')[0].split(' (')[1] || 'Web Browser';

        await activateLicense({
          productId: payment.productId,
          key,
          instanceName: browserName,
          instanceId: deviceId,
          paymentId
        });

        // Refresh to get updated download counts
        const refreshRes = await verifyLicense(payment.productId, key, paymentId);
        setLicense(refreshRes.license);
      }
    } catch (err: any) {
      setError(err.message || "Invalid license key. Please try again.");
      sessionStorage.removeItem(`license_${paymentId}`);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="lg:col-span-8 space-y-10">
      <AnimatePresence mode="wait">
        {license ? (
          <motion.div
            key="assets"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            {/* License Key Info Card */}
            <div className="p-6 rounded-2xl bg-zinc-900 text-zinc-200 shadow-xl shadow-zinc-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className=" text-zinc-400  mb-1">Your License Key</p>
                  <p className=" text-lg  tracking-wider">{license.key}</p>
                </div>
                <div className="px-3 py-1 bg-white/10 rounded-full  ">
                  {license.status}
                </div>
              </div>

              {license.activationMessage && (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-zinc-300  leading-relaxed italic">
                  "{license.activationMessage}"
                </div>
              )}
            </div>

            {/* Assets Section */}
            <section>
              <h2 className="text-xs  text-zinc-400  mb-6 flex items-center gap-3">
                <Download className="w-4 h-4" />
                Digital Assets
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {payment.files?.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-5 rounded-2xl bg-white border border-zinc-200 hover: hover:border-zinc-300 transition-all group"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-xl bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:text-zinc-900 transition-colors">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <p className=" text-zinc-900">{file.name}</p>
                        <p className="text-zinc-600 dark:text-zinc-300 ">
                          {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type || 'Binary'}
                        </p>
                      </div>
                    </div>
                    <a
                      href={file.url || license.product?.digitalLink || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 px-6 rounded-xl bg-zinc-900 text-zinc-200  hover:bg-black transition-all flex items-center gap-2 shadow-lg shadow-zinc-200 active:scale-[0.98]"
                    >
                      Download
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="verification"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-10 rounded-3xl bg-white border border-zinc-200 text-center shadow-xl shadow-zinc-200/50"
          >
            <div className="w-16 h-16 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center mx-auto mb-10 text-zinc-400">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-xl  text-zinc-900 mb-4">Verification Required</h2>
            <p className="text-zinc-600 dark:text-zinc-300 mb-12 max-w-sm mx-auto leading-relaxed ">
              Please provide your license key to unlock your digital content and manage device activations.
            </p>

            <div className="space-y-4 max-w-md mx-auto">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                  className="w-full px-8 py-4 rounded-2xl border border-zinc-200 bg-zinc-50/30 focus:bg-white focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 outline-none transition-all  text-center text-xl  placeholder:text-zinc-200 tracking-wider"
                />
              </div>

              {error && (
                <p className="text-red-500  bg-red-50 py-3 rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-1">
                  {error}
                </p>
              )}

              <button
                onClick={() => handleVerify()}
                disabled={verifying || !licenseKey}
                className="w-full py-4 bg-zinc-900 text-zinc-200 rounded-2xl  hover:bg-black active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-30 shadow-xl shadow-zinc-200 group"
              >
                {verifying ? (
                  <RefreshCcw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Verify & Access Assets
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
