import React, { useState, useEffect, useRef } from 'react';
import * as LucideIcons from 'lucide-react';
import { Loader2, X, ZoomIn, ZoomOut, Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { AuthModal } from '@/components/AuthModal';
import { useTranslations } from 'next-intl';

interface StorefrontChatProps {
  merchant: any;
  activeTab?: string;
}

export function StorefrontChat({ merchant, activeTab }: StorefrontChatProps) {
  const t = useTranslations('Storefront.chat');
  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<{ fileName: string; fileUrl: string; isImage: boolean; mimeType?: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [user, setUser] = useState<any>(null);
  // Lightbox
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  // Composer drag-resize
  const [composerHeight, setComposerHeight] = useState(100);
  const isDraggingComposer = useRef(false);
  const startDragY = useRef(0);
  const startDragHeight = useRef(0);

  const businessId = merchant.storePage?.businessId;
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isFirstLoad = useRef(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Composer drag handlers
  const handleComposerDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingComposer.current = true;
    startDragY.current = e.clientY;
    startDragHeight.current = composerHeight;
    document.addEventListener('mousemove', handleComposerDragMove);
    document.addEventListener('mouseup', handleComposerDragEnd);
  };

  const handleComposerDragMove = (e: MouseEvent) => {
    if (!isDraggingComposer.current) return;
    const deltaY = e.clientY - startDragY.current;
    const newTextareaH = startDragHeight.current - deltaY;
    if (newTextareaH >= 44 && newTextareaH <= 300) {
      setComposerHeight(newTextareaH);
    }
  };

  const handleComposerDragEnd = () => {
    isDraggingComposer.current = false;
    document.removeEventListener('mousemove', handleComposerDragMove);
    document.removeEventListener('mouseup', handleComposerDragEnd);
  };

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleComposerDragMove);
      document.removeEventListener('mouseup', handleComposerDragEnd);
    };
  }, []);

  useEffect(() => {
    setToken(localStorage.getItem("customer_token"));
  }, []);

  useEffect(() => {
    if (token) {
      apiFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => { if (res && !res.error) setUser(res); })
        .catch(err => console.error("Failed to load user info:", err));
    } else {
      setUser(null);
    }
  }, [token]);

  const handleUploadAttachment = async (file: File) => {
    const maxBytes = 3 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(t('fileSizeError') || 'File must be under 3MB');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await apiFetch("/upload", { method: "POST", body: formData });
      if (!uploadRes || !uploadRes.url) throw new Error("Upload failed");
      const fileUrl = uploadRes.url;
      const isImage = file.type.startsWith("image/");
      setAttachments(prev => [...prev, { fileName: file.name, fileUrl, isImage, mimeType: file.type }]);
    } catch (err: any) {
      toast.error(err.message || "Failed to upload file.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await handleUploadAttachment(files[0]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === 'file') {
        const file = items[i].getAsFile();
        if (file) { e.preventDefault(); await handleUploadAttachment(file); }
      }
    }
  };

  // Render a single message bubble's content (text only; images rendered separately)
  const renderTextContent = (msgContent: string) => {
    // Strip image and file markdown from the text bubble
    const stripped = msgContent
      .replace(/!\[.*?\]\(.*?\)/g, '')
      .replace(/\[.*?\]\(.*?\)/g, '')
      .trim();
    if (!stripped) return null;
    return <span className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">{stripped}</span>;
  };

  // Extract images and files from message markdown
  const parseMedia = (msgContent: string) => {
    const images: { name: string; url: string }[] = [];
    const files: { name: string; url: string }[] = [];
    const imageRegex = /!\[(.*?)\]\((.*?)\)/g;
    const fileRegex = /(?<!\!)\[(.*?)\]\((.*?)\)/g;
    let m;
    while ((m = imageRegex.exec(msgContent)) !== null) images.push({ name: m[1], url: m[2] });
    while ((m = fileRegex.exec(msgContent)) !== null) files.push({ name: m[1], url: m[2] });
    return { images, files };
  };

  const fetchChatMessages = async (tkn: string) => {
    try {
      const data = await apiFetch(`/chat/customer/messages/${businessId}`, {
        headers: { Authorization: `Bearer ${tkn}` }
      });
      setMessages(data || []);
    } catch (e) {
      console.error("Failed to load chat history:", e);
    }
  };

  const scrollToBottom = (behavior: 'auto' | 'smooth' = 'auto') => {
    const container = chatContainerRef.current;
    if (!container) return;
    if (behavior === 'smooth') {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    } else {
      container.scrollTop = container.scrollHeight;
    }
  };

  const isNearBottom = () => {
    const container = chatContainerRef.current;
    if (!container) return false;
    return container.scrollHeight - container.scrollTop - container.clientHeight < 150;
  };

  useEffect(() => {
    if (!token || !businessId) return;
    setLoading(true);
    fetchChatMessages(token).finally(() => setLoading(false));
    const interval = setInterval(() => { fetchChatMessages(token); }, 4000);
    return () => clearInterval(interval);
  }, [token, businessId]);

  useEffect(() => {
    if (messages.length > 0) {
      if (isFirstLoad.current) {
        if (activeTab === 'chat') {
          setTimeout(() => scrollToBottom('auto'), 100);
          isFirstLoad.current = false;
        }
      } else if (isNearBottom()) {
        setTimeout(() => scrollToBottom('smooth'), 50);
      }
    }
  }, [messages, activeTab]);

  useEffect(() => {
    if (activeTab === 'chat') {
      setTimeout(() => {
        scrollToBottom('auto');
      }, 100);
    }
  }, [activeTab]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasAttachments = attachments.length > 0;
    if ((!content.trim() && !hasAttachments) || !token) return;

    setSending(true);
    try {
      let finalContent = content.trim();
      if (hasAttachments) {
        const md = attachments.map(att =>
          att.isImage ? `![${att.fileName}](${att.fileUrl})` : `[${att.fileName}](${att.fileUrl})`
        ).join('\n');
        finalContent = finalContent ? `${finalContent}\n\n${md}` : md;
      }
      const newMsg = await apiFetch("/chat/customer/message", {
        method: "POST",
        body: { businessId, content: finalContent },
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(prev => [...prev, newMsg]);
      setContent("");
      setAttachments([]);
      setTimeout(() => scrollToBottom('smooth'), 50);
    } catch (err: any) {
      toast.error(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const storeName = merchant.storePage?.config?.content?.nav?.storeName || merchant.storeName || merchant.title || merchant.name || 'Merchant';
  const storeAvatar = merchant.avatarUrl || merchant.logoUrl || null;
  const storeInitial = (storeName || 'M').charAt(0).toUpperCase();

  const displayName = user ? (user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user.email || 'You')) : 'You';
  const userAvatar = user?.avatarUrl || null;
  const userInitial = (user?.firstName || user?.email || 'Y').charAt(0).toUpperCase();

  if (!token) {
    return (
      <div className="max-w-md mx-auto py-16 text-center border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4">
        <LucideIcons.MessageSquare className="w-12 h-12 text-zinc-400 mx-auto" />
        <h3 className="text-sm text-zinc-800 dark:text-zinc-200">{t('authTitle')}</h3>
        <p className="text-zinc-500 max-w-xs mx-auto">{t('authDesc')}</p>
        <button
          onClick={() => setIsAuthOpen(true)}
          className="px-6 py-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-xl hover:opacity-90 active:scale-95 transition-all cursor-pointer"
        >
          {t('loginBtn')}
        </button>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onSuccess={(tkn) => setToken(tkn)} />
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden flex flex-col shadow-lg" style={{ height: 700 }}>
        {/* Header */}
        <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-3 shrink-0 bg-white dark:bg-zinc-900/40">
          <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center border border-zinc-200 dark:border-zinc-800 shrink-0 bg-zinc-100 dark:bg-zinc-900">
            {storeAvatar ? (
              <img src={storeAvatar} alt="Store" className="w-full h-full object-cover" />
            ) : (
              <span className="text-zinc-600 dark:text-zinc-300 text-xs font-bold">{storeInitial}</span>
            )}
          </div>
          <div>
            <h3 className="text-zinc-900 dark:text-zinc-50 text-left">{t('headerTitle')}</h3>
          </div>
        </div>

        {/* Message list */}
        <div ref={chatContainerRef} className="flex-1 px-4 py-4 overflow-y-auto flex flex-col gap-4 custom-scrollbar">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="w-5 h-5 animate-spin text-current" />
              <span>{t('loadingMessages')}</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-zinc-400 p-6">
              <LucideIcons.MessageSquare className="w-8 h-8 opacity-20 mb-2" />
              <p>{t('noMessages')}</p>
            </div>
          ) : (
            messages.map((msg: any) => {
              const isMerchant = msg.senderType === "MERCHANT";
              const { images, files } = parseMedia(msg.content || '');
              const textPart = renderTextContent(msg.content || '');
              const avatarUrl = isMerchant ? storeAvatar : userAvatar;
              const initial = isMerchant ? storeInitial : userInitial;
              const name = isMerchant ? storeName : displayName;
              const hasContent = textPart || images.length > 0 || files.length > 0;
              if (!hasContent) return null;

              return (
                <div key={msg.id} className={`flex gap-2.5 max-w-[85%] ${!isMerchant ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0 mt-1">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-zinc-600 dark:text-zinc-300 text-xs font-bold">{initial}</span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    {/* Meta: name + time */}
                    <div className={`flex items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 ${!isMerchant ? 'justify-end' : ''}`}>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-300">{name}</span>
                      <span className="opacity-60">•</span>
                      <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {/* Images — outside bubble, clickable for lightbox */}
                    {images.length > 0 && (
                      <div className={`flex flex-col gap-2 ${!isMerchant ? 'items-end' : 'items-start'}`}>
                        {images.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => { setLightboxUrl(img.url); setLightboxZoom(1); }}
                            className="block rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 hover:opacity-90 transition-opacity cursor-zoom-in"
                            style={{ maxWidth: 260 }}
                          >
                            <img
                              src={img.url}
                              alt={img.name}
                              className="w-full h-auto max-h-52 object-cover"
                              onLoad={() => scrollToBottom('auto')}
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Text bubble */}
                    {textPart && (
                      <div className={`px-3.5 py-2 rounded-xl w-fit max-w-full ${!isMerchant
                        ? 'bg-zinc-950 text-zinc-200 dark:bg-zinc-100 dark:text-zinc-900 rounded-tr-none ml-auto'
                        : 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-200 rounded-tl-none'
                        }`}>
                        {textPart}
                      </div>
                    )}

                    {/* File attachments */}
                    {files.length > 0 && (
                      <div className={`flex flex-col gap-1.5 ${!isMerchant ? 'items-end' : 'items-start'}`}>
                        {files.map((file, idx) => (
                          <a
                            key={idx}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:opacity-90 transition-opacity text-xs text-zinc-700 dark:text-zinc-300 max-w-[240px]"
                          >
                            <LucideIcons.FileText className="w-4 h-4 text-zinc-500 shrink-0" />
                            <span className="font-medium truncate">{file.name}</span>
                            <Download className="w-3.5 h-3.5 text-zinc-400 ml-auto shrink-0" />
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
        {/* Composer */}
        <form onSubmit={handleSendMessage} id="storefront-composer" className="px-4 py-3 bg-transparent border-t border-zinc-200 dark:border-zinc-800 shrink-0 flex flex-col relative" style={{ height: composerHeight + 64 }}>
          {/* Drag handle */}
          <div
            onMouseDown={handleComposerDragStart}
            className="absolute top-0 left-0 right-0 h-3 -translate-y-1.5 cursor-row-resize group flex items-center justify-center z-10"
            title="Drag to resize"
          >
            <div className="w-10 h-1 rounded-full bg-zinc-200 dark:bg-zinc-800 group-hover:bg-zinc-400 dark:group-hover:bg-zinc-650 transition-colors" />
          </div>

          {/* Attachment list */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pb-2 select-none">
              {attachments.map((att, i) => (
                <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs">
                  {att.isImage ? (
                    <img src={att.fileUrl} alt={att.fileName} className="w-6 h-6 object-cover rounded" />
                  ) : (
                    <LucideIcons.FileText className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                  <span className="max-w-[120px] truncate font-medium text-zinc-700 dark:text-zinc-300">{att.fileName}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))}
                    className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Unified Input Card */}
          <div className="flex-1 flex flex-col bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm focus-within:border-zinc-400 dark:focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-zinc-400 dark:focus-within:ring-zinc-700 transition-all">
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onPaste={handlePaste}
              placeholder={t('placeholder')}
              className="w-full flex-1 p-3 text-sm bg-transparent text-zinc-900 dark:text-zinc-100 border-none outline-none focus:ring-0 resize-none placeholder-zinc-400 dark:placeholder-zinc-500"
              style={{ minHeight: 44 }}
            />

            {/* Action toolbar inside the card */}
            <div className="flex items-center justify-between px-3 py-2 bg-transparent border-t border-zinc-150 dark:border-zinc-800 shrink-0">
              <div className="flex items-center gap-2">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || sending}
                  className="p-2 hover:bg-zinc-205 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                  title="Attach a file"
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LucideIcons.Paperclip className="w-4 h-4" />}
                </button>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 hidden sm:inline">Max 3MB • Shift+Enter for new line</span>
              </div>

              <button
                type="submit"
                disabled={sending || uploading || (!content.trim() && attachments.length === 0)}
                className="px-3.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-200 dark:hover:bg-zinc-100 text-zinc-200 dark:text-zinc-950 transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin text-current" /> : <LucideIcons.Send className="w-3 h-3" />}
                <span>{t('sendBtn') || 'Send'}</span>
              </button>
            </div>
          </div>
        </form>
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
