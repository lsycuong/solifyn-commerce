"use client";

import { motion } from "framer-motion";
import { X, ShieldAlert, ExternalLink, FileText } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CopyButton } from "@/components/ui/CopyButton";

interface DisputeDetailsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDispute: any;
  t: any;
  router: any;
  onUpdateEvidence: (dispute: any) => void;
}

export function DisputeDetailsSidebar({
  isOpen,
  onClose,
  selectedDispute,
  t,
  router,
  onUpdateEvidence
}: DisputeDetailsSidebarProps) {
  if (!isOpen || !selectedDispute) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-end p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="relative w-full max-w-lg bg-white dark:bg-black h-full rounded-lg overflow-hidden border border-zinc-200 dark:border-white/10 flex flex-col"
      >
        <div className="p-4 border-b border-zinc-300 dark:border-zinc-800 flex items-center justify-between  dark:bg-zinc-200/[0.02]">
          <div>
            <h3 className="text-base  text-black dark:text-zinc-200 tracking-tight">{t('details.title')}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className=" text-zinc-400">{selectedDispute.whopId}</span>
              <CopyButton value={selectedDispute.whopId} className="!opacity-100" />
            </div>
          </div>
          <button onClick={onClose} className="p-1 bg-zinc-100 dark:bg-zinc-200/10 rounded-md transition-all group">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
          {/* Amount Hero Section */}
          <div className="flex flex-col items-center text-center space-y-4 py-6 rounded-lg  border border-zinc-200 dark:border-zinc-800 ">
            <div className="flex items-center gap-2.5">
              <StatusBadge status={selectedDispute.status} t={t} />
              {selectedDispute.visaRdr && (
                <span className={`px-2 py-0.5 rounded-md  bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800`}>
                  Visa RDR
                </span>
              )}


            </div>
            <div className="space-y-0.5">
              <h2 className="text-xl  text-black dark:text-zinc-200 tracking-tighter">
                {parseFloat(selectedDispute.amount).toLocaleString('en-US', { style: 'currency', currency: selectedDispute.currency || 'USD' })}
              </h2>
            </div>
          </div>

          {/* Transaction Info */}
          <div className="space-y-4">
            <h4 className=" text-zinc-400 flex items-center gap-2 px-0.5">
              <ShieldAlert className="w-3 h-3" />
              {t('details.context')}
            </h4>


            <div className="grid grid-cols-1 gap-3">
              <div className="p-3 rounded-lg  border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-white/[0.03] transition-all group" onClick={() => router.push(`/transactions/payments/${selectedDispute.paymentId}`)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className=" text-zinc-400">{t('details.originalPayment')}</p>
                      <p className="  text-zinc-900 dark:text-zinc-200 mt-0.5">{selectedDispute.payment?.whopId || selectedDispute.paymentId}</p>
                    </div>
                  </div>

                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>


              <div className="p-3 rounded-lg   border border-zinc-200 dark:border-zinc-800">
                <p className=" text-zinc-400">{t('details.createdDate')}</p>
                <p className=" text-zinc-900 dark:text-zinc-200 mt-0.5">{new Date(selectedDispute.createdAt).toLocaleString()}</p>
              </div>



              {selectedDispute.needsResponseBy && (
                <div className="p-3 rounded-lg bg-amber-50/50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/10">
                  <p className=" text-amber-600 dark:text-amber-400">{t('details.responseDeadline')}</p>
                  <p className=" text-amber-700 dark:text-amber-300 mt-0.5">{new Date(selectedDispute.needsResponseBy).toLocaleString()}</p>
                </div>

              )}

            </div>
          </div>

          {/* Reason Section */}
          {selectedDispute.reason && (
            <div className="space-y-4">
              <h4 className=" text-zinc-400 flex items-center gap-2 px-0.5">
                <FileText className="w-3 h-3" />
                {t('details.resolutionEvidence')}
              </h4>


              <div className="p-4 rounded-lg   border border-zinc-200 dark:border-zinc-800">
                <p className=" text-zinc-400 mb-2">{t('details.claimReason')}</p>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed ">

                  "{selectedDispute.reason}"
                </p>
              </div>

            </div>
          )}
        </div>

        <div className="p-5 border-t border-zinc-300 dark:border-zinc-800   flex flex-col gap-3">
          {selectedDispute.editable ? (
            <button
              onClick={() => onUpdateEvidence(selectedDispute)}
              className="w-full py-2 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg  flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98]"
            >
              {t('details.updateEvidence')}
            </button>

          ) : (
            <button
              onClick={onClose}
              className="w-full py-2 bg-zinc-100 dark:bg-zinc-200/5 text-zinc-600 dark:text-zinc-300  rounded-lg hover:bg-zinc-200 dark:hover:bg-white/10 transition-all active:scale-[0.98]"
            >
              {t('details.closeDetails')}
            </button>

          )}
        </div>
      </motion.div>
    </div>
  );
}
