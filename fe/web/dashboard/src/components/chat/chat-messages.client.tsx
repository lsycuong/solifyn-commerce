"use client";

import { useRef, useEffect, useState } from "react";
import { RefreshCw, User as UserIcon, Download, FileText, ImageIcon, VideoIcon, X, ZoomIn, ZoomOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";

export interface UnifiedMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  avatarUrl: string | null;
  role: 'MERCHANT' | 'CUSTOMER';
  createdAt: string;
  attachments?: {
    id: string;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    mimeType?: string;
  }[];
}

interface ChatMessagesProps {
  messages: UnifiedMessage[];
  loadingMessages: boolean;
  selectedCustomerId: string | null;
  selectedSession?: any;
  onBack?: () => void;
  onRefresh?: () => void;
  user?: any; // Current profile from useUser
  activeBusinessId?: string | null;
  viewerRole: 'merchant' | 'customer';
}

export function ChatMessages({
  messages,
  loadingMessages,
  selectedCustomerId,
  selectedSession,
  user,
  activeBusinessId,
  viewerRole,
}: ChatMessagesProps) {
  const t = useTranslations("SupportTickets");
  const tm = useTranslations("MerchantChat");
  const { isLive } = useUser();
  const platformBizId = isLive
    ? (process.env.NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_LIVE || "019ed52f-d93a-761d-b35d-db98828f89bd")
    : (process.env.NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_TEST || "019e9567-1f88-70d8-a267-3de499207c48");
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const isFirstLoad = useRef(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  const scrollToBottom = (behavior: 'auto' | 'smooth' = 'auto') => {
    const container = chatContainerRef.current;
    if (!container) return;
    if (behavior === 'smooth') {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    } else {
      container.scrollTop = container.scrollHeight;
    }
  };

  const isNearBottom = () => {
    const container = chatContainerRef.current;
    if (!container) return false;
    const threshold = 150;
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  };

  useEffect(() => {
    isFirstLoad.current = true;
  }, [selectedCustomerId]);

  const prevMessagesLength = useRef(messages.length);

  useEffect(() => {
    if (messages.length > 0) {
      const isNewMessage = messages.length > prevMessagesLength.current;
      const lastMessage = messages[messages.length - 1];
      const isLastMessageSelf = viewerRole === 'merchant' ? lastMessage.role === 'MERCHANT' : lastMessage.role === 'CUSTOMER';

      if (isFirstLoad.current) {
        setTimeout(() => scrollToBottom('auto'), 50);
        isFirstLoad.current = false;
      } else if (isNewMessage) {
        if (isLastMessageSelf || isNearBottom()) {
          setTimeout(() => scrollToBottom('smooth'), 50);
        }
      }
    }
    prevMessagesLength.current = messages.length;
  }, [messages, viewerRole]);

  const getFileIcon = (mime?: string) => {
    if (!mime) return <FileText className="w-4 h-4 text-zinc-400" />;
    if (mime.startsWith("image/")) return <ImageIcon className="w-4 h-4 text-emerald-400" />;
    if (mime.startsWith("video/")) return <VideoIcon className="w-4 h-4 text-blue-400" />;
    if (mime.includes("pdf")) return <FileText className="w-4 h-4 text-rose-400" />;
    return <FileText className="w-4 h-4 text-zinc-400" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Parse images and file links from markdown content or DB attachments array
  const parseMessageMedia = (msg: UnifiedMessage) => {
    const images: { name: string; url: string }[] = [];
    const files: { name: string; url: string; size?: number; mimeType?: string }[] = [];
    
    const content = msg.content || '';
    const imageRegex = /!\[(.*?)\]\((.*?)\)/g;
    const fileRegex = /(?<!\!)\[(.*?)\]\((.*?)\)/g;
    let m;
    while ((m = imageRegex.exec(content)) !== null) {
      images.push({ name: m[1], url: m[2] });
    }
    while ((m = fileRegex.exec(content)) !== null) {
      files.push({ name: m[1], url: m[2] });
    }

    // Strip images and file links from text bubble content
    let stripped = content
      .replace(/!\[(.*?)\]\((.*?)\)/g, '')
      .replace(/(?<!\!)\[(.*?)\]\((.*?)\)/g, '')
      .trim();

    // Check if stripped is HTML content
    const isHtmlContent = /<[a-z/][\s\S]*>/i.test(stripped);
    let html = stripped;
    if (!isHtmlContent) {
      html = stripped
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br />");
    }

    // Also process DB attachments array if any (for TicketMessage sync)
    if (msg.attachments && msg.attachments.length > 0) {
      for (const att of msg.attachments) {
        const isAlreadyParsedImage = images.some(img => img.url === att.fileUrl);
        const isAlreadyParsedFile = files.some(f => f.url === att.fileUrl);
        if (!isAlreadyParsedImage && !isAlreadyParsedFile) {
          if (att.mimeType?.startsWith('image/')) {
            images.push({ name: att.fileName, url: att.fileUrl });
          } else {
            files.push({ name: att.fileName, url: att.fileUrl, size: att.fileSize, mimeType: att.mimeType });
          }
        }
      }
    }

    return { images, files, html };
  };

  const selectedCustomerName = selectedSession?.customer
    ? `${selectedSession.customer.firstName || ""} ${selectedSession.customer.lastName || ""}`.trim() || selectedSession.customer.email
    : "Customer";

  return (
    <>
      {/* Header (rendered only when in merchant view mode) */}
      {viewerRole === 'merchant' && (
        <div className="px-4 py-2 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-zinc-200/50 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0">
              {selectedSession?.customer?.avatarUrl ? (
                <img src={selectedSession.customer.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-4 h-4 text-zinc-500" />
              )}
            </div>
            <div className="text-left">
              <h3 className="text-zinc-900 dark:text-zinc-200 leading-tight">{selectedCustomerName}</h3>
              <p className="text-zinc-650 dark:text-zinc-400 mt-0.5 truncate max-w-[200px] sm:max-w-xs">{selectedSession?.customer?.email}</p>
              {activeBusinessId === platformBizId && selectedSession?.customer?.businessPlan && (
                <div className="mt-1 flex items-center gap-1.5 flex-wrap select-none">
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold uppercase tracking-wider border border-blue-200 dark:border-blue-900/40">
                    {selectedSession.customer.businessPlan} Plan
                  </span>
                  {selectedSession.customer.businessTitle && (
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 italic">
                      ({selectedSession.customer.businessTitle})
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages Body */}
      <div
        ref={chatContainerRef}
        className="flex-1 p-4 overflow-y-auto space-y-6 custom-scrollbar bg-zinc-50/20 dark:bg-[#070707]/10 flex flex-col"
      >
        {loadingMessages && messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-500">
            <RefreshCw className="w-5 h-5 animate-spin text-current" />
            <span className="text-[10px]">{tm("loadingMessages")}</span>
          </div>
        ) : (
          messages.map((msg) => {
            const isSelf = viewerRole === 'merchant' ? msg.role === 'MERCHANT' : msg.role === 'CUSTOMER';
            const senderName = msg.senderName;
            const avatarUrl = msg.avatarUrl;
            const initials = (msg.senderName?.[0] || "?").toUpperCase();

            const { images, files, html } = parseMessageMedia(msg);

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isSelf ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* User Avatar */}
                <div className="w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-300 text-xs font-semibold overflow-hidden shrink-0 mt-1 select-none">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                {/* Bubble details */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className={`flex items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 ${isSelf ? 'justify-end' : ''}`}>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-300">{senderName}</span>
                    <span className="opacity-65">•</span>
                    <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  {/* Images — outside bubble, clickable for lightbox, border only */}
                  {images.length > 0 && (
                    <div className={`flex flex-col gap-2 ${isSelf ? 'items-end' : 'items-start'}`}>
                      {images.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => { setLightboxUrl(img.url); setLightboxZoom(1); }}
                          className="block rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 hover:opacity-90 transition-opacity cursor-zoom-in shadow-sm"
                          style={{ maxWidth: 260 }}
                        >
                          <img
                            src={img.url}
                            alt={img.name}
                            className="w-full h-auto max-h-52 object-cover"
                            onLoad={() => {
                               if (isNearBottom()) {
                                 scrollToBottom('auto');
                               }
                             }}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Text bubble */}
                  {html.trim() && (
                    <div
                      className={`py-2 px-4 rounded-lg border text-sm leading-relaxed w-fit max-w-full ${isSelf
                        ? 'bg-blue-600 dark:bg-blue-600 text-zinc-200 dark:text-zinc-50 border-transparent rounded-tr-none ml-auto'
                        : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-200 border-transparent rounded-tl-none'
                        }`}
                    >
                      <div
                        className={`${isSelf ? 'prose-invert text-zinc-200 prose-a:text-blue-200' : 'prose dark:prose-invert text-inherit prose-a:text-blue-550'} max-w-none text-[13px] leading-relaxed prose-p:my-1`}
                        dangerouslySetInnerHTML={{ __html: html }}
                      />
                    </div>
                  )}

                  {/* File attachments — rendered nicely under message */}
                  {files.length > 0 && (
                    <div className={`flex flex-col gap-1.5 mt-2 ${isSelf ? 'items-end' : 'items-start'}`}>
                      {files.map((file, idx) => (
                        <a
                          key={idx}
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border hover:opacity-90 transition-opacity text-xs w-72 max-w-full ${
                            isSelf
                              ? "bg-blue-700/10 border-blue-500/20 text-zinc-200"
                              : "bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          {getFileIcon(file.mimeType)}
                          <span className="font-medium truncate max-w-[150px]">{file.name}</span>
                          <div className="flex items-center gap-1 ml-auto shrink-0 select-none opacity-60">
                            <span className="text-[9px]">{file.size ? formatFileSize(file.size) : ""}</span>
                            <Download className="w-3.5 h-3.5" />
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Image Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <div className="relative flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxUrl}
              alt="Preview"
              className="max-w-[90vw] max-h-[80vh] rounded-lg shadow-2xl transition-transform"
              style={{ transform: `scale(${lightboxZoom})`, transformOrigin: 'center' }}
            />
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur px-4 py-2 rounded-xl border border-white/10">
              <button onClick={() => setLightboxZoom(z => Math.max(0.5, z - 0.25))} className="p-1 text-white/80 hover:text-white transition-colors"><ZoomOut className="w-5 h-5" /></button>
              <span className="text-white/70 text-xs font-mono w-10 text-center">{Math.round(lightboxZoom * 100)}%</span>
              <button onClick={() => setLightboxZoom(z => Math.min(4, z + 0.25))} className="p-1 text-white/80 hover:text-white transition-colors"><ZoomIn className="w-5 h-5" /></button>
              <div className="w-px h-4 bg-white/20 mx-1" />
              <a href={lightboxUrl} download className="p-1 text-white/80 hover:text-white transition-colors"><Download className="w-5 h-5" /></a>
              <button onClick={() => setLightboxUrl(null)} className="p-1 text-white/80 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
