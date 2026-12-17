"use client";

import React, { useRef, useState, useEffect } from "react";
import { Paperclip, X, FileText, Send, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

interface ChatComposerProps {
  messageInput: string;
  setMessageInput: (val: string) => void;
  attachments: { fileName: string; fileUrl: string; isImage?: boolean; mimeType?: string; fileSize?: number }[];
  setAttachments: React.Dispatch<React.SetStateAction<any[]>>;
  uploading: boolean;
  sending: boolean;
  onSend: (e: React.FormEvent) => void;
  onUpload: (file: File) => Promise<void>;
  placeholder?: string;
}

export function ChatComposer({
  messageInput,
  setMessageInput,
  attachments,
  setAttachments,
  uploading,
  sending,
  onSend,
  onUpload,
  placeholder,
}: ChatComposerProps) {
  const t = useTranslations("MerchantChat");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [composerHeight, setComposerHeight] = useState(140);
  const isDraggingComposer = useRef(false);

  const handleComposerMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingComposer.current = true;
    document.addEventListener("mousemove", handleComposerMouseMove);
    document.addEventListener("mouseup", handleComposerMouseUp);
  };

  const handleComposerMouseMove = (e: MouseEvent) => {
    if (!isDraggingComposer.current) return;
    const container = document.getElementById("merchant-composer-container");
    if (container) {
      const rect = container.getBoundingClientRect();
      const newHeight = rect.bottom - e.clientY;
      if (newHeight >= 100 && newHeight <= 400) {
        setComposerHeight(newHeight);
      }
    }
  };

  const handleComposerMouseUp = () => {
    isDraggingComposer.current = false;
    document.removeEventListener("mousemove", handleComposerMouseMove);
    document.removeEventListener("mouseup", handleComposerMouseUp);
  };

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleComposerMouseMove);
      document.removeEventListener("mouseup", handleComposerMouseUp);
    };
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await onUpload(files[0]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === 'file') {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          await onUpload(file);
        }
      }
    }
  };

  return (
    <div
      id="merchant-composer-container"
      style={{ height: `${composerHeight}px` }}
      className="px-4 py-3 bg-transparent border-t border-zinc-200 dark:border-zinc-800 shrink-0 flex flex-col relative"
    >
      {/* Drag resize handle */}
      <div
        onMouseDown={handleComposerMouseDown}
        className="absolute top-0 left-0 right-0 h-3 -translate-y-1.5 cursor-row-resize bg-transparent hover:bg-zinc-200/30 dark:hover:bg-zinc-800/30 transition-all z-20 flex items-center justify-center animate-fade-in"
        title="Drag to resize"
      >
        <div className="w-12 h-1 rounded-full bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-400 dark:hover:bg-zinc-650 transition-colors" />
      </div>

      <form
        onSubmit={onSend}
        className="flex-1 flex flex-col min-h-0 justify-between select-none"
      >
        {/* Attachment list */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2 select-none shrink-0">
            {attachments.map((att, i) => {
              const isImg = att.isImage || att.mimeType?.startsWith("image/");
              return (
                <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs">
                  {isImg ? (
                    <img src={att.fileUrl} alt={att.fileName} className="w-6 h-6 object-cover rounded" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                  <span className="max-w-[120px] truncate font-medium text-zinc-700 dark:text-zinc-300">{att.fileName}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))}
                    className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Unified Input Card */}
        <div className="flex-1 flex flex-col bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm focus-within:border-zinc-400 dark:focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-zinc-400 dark:focus-within:ring-zinc-700 transition-all">
          {/* Textarea */}
          <textarea
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend(e as any);
              }
            }}
            placeholder={placeholder || t("replyPlaceholder")}
            className="w-full flex-1 p-3 text-xs bg-transparent text-zinc-900 dark:text-zinc-100 border-none outline-none focus:ring-0 resize-none placeholder-zinc-450 dark:placeholder-zinc-500"
            style={{ minHeight: 44 }}
          />

          {/* Action toolbar inside the card */}
          <div className="flex items-center justify-between px-3 py-2 bg-transparent border-t border-zinc-150 dark:border-zinc-800 shrink-0">
            <div className="flex items-center gap-2 select-none">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || sending}
                className="p-2 hover:bg-zinc-205 dark:hover:bg-zinc-800 text-zinc-555 dark:text-zinc-400 rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                title={t("attachFiles")}
              >
                {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Paperclip className="w-3.5 h-3.5" />}
              </button>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-500 hidden sm:inline">{t("fileSpecs")}</span>
            </div>

            <button
              type="submit"
              disabled={sending || uploading || (!messageInput.trim() && attachments.length === 0)}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-200 dark:hover:bg-zinc-150 text-zinc-200 dark:text-zinc-950 transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            >
              {sending ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-current" /> : <Send className="w-3.5 h-3.5" />}
              <span>{t("send")}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
