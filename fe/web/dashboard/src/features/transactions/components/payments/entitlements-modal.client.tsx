"use client";

import { useState } from "react";
import { Download, Key, FileText, X, Copy, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface EntitlementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  view: "files" | "license" | null;
  files: any[];
  licenseKey?: string;
  t: any;
}

export function EntitlementsModal({ isOpen, onClose, view, files, licenseKey, t }: EntitlementsModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (licenseKey) {
      navigator.clipboard.writeText(licenseKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && view && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-end p-4 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl overflow-hidden flex flex-col h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg  text-zinc-900 dark:text-zinc-200">
                {view === "files" ? t("Entitlements.modal.filesTitle") : t("Entitlements.modal.licenseTitle")}
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              {view === "files" ? (
                <div className="space-y-4">
                  {files.map((file: any, idx: number) => (
                    <div key={idx} className="group p-5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-white/10 transition-all duration-300">
                      <div className="flex items-start gap-4 mb-5">
                        <div className="w-12 h-12 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className=" text-zinc-900 dark:text-zinc-200 truncate">
                            {file.name}
                          </p>
                          <p className="text-zinc-600 dark:text-zinc-300 mt-0.5">
                            {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type || 'File'}
                          </p>
                        </div>
                      </div>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-11 rounded-xl bg-zinc-900 dark:bg-zinc-200 flex items-center justify-center gap-2  text-zinc-200 dark:text-black hover:opacity-90 active:scale-[0.98] transition-all "
                      >
                        <Download className="w-4 h-4" />
                        {t("Entitlements.modal.downloadAsset")}
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-col items-center text-center">
                    <div className="w-13 h-13 rounded-lg bg-zinc-900 dark:bg-zinc-200 flex items-center justify-center text-zinc-200 dark:text-black mb-3 ">
                      <Key className="w-6 h-6" />
                    </div>
                    <div className="w-full border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 mb-3">
                      <code className="text-lg md:text-xl   text-zinc-900 dark:text-zinc-200 break-all select-all tracking-tight">
                        {licenseKey}
                      </code>
                    </div>

                    <button
                      onClick={handleCopy}
                      className="w-full h-12 rounded-lg bg-zinc-900 dark:bg-zinc-200 flex items-center justify-center gap-2  text-zinc-200 dark:text-black hover:opacity-90 active:scale-[0.98] transition-all "
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          {t("Entitlements.modal.copied")}
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          {t("Entitlements.modal.copyToClipboard")}
                        </>
                      )}
                    </button>
                  </div>

                  <div className="px-4 py-3 rounded-lg bg-blue-50/50 dark:bg-blue-500/5 border border-blue-100/50 dark:border-blue-500/10">
                    <p className="leading-relaxed text-blue-600/80 dark:text-blue-400/80  text-center">
                      {t("Entitlements.modal.securelyStored")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
