"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldAlert, FileText, Upload, File, CheckCircle2 } from "lucide-react";
import { FileUploader } from "@/components/ui/FileUploader";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";


interface EvidenceForm {
  customer_name: string;
  customer_email_address: string;
  billing_address: string;
  product_description: string;
  service_date: string;
  access_activity_log: string;
  refund_policy_disclosure: string;
  refund_refusal_explanation: string;
  cancellation_policy_disclosure: string;
  notes: string;
  cancellation_policy_attachment: { id: string, filename?: string } | null;
  customer_communication_attachment: { id: string, filename?: string } | null;
  refund_policy_attachment: { id: string, filename?: string } | null;
  uncategorized_attachment: { id: string, filename?: string } | null;
}

interface EvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSubmitting: boolean;
  evidenceForm: EvidenceForm;
  setEvidenceForm: (form: EvidenceForm) => void;
  onUpdate: () => Promise<void>;
  onSubmit: () => Promise<void>;
  apiError?: string | null;
  apiSuccess?: string | null;
}


export function EvidenceModal({
  isOpen,
  onClose,
  isSubmitting,
  evidenceForm,
  setEvidenceForm,
  onUpdate,
  onSubmit,
  apiError,
  apiSuccess: successMsg
}: EvidenceModalProps) {

  const t = useTranslations("Disputes.evidenceModal");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});


  // Clear errors when modal opens or closes

  useEffect(() => {
    if (!isOpen) setLocalErrors({});
  }, [isOpen]);

  const handleFinalSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!evidenceForm.customer_name) newErrors.customer_name = t("required");
    if (!evidenceForm.customer_email_address) newErrors.customer_email_address = t("required");
    if (!evidenceForm.product_description) newErrors.product_description = t("required");
    if (!evidenceForm.service_date) newErrors.service_date = t("required");


    if (Object.keys(newErrors).length > 0) {
      setLocalErrors(newErrors);
      return;
    }

    setLocalErrors({});
    await onSubmit();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-4xl bg-white dark:bg-black max-h-[90vh] rounded-xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-white/10 flex flex-col"
          >
            <div className="p-3 border-b border-zinc-300 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg  text-black dark:text-zinc-200 tracking-tight">{t("title")}</h3>
                <p className="text-zinc-600 dark:text-zinc-300 mt-0.5">{t("description")}</p>
              </div>

              <button onClick={onClose} className="p-1.5 bg-zinc-100 dark:bg-zinc-200/10 rounded-lg transition-all">
                <X className="w-4.5 h-4.5 text-zinc-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Customer & Transaction */}
                <div className="space-y-6">
                  <div className="space-y-4 p-5 rounded-lg  dark:bg-zinc-200/[0.01] border border-zinc-300 dark:border-zinc-800">
                    <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-wider">{t("customerDetails")}</h4>
                    <div className="space-y-4">
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("fullName")} <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          value={evidenceForm.customer_name}
                          onChange={e => {
                            setEvidenceForm({ ...evidenceForm, customer_name: e.target.value });
                            if (localErrors.customer_name) setLocalErrors({ ...localErrors, customer_name: "" });
                          }}
                          placeholder={t("fullNamePlaceholder")}
                          className={`w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border ${localErrors.customer_name ? 'border-red-500' : 'border-zinc-200 dark:border-white/10'} rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all`}
                        />
                        {localErrors.customer_name && <p className="text-red-500 mt-1 ml-0.5">{localErrors.customer_name}</p>}
                      </div>
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("emailAddress")} <span className="text-red-500">*</span></label>
                        <input
                          type="email"
                          value={evidenceForm.customer_email_address}
                          onChange={e => {
                            setEvidenceForm({ ...evidenceForm, customer_email_address: e.target.value });
                            if (localErrors.customer_email_address) setLocalErrors({ ...localErrors, customer_email_address: "" });
                          }}
                          placeholder={t("emailPlaceholder")}
                          className={`w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border ${localErrors.customer_email_address ? 'border-red-500' : 'border-zinc-200 dark:border-white/10'} rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all`}
                        />
                        {localErrors.customer_email_address && <p className="text-red-500 mt-1 ml-0.5">{localErrors.customer_email_address}</p>}
                      </div>
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("billingAddress")}</label>
                        <textarea
                          value={evidenceForm.billing_address}
                          onChange={e => setEvidenceForm({ ...evidenceForm, billing_address: e.target.value })}
                          placeholder={t("billingPlaceholder")}

                          rows={3}
                          className="w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all resize-y min-h-[80px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-5 rounded-lg  dark:bg-zinc-200/[0.01] border border-zinc-300 dark:border-zinc-800">
                    <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-wider">{t("serviceInformation")}</h4>
                    <div className="space-y-4">
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("productDescription")} <span className="text-red-500">*</span></label>
                        <textarea
                          value={evidenceForm.product_description}
                          onChange={e => {
                            setEvidenceForm({ ...evidenceForm, product_description: e.target.value });
                            if (localErrors.product_description) setLocalErrors({ ...localErrors, product_description: "" });
                          }}
                          placeholder={t("productDescriptionPlaceholder")}
                          rows={4}
                          className={`w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border ${localErrors.product_description ? 'border-red-500' : 'border-zinc-200 dark:border-white/10'} rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all resize-y min-h-[100px]`}
                        />
                        {localErrors.product_description && <p className="text-red-500 mt-1 ml-0.5">{localErrors.product_description}</p>}
                      </div>
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("serviceDeliveryDate")} <span className="text-red-500">*</span></label>

                        <input
                          type="date"
                          value={evidenceForm.service_date}
                          onChange={e => {
                            setEvidenceForm({ ...evidenceForm, service_date: e.target.value });
                            if (localErrors.service_date) setLocalErrors({ ...localErrors, service_date: "" });
                          }}
                          className={`w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border ${localErrors.service_date ? 'border-red-500' : 'border-zinc-200 dark:border-white/10'} rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all`}
                        />
                        {localErrors.service_date && <p className="text-red-500 mt-1 ml-0.5">{localErrors.service_date}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Additional Context - Balanced on Left (Desktop) */}
                  <div className="space-y-4 p-5 rounded-lg  dark:bg-zinc-200/[0.01] border border-zinc-300 dark:border-zinc-800 h-fit">
                    <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-wider">{t("additionalContext")}</h4>
                    <div className="space-y-4">
                      <textarea
                        value={evidenceForm.notes}
                        onChange={e => setEvidenceForm({ ...evidenceForm, notes: e.target.value })}
                        placeholder={t("notesPlaceholder")}
                        rows={8}
                        className="w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all resize-y min-h-[180px]"
                      />
                      <FileUploader
                        label={t("otherEvidence")}
                        initialFile={evidenceForm.uncategorized_attachment as any}
                        onUploadSuccess={(id) => setEvidenceForm({ ...evidenceForm, uncategorized_attachment: { id } })}
                        onClear={() => setEvidenceForm({ ...evidenceForm, uncategorized_attachment: null })}
                      />
                    </div>
                  </div>
                </div>


                {/* Right Column: Policies & Notes */}
                <div className="space-y-6">
                  <div className="space-y-4 p-5 rounded-lg  dark:bg-zinc-200/[0.01] border border-zinc-300 dark:border-zinc-800">
                    <h4 className=" text-zinc-900 dark:text-zinc-200 tracking-wider">{t("evidencePolicies")}</h4>
                    <div className="space-y-4">
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("accessActivityLog")}</label>
                        <textarea
                          value={evidenceForm.access_activity_log}
                          onChange={e => setEvidenceForm({ ...evidenceForm, access_activity_log: e.target.value })}
                          placeholder={t("accessActivityLogPlaceholder")}
                          rows={5}
                          className="w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg  focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all resize-y min-h-[120px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <FileUploader
                          label={t("customerCommunication")}
                          initialFile={evidenceForm.customer_communication_attachment as any}

                          onUploadSuccess={(id) => setEvidenceForm({ ...evidenceForm, customer_communication_attachment: { id } })}
                          onClear={() => setEvidenceForm({ ...evidenceForm, customer_communication_attachment: null })}
                        />
                      </div>
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("refundPolicyDisclosure")}</label>
                        <textarea
                          value={evidenceForm.refund_policy_disclosure}
                          onChange={e => setEvidenceForm({ ...evidenceForm, refund_policy_disclosure: e.target.value })}
                          placeholder={t("refundPolicyPlaceholder")}
                          rows={3}
                          className="w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all resize-y min-h-[80px]"
                        />
                        <div className="mt-2">
                          <FileUploader
                            label={t("refundPolicyDocument")}
                            initialFile={evidenceForm.refund_policy_attachment as any}

                            onUploadSuccess={(id) => setEvidenceForm({ ...evidenceForm, refund_policy_attachment: { id } })}
                            onClear={() => setEvidenceForm({ ...evidenceForm, refund_policy_attachment: null })}
                          />
                        </div>
                      </div>
                      <div>
                        <label className=" text-zinc-400 ml-0.5">{t("cancellationPolicyDisclosure")}</label>
                        <textarea
                          value={evidenceForm.cancellation_policy_disclosure}
                          onChange={e => setEvidenceForm({ ...evidenceForm, cancellation_policy_disclosure: e.target.value })}
                          placeholder={t("cancellationPolicyPlaceholder")}
                          rows={3}
                          className="w-full mt-1.5 px-4 py-2.5 bg-white dark:bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg focus:ring-1 focus:ring-black dark:focus:ring-white/20 outline-none transition-all resize-y min-h-[80px]"
                        />
                        <div className="mt-2">
                          <FileUploader
                            label={t("cancellationPolicyDocument")}
                            initialFile={evidenceForm.cancellation_policy_attachment as any}

                            onUploadSuccess={(id) => setEvidenceForm({ ...evidenceForm, cancellation_policy_attachment: { id } })}
                            onClear={() => setEvidenceForm({ ...evidenceForm, cancellation_policy_attachment: null })}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="p-5 border-t border-zinc-300 dark:border-zinc-800 /50 dark:bg-zinc-200/[0.01] flex items-center justify-between gap-4">
              <div className="flex-1 flex items-center gap-2">
                {apiError ? (
                  <div className="flex items-center gap-2 text-red-500 animate-in fade-in slide-in-from-left-2 duration-300">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="">{apiError}</span>
                  </div>
                ) : successMsg ? (
                  <div className="flex items-center gap-2 text-emerald-500 animate-in fade-in slide-in-from-left-2 duration-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="">{successMsg}</span>
                  </div>
                ) : (

                  <div className="flex items-center gap-2 text-zinc-400">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span className=" italic">{t("accuracyWarning")}</span>
                  </div>
                )}

              </div>
              <div className="flex items-center gap-2.5">
                <button
                  disabled={isSubmitting}
                  onClick={onUpdate}
                  className="px-5 py-2 bg-white dark:bg-zinc-200/5 border border-zinc-200 dark:border-white/10 text-black dark:text-zinc-200 rounded-md  hover: dark:hover:bg-white/10 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {isSubmitting ? t("saving") : t("saveDraft")}
                </button>
                <button
                  disabled={isSubmitting}
                  onClick={handleFinalSubmit}
                  className="px-5 py-2 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-md  hover:opacity-90 transition-all  active:scale-[0.98] disabled:opacity-50"
                >
                  {isSubmitting ? t("submitting") : t("submitProcessor")}
                </button>

              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
