"use client";

import { useState, useId, useEffect } from "react";
import { motion } from "framer-motion";
import { RefreshCw, X, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useTranslations } from "next-intl";
import { getCurrencyDivisor } from "@/lib/currencies";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Payment {
  payment_id: string;
  total_amount: number;
  currency?: string;
  billing_reason?: string;
  product_cart?: any[];
}

interface RefundModalProps {
  payment: Payment;
  onClose: () => void;
  onSuccess: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function RefundModal({ payment, onClose, onSuccess }: RefundModalProps) {
  const t = useTranslations('Payments');

  /**
   * Idempotency Key: Generated once per modal mount.
   * This key is stable for the lifetime of the modal — if the user accidentally
   * clicks "Confirm" twice due to lag, the backend will detect the duplicate
   * and return the cached result without processing a second refund.
   */
  const idempotencyKey = useId().replace(/:/g, '') + '-' + payment.payment_id;

  const [fullPayment, setFullPayment] = useState<Payment | null>(
    payment.product_cart ? payment : null
  );
  const [amount, setAmount] = useState<number>(payment.total_amount || 0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false); // Prevents any re-submission after first success
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!payment.product_cart) {
      setLoading(true);
      apiFetch(`/payments/${payment.payment_id}`)
        .then((data: any) => {
          setFullPayment(data);
          if (data?.total_amount) {
            setAmount(data.total_amount || 0);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch payment details for refund modal:", err);
          setError("Failed to load payment details");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [payment.payment_id, payment.product_cart]);

  const activePayment = fullPayment || payment;

  const seatAddons = (activePayment.product_cart || []).slice(1);
  const showSeatSelection = seatAddons.length > 0;

  const [autoRevokeSeats, setAutoRevokeSeats] = useState(false);
  const [revokeQuantities, setRevokeQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (activePayment?.product_cart) {
      const addons = activePayment.product_cart.slice(1);
      const initialQtys: Record<string, number> = {};
      addons.forEach((item: any) => {
        initialQtys[item.id] = item.quantity || 0;
      });
      setRevokeQuantities(initialQtys);
    }
  }, [activePayment?.product_cart]);

  const handleSetRevokeQty = (productId: string, val: number, maxQty: number) => {
    const qty = Math.max(0, Math.min(maxQty, val));
    setRevokeQuantities(prev => ({
      ...prev,
      [productId]: qty
    }));
  };

  // Calculate LIFO deactivations warning
  const totalActiveDevices = (activePayment as any).license?.instancesCount || 0;
  const currentLimit = (activePayment as any).license?.activationLimit || 0;
  const totalRevoking = autoRevokeSeats ? Object.values(revokeQuantities).reduce((a, b) => a + b, 0) : 0;
  const newLimit = Math.max(0, currentLimit - totalRevoking);
  const devicesToDeactivate = newLimit < totalActiveDevices ? totalActiveDevices - newLimit : 0;

  const divisor = getCurrencyDivisor(activePayment.currency || 'USD');
  const isFull = Math.round(amount * divisor) === Math.round((activePayment.total_amount || 0) * divisor);

  const handleExecuteRefund = async () => {
    if (amount <= 0) {
      setError(t('refund.invalidAmountError'));
      return;
    }

    // Guard: prevent double-submission even before the API responds
    if (loading || submitted) return;

    setLoading(true);
    setError(null);

    try {
      const revokeSeatsPayload = autoRevokeSeats
        ? Object.entries(revokeQuantities)
          .map(([productId, quantity]) => ({ productId, quantity }))
          .filter(item => item.quantity > 0)
        : [];

      await apiFetch(`/payments/${activePayment.payment_id}/refund`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Math.round(amount * divisor),
          isFullRefund: isFull,
          idempotencyKey, // ← Sent on every attempt; backend deduplicates
          autoRevokeSeats,
          revokeSeats: revokeSeatsPayload,
        }),
      });

      setSubmitted(true); // Lock out any further submissions
      onSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('refund.processingError');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('en-US', {
      style: 'currency',
      currency: activePayment.currency || 'USD',
    });

  const isDisabled = loading || submitted || amount <= 0 || Math.round(amount * divisor) > Math.round((activePayment.total_amount || 0) * divisor);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Modal */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-[420px] bg-white dark:bg-[#0d0d0d] rounded-xl overflow-hidden border border-zinc-200/50 dark:border-white/10 shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-5 pt-5 flex items-start justify-between">
          <div className="w-10 h-10 rounded-md bg-zinc-50 dark:bg-zinc-200/5 flex items-center justify-center border border-zinc-100 dark:border-zinc-800">
            <RefreshCw className="w-5 h-5 text-zinc-900 dark:text-zinc-200" />
          </div>
          <button
            onClick={onClose}
            className="p-1 bg-zinc-100 dark:bg-zinc-200/10 rounded-md transition-colors"
            aria-label="Close refund modal"
          >
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Title */}
          <div className="space-y-1.5">
            <h3 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">
              {t('refund.issueRefund')}
            </h3>
            <p className="text-[13.5px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 leading-normal">
              {t('refund.issueRefundSubtitle')}
            </p>
          </div>

          {/* Amount Input */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className=" text-zinc-600 dark:text-zinc-300">
                {t('refund.refundAmount')} ({activePayment.currency || 'USD'})
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) =>
                  setAmount(parseFloat(e.target.value || '0'))
                }
                className="w-full px-3 mt-2 py-1.5 bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-white/10 rounded-md text-zinc-900 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white transition-all"
                placeholder="0.00"
                step="0.01"
                min="0"
                max={activePayment.total_amount || 0}
                disabled={loading || submitted}
              />
            </div>
            <div className="flex items-center justify-between px-0.5">
              <span className=" text-zinc-400">{t('refund.originalTotal')}</span>
              <span className=" text-zinc-600 dark:text-zinc-300">
                {formatCurrency(activePayment.total_amount || 0)}
              </span>
            </div>

            {showSeatSelection && (
              <div className="space-y-3.5">
                {/* Main Toggle Switch */}
                <div className="flex items-start justify-between gap-4 p-3 rounded-lg border border-zinc-200/60 dark:border-white/5 transition-all">
                  <div className="space-y-0.5">
                    <span className="text-[13px] font-medium text-zinc-700 dark:text-zinc-200 tracking-wide block">
                      Thu hồi ghế Add-on
                    </span>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 leading-snug tracking-wide block">
                      Cho phép lựa chọn số lượng ghế addon cần thu hồi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAutoRevokeSeats(!autoRevokeSeats)}
                    disabled={loading || submitted}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${autoRevokeSeats ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-800"
                      }`}
                    role="switch"
                    aria-checked={autoRevokeSeats}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white dark:bg-zinc-950 shadow ring-0 transition duration-200 ease-in-out ${autoRevokeSeats ? "translate-x-4" : "translate-x-0"
                        }`}
                    />
                  </button>
                </div>

                {/* Sub-list or Info shown only when toggle is ON */}
                {autoRevokeSeats && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-3 pl-3 border-l border-zinc-200 dark:border-zinc-800/80 animate-in fade-in"
                  >
                    <div className="space-y-2.5">
                      {seatAddons.map((item: any) => {
                        const currentRevokeQty = revokeQuantities[item.id] || 0;
                        return (
                          <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-zinc-200/60 dark:border-white/5 bg-zinc-50/50 dark:bg-zinc-200/[0.01]">
                            <div className="space-y-0.5">
                              <span className="text-[12.5px] font-medium text-zinc-900 dark:text-zinc-200 tracking-wide block">
                                {item.name}
                              </span>
                              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 tracking-wide block">
                                Hiện có: {item.quantity} ghế {item.refundedQuantity > 0 && `(Đã hoàn lại: ${item.refundedQuantity})`}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSetRevokeQty(item.id, currentRevokeQty - 1, item.quantity)}
                                disabled={loading || submitted || currentRevokeQty <= 0}
                                className="w-7 h-7 flex items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-555 hover:text-zinc-900 dark:hover:text-zinc-200 disabled:opacity-40 transition-colors"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                value={currentRevokeQty}
                                onChange={(e) => handleSetRevokeQty(item.id, parseInt(e.target.value) || 0, item.quantity)}
                                disabled={loading || submitted}
                                min="0"
                                max={item.quantity}
                                className="w-10 text-center text-xs font-semibold bg-transparent outline-none py-1 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-950 dark:text-zinc-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSetRevokeQty(item.id, currentRevokeQty + 1, item.quantity)}
                                disabled={loading || submitted || currentRevokeQty >= item.quantity}
                                className="w-7 h-7 flex items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-555 hover:text-zinc-900 dark:hover:text-zinc-200 disabled:opacity-40 transition-colors"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Warning message */}
                    {devicesToDeactivate > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-amber-50 dark:bg-amber-500/5 border border-amber-200/50 dark:border-amber-500/10 rounded-lg flex items-start gap-2.5 text-amber-600 dark:text-amber-400 text-[11.5px]"
                      >
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                        <p className="leading-normal tracking-wide">
                          Việc này sẽ tự động hủy kích hoạt {devicesToDeactivate} thiết bị đang hoạt động (theo thứ tự mới nhất đến cũ nhất).
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-red-50 dark:bg-red-500/5 border border-red-200/50 dark:border-red-500/10 rounded-lg flex items-start gap-2.5 text-red-600 dark:text-red-400 text-[12.5px] "
            >
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <p>{error}</p>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 py-1.5 px-4 bg-zinc-100 dark:bg-zinc-200/5 text-zinc-600 dark:text-zinc-300 rounded-lg hover:bg-zinc-200 dark:hover:bg-white/10 transition-all active:scale-[0.98]"
            >
              {t('actions.cancel')}
            </button>
            <button
              onClick={handleExecuteRefund}
              disabled={isDisabled}
              className="flex-[2]  py-1.5 px-4 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-black/5 dark:shadow-white/2"
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              {t('refund.confirmBtn')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
