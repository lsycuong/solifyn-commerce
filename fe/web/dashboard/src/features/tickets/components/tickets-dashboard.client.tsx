"use client";

import { useState, useEffect, useCallback } from "react";
import { MessageSquare, RefreshCw, Plus, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

import { Ticket, TicketStatus, TicketDepartment } from "../types";
import { fetchTickets, fetchTicketDetails, createTicket, replyTicket, updateTicket } from "../services/tickets";
import { TicketsList } from "./tickets-list.client";
import { ChatMessages } from "@/components/chat/chat-messages.client";
import { ChatComposer } from "@/components/chat/chat-composer.client";
import { TicketsAdminPanel } from "./tickets-admin-panel.client";
import { TicketsCreateModal } from "./tickets-create-modal.client";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export function TicketsDashboard() {
  const { user, activeBusinessId, isLive } = useUser();
  const t = useTranslations("SupportTickets");
  const isAdmin = user?.role === "ADMIN";
  const platformBizId = isLive
    ? (process.env.NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_LIVE || "019ed52f-d93a-761d-b35d-db98828f89bd")
    : (process.env.NEXT_PUBLIC_PLATFORM_TICKET_BUSINESS_ID_TEST || "019e9567-1f88-70d8-a267-3de499207c48");
  const isPlatformAgent = activeBusinessId === platformBizId;
  const isAuthorizedAgent = isAdmin || isPlatformAgent;

  const getDepartmentLabel = (dept: TicketDepartment) => {
    const depts = {
      TECHNICAL: t("deptTechnical"),
      SALES: t("deptSales"),
      ACCOUNTING: t("deptAccounting"),
      CUSTOMER_SERVICE: t("deptCustomerService")
    };
    return depts[dept] || dept;
  };

  // Data States
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Hydration-safe initial load from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const persistedId = localStorage.getItem("solifyn_selected_ticket_id");
      if (persistedId) setSelectedTicketId(persistedId);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (selectedTicketId) {
        localStorage.setItem("solifyn_selected_ticket_id", selectedTicketId);
      } else {
        localStorage.removeItem("solifyn_selected_ticket_id");
      }
    }
  }, [selectedTicketId]);

  // Loaders
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [replying, setReplying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingProperties, setUpdatingProperties] = useState(false);
  const [uploading, setUploading] = useState(false);

  // UI States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [replyAttachments, setReplyAttachments] = useState<any[]>([]);
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("ALL");
  const [filterPriority, setFilterPriority] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterPlan, setFilterPlan] = useState("ALL");

  const loadTicketsList = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoadingTickets(true);
      const data = await fetchTickets();
      setTickets(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load tickets");
    } finally {
      if (!silent) setLoadingTickets(false);
    }
  }, []);

  const loadDetails = useCallback(async (id: string) => {
    try {
      setLoadingDetails(true);
      const data = await fetchTicketDetails(id);
      setSelectedTicket(data);
      setReplyContent("");
      setReplyAttachments([]);
    } catch (err: any) {
      toast.error(err.message || "Failed to load ticket details");
      setSelectedTicketId(null);
      setSelectedTicket(null);
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  useEffect(() => {
    loadTicketsList();
  }, [loadTicketsList]);

  // Clean up selected ticket if it is not in the list of tickets and the user is not an agent
  useEffect(() => {
    if (tickets.length > 0 && selectedTicketId && !loadingTickets) {
      const exists = tickets.some((tk) => tk.id === selectedTicketId);
      if (!exists && !isAuthorizedAgent) {
        setSelectedTicketId(null);
        setSelectedTicket(null);
      }
    }
  }, [tickets, selectedTicketId, loadingTickets, isAuthorizedAgent]);

  useEffect(() => {
    if (selectedTicketId) loadDetails(selectedTicketId);
    else setSelectedTicket(null);
  }, [selectedTicketId, loadDetails]);

  // Polling for tickets list and selected ticket details (silently every 4 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTickets()
        .then((data) => {
          setTickets(data);
        })
        .catch((err) => console.error("Error polling tickets:", err));

      if (selectedTicketId) {
        fetchTicketDetails(selectedTicketId)
          .then((data) => {
            setSelectedTicket(data);
          })
          .catch((err) => console.error("Error polling ticket details:", err));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [selectedTicketId]);

  // File Upload Helper Capped at 10MB
  const uploadFileToServer = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error(`${file.name}: ${t("errors.fileTooLarge") || "File size too large (Max 10MB)"}`);
      return null;
    }
    const formData = new FormData();
    formData.append("file", file);
    try {
      const data = await apiFetch("/upload", { method: "POST", body: formData });
      return data && data.url ? { fileName: file.name, fileUrl: data.url, fileSize: file.size, mimeType: file.type } : null;
    } catch {
      toast.error(`Upload error: ${file.name}`);
      return null;
    }
  };

  const handleCreateTicket = async (formData: any) => {
    try {
      setSubmitting(true);
      const data = await createTicket(formData);
      toast.success(t("createSuccess"));
      setIsCreateOpen(false);
      await loadTicketsList();
      setSelectedTicketId(data.id);
    } catch (err: any) {
      toast.error(err.message || "Failed to create support ticket");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedTicketId || !selectedTicket) return;
    const contentToSend = replyContent;
    const attachmentsToSend = replyAttachments;
    if (!contentToSend.trim() && attachmentsToSend.length === 0) return;

    // Optimistic update: clear composer immediately and append message locally
    setReplyContent("");
    setReplyAttachments([]);

    try {
      setReplying(true);
      const newMessage = await replyTicket(selectedTicketId, { content: contentToSend, attachments: attachmentsToSend });
      toast.success(t("replySuccess"));

      // Silently refresh in background — no loadingDetails spinner
      if (newMessage) {
        setSelectedTicket(prev => prev ? {
          ...prev,
          messages: [...(prev.messages || []), newMessage]
        } : prev);
      } else {
        // Fallback: silent full refresh without loading spinner
        fetchTicketDetails(selectedTicketId).then(data => setSelectedTicket(data)).catch(() => { });
      }
      loadTicketsList(true);
    } catch (err: any) {
      toast.error(err.message || "Failed to send reply");
      // Restore on error
      setReplyContent(contentToSend);
      setReplyAttachments(attachmentsToSend);
    } finally {
      setReplying(false);
    }
  };

  const handleUpdateStatus = async (status: TicketStatus) => {
    if (!selectedTicketId) return;
    try {
      setUpdatingProperties(true);
      await updateTicket(selectedTicketId, { status });
      toast.success(t("updateSuccess"));
      await loadDetails(selectedTicketId);
      loadTicketsList();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    } finally {
      setUpdatingProperties(false);
    }
  };

  const handleUpdateProperty = async (field: 'priority' | 'department', value: any) => {
    if (!selectedTicketId || !isAuthorizedAgent) return;
    try {
      setUpdatingProperties(true);
      await updateTicket(selectedTicketId, { [field]: value });
      toast.success(t("updateSuccess"));
      await loadDetails(selectedTicketId);
      loadTicketsList();
    } catch (err: any) {
      toast.error(err.message || `Failed to update ${field}`);
    } finally {
      setUpdatingProperties(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-130px)] max-w-8xl mx-auto px-6 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col mt-6 sm:flex-row sm:items-center justify-between gap-4 ">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <MessageSquare className="w-5.5 h-5.5 text-zinc-600 dark:text-zinc-400" />
            {t("title")}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={() => setIsCreateOpen(true)} className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all font-semibold text-xs ">
            <Plus className="w-3.5 h-3.5" />
            {t("createBtn")}
          </button>
        </div>
      </div>

      {/* Main dashboard view */}
      <div className="flex-1 flex overflow-hidden gap-6 mt-4 relative">
        <TicketsList
          tickets={tickets} selectedTicketId={selectedTicketId} onSelectTicket={setSelectedTicketId}
          searchQuery={searchQuery} setSearchQuery={setSearchQuery}
          filterDepartment={filterDepartment} setFilterDepartment={setFilterDepartment}
          filterPriority={filterPriority} setFilterPriority={setFilterPriority}
          filterStatus={filterStatus} setFilterStatus={setFilterStatus}
          filterPlan={filterPlan} setFilterPlan={setFilterPlan}
          loadingTickets={loadingTickets} isAdmin={isAdmin}
          onCreateClick={() => setIsCreateOpen(true)}
          activeBusinessId={activeBusinessId}
        />        <div className={`flex-1 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#090909]/60 backdrop-blur-md overflow-hidden ${!selectedTicketId ? 'hidden lg:flex justify-center items-center p-8' : 'flex'}`}>
          {!selectedTicketId ? (
            <div className="text-center text-zinc-400 dark:text-zinc-650 max-w-sm select-none p-6 border border-zinc-200/50 dark:border-zinc-800 bg-white/50 dark:bg-[#0c0c0c]/30 rounded-2xl flex flex-col items-center justify-center gap-3">
              <MessageSquare className="w-10 h-10 opacity-20 text-zinc-600 dark:text-zinc-400" />
              <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                {tickets.length === 0 ? t("title") : t("ticketDetails")}
              </h3>
              <p className="text-xs mt-1 mb-2">
                {tickets.length === 0
                  ? t("subtitle")
                  : t("selectTicket")}
              </p>
              {tickets.length === 0 && (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="px-4 py-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 text-xs font-semibold rounded-lg hover:opacity-90 active:scale-95 transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t("createBtn")}
                </button>
              )}
            </div>
          ) : loadingDetails || !selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-zinc-655 dark:text-zinc-400">
              <RefreshCw className="w-5 h-5 animate-spin text-zinc-500" />
              <p className="text-[10px]">Loading details...</p>
            </div>
          ) : (
            (() => {
              const supportName = selectedTicket?.supportBrand?.name || "Solifyn Support";
              const supportAvatar = selectedTicket?.supportBrand?.logoUrl || "/logo-dark.svg";

              const activeBusiness = user?.businesses?.find(b => b.id === activeBusinessId);
              const mappedMessages = (selectedTicket.messages || []).map((msg) => {
                const isMsgSenderAdmin = msg.senderId !== selectedTicket.userId;

                let senderName = "";
                let avatarUrl: string | null = null;

                if (isMsgSenderAdmin) {
                  senderName = supportName;
                  avatarUrl = supportAvatar;
                } else {
                  // Message from the ticket creator (merchant/customer)
                  const isViewerCreator = user?.id === selectedTicket.userId;
                  if (isViewerCreator && activeBusiness) {
                    senderName = activeBusiness.title;
                    avatarUrl = activeBusiness.logoUrl || msg.sender?.avatarUrl || null;
                  } else {
                    senderName = `${msg.sender?.firstName || ""} ${msg.sender?.lastName || ""}`.trim() || "Merchant";
                    avatarUrl = msg.sender?.avatarUrl || null;
                  }
                }

                return {
                  id: msg.id,
                  content: msg.content,
                  senderId: msg.senderId,
                  senderName,
                  avatarUrl,
                  role: isMsgSenderAdmin ? ("MERCHANT" as const) : ("CUSTOMER" as const),
                  createdAt: msg.createdAt,
                  attachments: msg.attachments,
                };
              });

              const handleUploadAttachment = async (file: File) => {
                setUploading(true);
                try {
                  const result = await uploadFileToServer(file);
                  if (result) {
                    setReplyAttachments(prev => [...prev, {
                      fileName: result.fileName,
                      fileUrl: result.fileUrl,
                      isImage: result.mimeType?.startsWith("image/") || false,
                      mimeType: result.mimeType,
                      fileSize: result.fileSize
                    }]);
                  }
                } finally {
                  setUploading(false);
                }
              };

              return (
                <>
                  {/* Chat View Header */}
                  <div className="px-4 py-2 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#080808] flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <button onClick={() => setSelectedTicketId(null)} className="lg:hidden p-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-650 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"><ArrowLeft className="w-3.5 h-3.5" /></button>
                      <div className="overflow-hidden">
                        <h2 className="text-zinc-950 dark:text-zinc-200 truncate">{selectedTicket.subject}</h2>
                        <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                          <p className="text-[12px] text-zinc-650 dark:text-zinc-400 truncate">{getDepartmentLabel(selectedTicket.department)} • By {selectedTicket.user?.firstName} {selectedTicket.user?.lastName}</p>
                          {isAuthorizedAgent && selectedTicket.user?.businessPlan && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold uppercase tracking-wider border border-blue-200 dark:border-blue-900/40 select-none scale-[0.85] origin-left shrink-0">
                              {selectedTicket.user.businessPlan} Plan
                            </span>
                          )}
                          {isAuthorizedAgent && selectedTicket.user?.businessTitle && (
                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 italic">
                              ({selectedTicket.user.businessTitle})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {(() => {
                      const isOwner = user?.id === selectedTicket.userId;
                      const canClose = isAuthorizedAgent || isOwner;
                      return canClose && selectedTicket.status !== "CLOSED" && (
                        <button onClick={() => setIsCloseConfirmOpen(true)} disabled={updatingProperties} className="px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111] hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-[10px] font-semibold rounded-lg transition-colors flex items-center gap-1 active:scale-[0.98] disabled:opacity-50"><CheckCircle2 className="w-3.5 h-3.5 text-zinc-400" />{t("closeTicket")}</button>
                      );
                    })()}
                  </div>

                  {/* Chat Feed */}
                  <ChatMessages
                    messages={mappedMessages}
                    loadingMessages={loadingDetails}
                    selectedCustomerId={selectedTicket.userId}
                    viewerRole={isAuthorizedAgent ? "merchant" : "customer"}
                    user={user}
                  />

                  {/* Admin configuration panel */}
                  {isAuthorizedAgent && <TicketsAdminPanel ticket={selectedTicket} onUpdateStatus={handleUpdateStatus} onUpdateProperty={handleUpdateProperty} updatingProperties={updatingProperties} />}

                  {/* Composer or Closed Notice */}
                  {selectedTicket.status === "CLOSED" ? (
                    <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#080808]/50 flex flex-col items-center justify-center gap-2 select-none text-zinc-650 dark:text-zinc-400 py-8 shrink-0">
                      <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-200 font-semibold text-xs">
                        <span className="w-2 h-2 rounded-full bg-zinc-400 dark:bg-zinc-650 animate-pulse" />
                        {t("ticketClosedNotice")}
                      </div>
                      <p className="text-[10px] text-zinc-650 dark:text-zinc-400">
                        {t("ticketClosedHelp")}
                      </p>
                    </div>
                  ) : (
                    <ChatComposer
                      messageInput={replyContent}
                      setMessageInput={setReplyContent}
                      attachments={replyAttachments}
                      setAttachments={setReplyAttachments}
                      uploading={uploading}
                      sending={replying}
                      onSend={(e) => { e.preventDefault(); handleSendReply(); }}
                      onUpload={handleUploadAttachment}
                      placeholder={t("replyPlaceholder")}
                    />
                  )}
                </>
              );
            })()
          )}
        </div>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={isCloseConfirmOpen}
        onClose={() => setIsCloseConfirmOpen(false)}
        onConfirm={async () => {
          setIsCloseConfirmOpen(false);
          await handleUpdateStatus("CLOSED");
        }}
        title={t("closeTicketTitle")}
        description={t("closeTicketDesc")}
        confirmText={t("closeTicketConfirm")}
        cancelText={t("closeTicketCancel")}
        isDestructive={true}
        isLoading={updatingProperties}
      />

      {/* Creator Modal */}
      {isCreateOpen && <TicketsCreateModal onClose={() => setIsCreateOpen(false)} onSubmit={handleCreateTicket} submitting={submitting} uploadFileToServer={uploadFileToServer} />}
    </div>
  );
}
