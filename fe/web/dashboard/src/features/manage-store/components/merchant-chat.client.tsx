"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { AlertCircle, MessageSquare, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";
import { apiFetch, getActiveSession } from "@/lib/api";
import { toast } from "sonner";
import { ChatSession, ChatMessage } from "../types";
import { ChatSessions } from "./chat/chat-sessions.client";
import { ChatMessages } from "@/components/chat/chat-messages.client";
import { ChatComposer } from "@/components/chat/chat-composer.client";

export function MerchantChatClient() {
  const t = useTranslations("MerchantChat");
  const { activeBusinessId, user } = useUser();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");

  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [attachments, setAttachments] = useState<{ fileName: string; fileUrl: string; isImage: boolean; mimeType?: string }[]>([]);
  const [uploading, setUploading] = useState(false);

  const fetchSessions = useCallback(async (showLoading = false) => {
    if (!activeBusinessId) return;
    if (showLoading) setLoadingSessions(true);
    try {
      const data = await apiFetch("/chat/merchant/sessions");
      setSessions(data || []);
    } catch (e: any) {
      console.error("Failed to load chat sessions:", e);
    } finally {
      if (showLoading) setLoadingSessions(false);
    }
  }, [activeBusinessId]);

  const fetchMessages = useCallback(async (customerId: string, showLoading = false) => {
    if (!activeBusinessId) return;
    if (showLoading) setLoadingMessages(true);
    try {
      const data = await apiFetch(`/chat/merchant/messages/${customerId}`);
      setMessages(data || []);
    } catch (e: any) {
      console.error("Failed to load messages:", e);
    } finally {
      if (showLoading) setLoadingMessages(false);
    }
  }, [activeBusinessId]);

  const prevActiveBusinessId = useRef(activeBusinessId);
  useEffect(() => {
    if (activeBusinessId) {
      fetchSessions(true);
      if (prevActiveBusinessId.current !== activeBusinessId) {
        setSelectedCustomerId(null);
        setMessages([]);
      }
      prevActiveBusinessId.current = activeBusinessId;
    }
  }, [activeBusinessId, fetchSessions]);

  useEffect(() => {
    if (!activeBusinessId) return;

    const interval = setInterval(() => {
      fetchSessions(false);
      if (selectedCustomerId) {
        fetchMessages(selectedCustomerId, false);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [activeBusinessId, selectedCustomerId, fetchSessions, fetchMessages]);

  const handleSelectSession = (customerId: string) => {
    setSelectedCustomerId(customerId);
    fetchMessages(customerId, true);
  };

  const handleUploadAttachment = async (file: File) => {
    const maxBytes = 3 * 1024 * 1024; // 3MB
    if (file.size > maxBytes) {
      toast.error("File size must be under 3MB!");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const { apiUrl, token } = getActiveSession();
      const res = await fetch(`${apiUrl}/upload`, {
        method: "POST",
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
        body: formData
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      const fileUrl = data.url.startsWith("http") ? data.url : `${apiUrl}${data.url.startsWith("/") ? data.url : `/${data.url}`}`;
      const isImage = file.type.startsWith("image/");

      setAttachments(prev => [...prev, { fileName: file.name, fileUrl, isImage, mimeType: file.type }]);
    } catch (err: any) {
      toast.error(err.message || "Failed to upload file.");
    } finally {
      setUploading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasAttachments = attachments.length > 0;
    if ((!messageInput.trim() && !hasAttachments) || !selectedCustomerId || !activeBusinessId) return;

    setSending(true);
    let finalContent = messageInput.trim();
    if (hasAttachments) {
      const attachmentsMarkdown = attachments.map(att =>
        att.isImage ? `![${att.fileName}](${att.fileUrl})` : `[${att.fileName}](${att.fileUrl})`
      ).join('\n');
      finalContent = finalContent ? `${finalContent}\n\n${attachmentsMarkdown}` : attachmentsMarkdown;
    }

    setMessageInput("");
    setAttachments([]);

    try {
      const newMsg = await apiFetch("/chat/merchant/message", {
        method: "POST",
        body: { customerId: selectedCustomerId, content: finalContent },
      });
      setMessages((prev) => [...prev, newMsg]);
      fetchSessions(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to send message.");
      setMessageInput(messageInput);
    } finally {
      setSending(false);
    }
  };

  const selectedSession = sessions.find((s) => s.customerId === selectedCustomerId);

  const mappedMessages = messages.map((msg) => {
    const isMerchant = msg.senderType === "MERCHANT";
    const senderName = isMerchant
      ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "You"
      : `${selectedSession?.customer?.firstName || ""} ${selectedSession?.customer?.lastName || ""}`.trim() || "Customer";
    const avatarUrl = (isMerchant ? user?.avatarUrl : selectedSession?.customer?.avatarUrl) ?? null;

    return {
      id: msg.id,
      content: msg.content,
      senderId: msg.senderId,
      senderName,
      avatarUrl,
      role: msg.senderType,
      createdAt: msg.createdAt,
    };
  });

  if (!activeBusinessId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500">
        <AlertCircle className="w-12 h-12 text-zinc-400 mb-3" />
        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-200">{t("noBusiness")}</h3>
        <p className="text-sm text-zinc-500 max-w-xs mt-1">{t("noBusinessDesc")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[450px]">

      {/* Main View Grid */}
      <div className="flex-1 flex overflow-hidden gap-6 mt-4 relative">
        <ChatSessions
          sessions={sessions}
          selectedCustomerId={selectedCustomerId}
          loadingSessions={loadingSessions}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSelectSession={handleSelectSession}
          activeBusinessId={activeBusinessId}
        />

        <div className={`flex-1 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#090909]/60 backdrop-blur-md overflow-hidden ${!selectedCustomerId ? 'hidden lg:flex justify-center items-center p-8' : 'flex'}`}>
          {!selectedCustomerId ? (
            <div className="text-center text-zinc-400 dark:text-zinc-650 max-w-sm select-none p-6 border border-zinc-200/50 dark:border-zinc-800 bg-white/50 dark:bg-[#0c0c0c]/30 rounded-2xl flex flex-col items-center justify-center gap-3">
              <MessageSquare className="w-10 h-10 opacity-20 text-zinc-600 dark:text-zinc-400" />
              <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{t("selectCustomer")}</h3>
              <p className="text-xs mt-1 mb-2">{t("selectCustomerDesc")}</p>
            </div>
          ) : (
            <>
              <ChatMessages
                messages={mappedMessages}
                loadingMessages={loadingMessages}
                selectedCustomerId={selectedCustomerId}
                selectedSession={selectedSession}
                onBack={() => setSelectedCustomerId(null)}
                onRefresh={() => fetchMessages(selectedCustomerId, true)}
                user={user}
                activeBusinessId={activeBusinessId}
                viewerRole="merchant"
              />
              <ChatComposer
                messageInput={messageInput}
                setMessageInput={setMessageInput}
                attachments={attachments}
                setAttachments={setAttachments}
                uploading={uploading}
                sending={sending}
                onSend={handleSendMessage}
                onUpload={handleUploadAttachment}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
