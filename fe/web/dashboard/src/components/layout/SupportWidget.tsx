"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, BookOpen, X, ChevronLeft, Send, Loader2, ArrowRight } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useSidebar } from "@/context/SidebarContext";
import { useLocale } from "next-intl";
import { fetchTickets, createTicket, replyTicket, fetchTicketDetails } from "@/features/tickets/services/tickets";
import { Ticket, TicketStatus, TicketDepartment } from "@/features/tickets/types";
import { motion, AnimatePresence } from "framer-motion";

const translations: Record<string, Record<string, string>> = {
  en: {
    chatSupport: "Chat Support",
    documentAccess: "Document Access",
    greeting: "Hi",
    helpQuestion: "How can we help you?",
    contactSupport: "Contact support",
    recentConversations: "Recent conversations",
    noConversations: "No conversations yet. Start chatting with our team!",
    startNew: "Start a new conversation",
    home: "Home",
    messages: "Messages",
    newChat: "New Support Chat",
    subject: "Subject",
    subjectPlaceholder: "E.g., Cannot connect API or custom domain",
    message: "Message",
    messagePlaceholder: "Describe your request in detail...",
    department: "Target Department",
    submit: "Submit",
    sending: "Sending...",
    lastActivity: "Last activity",
    deptTechnical: "Technical Support",
    deptSales: "Sales Department",
    deptAccounting: "Accounting & Finance",
    deptCustomerService: "Customer Service",
    statusPending: "Pending Support",
    statusInProgress: "In Progress",
    statusAnswered: "Answered",
    statusClosed: "Closed",
    ticketClosed: "This conversation has ended.",
    back: "Back",
  },
  vi: {
    chatSupport: "Hỗ trợ trực tuyến",
    documentAccess: "Tài liệu hướng dẫn",
    greeting: "Xin chào",
    helpQuestion: "Chúng tôi có thể giúp gì cho bạn?",
    contactSupport: "Liên hệ hỗ trợ",
    recentConversations: "Trò chuyện gần đây",
    noConversations: "Chưa có cuộc trò chuyện nào. Hãy bắt đầu trò chuyện với chúng tôi!",
    startNew: "Bắt đầu trò chuyện mới",
    home: "Trang chủ",
    messages: "Tin nhắn",
    newChat: "Yêu cầu hỗ trợ mới",
    subject: "Tiêu đề",
    subjectPlaceholder: "VD: Không thể kết nối API hoặc tên miền",
    message: "Nội dung tin nhắn",
    messagePlaceholder: "Mô tả chi tiết yêu cầu của bạn...",
    department: "Bộ phận hỗ trợ",
    submit: "Gửi yêu cầu",
    sending: "Đang gửi...",
    lastActivity: "Hoạt động gần nhất",
    deptTechnical: "Hỗ trợ kỹ thuật",
    deptSales: "Bộ phận kinh doanh",
    deptAccounting: "Kế toán tài chính",
    deptCustomerService: "Chăm sóc khách hàng",
    statusPending: "Chờ hỗ trợ",
    statusInProgress: "Đang xử lý",
    statusAnswered: "Đã phản hồi",
    statusClosed: "Đã đóng",
    ticketClosed: "Cuộc trò chuyện này đã kết thúc.",
    back: "Quay lại",
  },
  "zh-CN": {
    chatSupport: "在线支持",
    documentAccess: "文档中心",
    greeting: "您好",
    helpQuestion: "我们能为您做些什么？",
    contactSupport: "联系客服",
    recentConversations: "最近的对话",
    noConversations: "暂无对话。开始与我们的团队聊天吧！",
    startNew: "开始新对话",
    home: "首页",
    messages: "消息",
    newChat: "新建支持工单",
    subject: "主题",
    subjectPlaceholder: "例如：无法连接API或自定义域名",
    message: "消息内容",
    messagePlaceholder: "请详细描述您的请求...",
    department: "目标部门",
    submit: "提交",
    sending: "发送中...",
    lastActivity: "最近活动",
    deptTechnical: "技术支持部门",
    deptSales: "销售咨询部门",
    deptAccounting: "财务会计部门",
    deptCustomerService: "客户售后服务",
    statusPending: "等待支持",
    statusInProgress: "处理中",
    statusAnswered: "已回答",
    statusClosed: "已关闭",
    ticketClosed: "此对话已结束。",
    back: "返回",
  },
  "zh-HK": {
    chatSupport: "在線支持",
    documentAccess: "文檔中心",
    greeting: "您好",
    helpQuestion: "我們能為您做些什麼？",
    contactSupport: "聯絡客服",
    recentConversations: "最近的對話",
    noConversations: "暫無對話。開始與我們的團隊聊天吧！",
    startNew: "開始新對話",
    home: "首頁",
    messages: "消息",
    newChat: "新建支持工單",
    subject: "主題",
    subjectPlaceholder: "例如：無法連接API或自定義域名",
    message: "消息內容",
    messagePlaceholder: "請詳細描述您的請求...",
    department: "目標部門",
    submit: "提交",
    sending: "發送中...",
    lastActivity: "最近活動",
    deptTechnical: "技術支持部門",
    deptSales: "銷售諮詢部門",
    deptAccounting: "財務會計部門",
    deptCustomerService: "客戶售後服務",
    statusPending: "等待支持",
    statusInProgress: "處理中",
    statusAnswered: "已回答",
    statusClosed: "已關閉",
    ticketClosed: "此對話已結束。",
    back: "返回",
  }
};

export function SupportWidget() {
  const { user } = useUser();
  const { isCollapsed } = useSidebar();
  const currentLocale = useLocale();

  const t = translations[currentLocale] || translations.en;

  // Widget layout UI states
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"home" | "messages">("home");
  const [widgetView, setWidgetView] = useState<"home" | "messages" | "chat" | "create">("home");

  // Tickets state
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Loaders & Composers
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [replying, setReplying] = useState(false);

  // New ticket fields
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [department, setDepartment] = useState<TicketDepartment>("TECHNICAL");
  const [submitting, setSubmitting] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);

  // Fetch all user tickets
  const loadTickets = async (silent = false) => {
    if (!silent) setLoadingTickets(true);
    try {
      const data = await fetchTickets();
      const userTickets = data.filter((t) => t.userId === user?.id);
      setTickets(userTickets);
    } catch (err) {
      console.error("Failed to fetch tickets in support widget", err);
    } finally {
      if (!silent) setLoadingTickets(false);
    }
  };

  // Fetch details of specific ticket
  const loadTicketDetails = async (id: string, silent = false) => {
    if (!silent) setLoadingDetails(true);
    try {
      const data = await fetchTicketDetails(id);
      setSelectedTicket(data);
    } catch (err) {
      console.error("Failed to fetch ticket details in support widget", err);
    } finally {
      if (!silent) setLoadingDetails(false);
    }
  };

  // Poll tickets and details when widget is open
  useEffect(() => {
    if (!isWidgetOpen) return;

    loadTickets(true);

    const interval = setInterval(() => {
      loadTickets(true);
      if (selectedTicketId) {
        loadTicketDetails(selectedTicketId, true);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isWidgetOpen, selectedTicketId]);

  // Load details whenever selectedTicketId changes
  useEffect(() => {
    if (selectedTicketId) {
      loadTicketDetails(selectedTicketId);
      setWidgetView("chat");
    }
  }, [selectedTicketId]);

  // Scroll chat details to bottom smoothly
  useEffect(() => {
    if (widgetView === "chat") {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }, [selectedTicket?.messages, widgetView]);

  // Handle outside click to close menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  // Handle Tab changes
  const handleTabChange = (tab: "home" | "messages") => {
    setActiveTab(tab);
    if (tab === "home") {
      setWidgetView("home");
      setSelectedTicketId(null);
    } else {
      setWidgetView("messages");
      setSelectedTicketId(null);
      loadTickets();
    }
  };

  // Start new conversation form submit
  const handleCreateTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setSubmitting(true);
    try {
      const newTicket = await createTicket({
        subject: subject.trim(),
        content: `<p>${message.trim().replace(/\n/g, "<br />")}</p>`,
        userType: "MERCHANT",
        department,
        priority: "MEDIUM",
        attachments: [],
      });
      setSubject("");
      setMessage("");
      setDepartment("TECHNICAL");
      await loadTickets(true);
      setSelectedTicketId(newTicket.id);
    } catch (err) {
      console.error("Error creating ticket", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Send a message reply
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !replyContent.trim()) return;

    const content = replyContent.trim();
    setReplyContent("");
    setReplying(true);

    try {
      const newMsg = await replyTicket(selectedTicketId, {
        content: `<p>${content.replace(/\n/g, "<br />")}</p>`,
        attachments: [],
      });
      if (selectedTicket) {
        setSelectedTicket((prev) =>
          prev
            ? {
              ...prev,
              messages: [...(prev.messages || []), newMsg],
            }
            : null
        );
      }
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    } catch (err) {
      console.error("Failed to send reply", err);
      setReplyContent(content);
    } finally {
      setReplying(false);
    }
  };

  const getStatusBadgeClass = (status: TicketStatus) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
      case "IN_PROGRESS":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "ANSWERED":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "CLOSED":
        return "bg-zinc-500/10 text-zinc-500 dark:text-zinc-400 border-zinc-500/15";
      default:
        return "";
    }
  };

  const getStatusLabel = (status: TicketStatus) => {
    switch (status) {
      case "PENDING":
        return t.statusPending;
      case "IN_PROGRESS":
        return t.statusInProgress;
      case "ANSWERED":
        return t.statusAnswered;
      case "CLOSED":
        return t.statusClosed;
      default:
        return status;
    }
  };

  const getDeptLabel = (dept: TicketDepartment) => {
    switch (dept) {
      case "TECHNICAL":
        return t.deptTechnical;
      case "SALES":
        return t.deptSales;
      case "ACCOUNTING":
        return t.deptAccounting;
      case "CUSTOMER_SERVICE":
        return t.deptCustomerService;
      default:
        return dept;
    }
  };

  if (!user) return null;

  return (
    <>
      <style jsx global>{`
        .widget-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .widget-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .widget-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(161, 161, 170, 0.3);
          border-radius: 99px;
        }
        .widget-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(161, 161, 170, 0.5);
        }
        .glass-panel {
          backdrop-filter: blur(16px);
          background-color: rgba(255, 255, 255, 0.95);
        }
        .dark .glass-panel {
          background-color: rgba(12, 12, 14, 0.95);
        }
      `}</style>

      {/* Floating Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className={`fixed bottom-20 z-50 w-72 p-4 rounded-[24px] glass-panel border border-zinc-200/60 dark:border-zinc-800/60 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] dark:shadow-[0_15px_35px_-5px_rgba(0,0,0,0.3)] overflow-hidden transition-all duration-300 ${isCollapsed ? "left-[96px]" : "left-[286px] lg:left-[286px]"
              } left-6`}
            style={{
              backgroundImage: `radial-gradient(rgba(197, 255, 34, 0.12) 1.5px, transparent 1.5px)`,
              backgroundSize: "12px 12px",
            }}
          >
            <div className="flex flex-col gap-2.5">
              {/* Chat Support Item */}
              <motion.button
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsWidgetOpen(true);
                  handleTabChange("home");
                }}
                className="w-full bg-zinc-50/80 dark:bg-zinc-900/60 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl py-3 px-4 flex items-center gap-3.5 text-[13px] font-semibold hover:bg-zinc-100/90 dark:hover:bg-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 text-zinc-850 dark:text-zinc-100 shadow-sm"
              >
                <div className="p-2 rounded-xl bg-zinc-200/50 dark:bg-zinc-800/60 text-zinc-700 dark:text-zinc-400 shrink-0">
                  <MessageSquare className="w-4.5 h-4.5" />
                </div>
                <span className="truncate">{t.chatSupport}</span>
              </motion.button>

              {/* Visit Docs Item */}
              <motion.a
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                href="https://docs.solifyn.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
                className="w-full bg-zinc-50/80 dark:bg-zinc-900/60 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl py-3 px-4 flex items-center gap-3.5 text-[13px] font-semibold hover:bg-zinc-100/90 dark:hover:bg-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 text-zinc-850 dark:text-zinc-100 shadow-sm"
              >
                <div className="p-2 rounded-xl bg-zinc-200/50 dark:bg-zinc-800/60 text-zinc-700 dark:text-zinc-400 shrink-0">
                  <BookOpen className="w-4.5 h-4.5" />
                </div>
                <span className="truncate">{t.documentAccess}</span>
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Support Widget */}
      <AnimatePresence>
        {isWidgetOpen && (
          <motion.div
            ref={widgetRef}
            initial={{ opacity: 0, y: 35, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`fixed bottom-20 z-50 w-[360px] h-[580px] rounded-[28px] glass-panel border border-zinc-200/65 dark:border-zinc-800/65 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] dark:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden transition-all duration-300 ${isCollapsed ? "left-[96px]" : "left-[286px] lg:left-[286px]"
              } left-6`}
          >
            {/* WIDGET ANIMATION ROUTER */}
            <div className="flex-1 flex flex-col min-h-0 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={widgetView}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
                  className="flex-1 flex flex-col min-h-0 overflow-hidden"
                >
                  {/* HOME VIEW */}
                  {widgetView === "home" && (
                    <>
                      {/* Premium Header */}
                      <div className="bg-gradient-to-b from-[#051c16] via-[#030f0c] to-[#010302] px-6 pt-7 pb-6 relative select-none overflow-hidden shrink-0 border-b border-zinc-950">
                        {/* Glow Effect Overlay */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-32 bg-emerald-500/10 rounded-full blur-[45px] pointer-events-none" />

                        <div className="flex items-center justify-between relative z-10">
                          {/* Modern SVG Toucan Logo */}
                          <div className="flex items-center">
                            <svg viewBox="0 0 100 100" className="w-10 h-10 shrink-0 select-none filter drop-shadow-[0_3px_8px_rgba(0,0,0,0.25)]">
                              <circle cx="50" cy="50" r="46" fill="#c5ff22" />
                              <path d="M68 68 C68 45 52 28 32 28 C26 28 20 31 16 35 C15 36 15 38 17 39 C24 43 28 50 28 58 C28 68 20 76 10 76 C8 76 7 78 8 79 C18 89 33 94 48 90 C60 86 68 78 68 68 Z" fill="#000000" />
                              <path d="M35 48 C35 38 42 30 50 30 C58 30 65 38 65 48 C65 58 58 66 50 66 C42 66 35 58 35 48 Z" fill="#ffffff" />
                              <circle cx="50" cy="45" r="4.5" fill="#000000" />
                              <circle cx="48.5" cy="43.5" r="1.2" fill="#ffffff" />
                              <path d="M18 35 C22 30 28 28 32 28 L32 34 C28 34 22 36 18 35 Z" fill="#ff9900" />
                            </svg>
                          </div>

                          {/* Representative Agent Avatars */}
                          <div className="flex items-center -space-x-1.5">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center text-[10.5px] font-extrabold ring-2 ring-zinc-950 border border-white/10 shadow-md">D</div>
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-400 via-teal-500 to-emerald-500 text-white flex items-center justify-center text-[10.5px] font-extrabold ring-2 ring-zinc-950 border border-white/10 shadow-md">S</div>
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 text-white flex items-center justify-center text-[10.5px] font-extrabold ring-2 ring-zinc-950 border border-white/10 shadow-md">T</div>
                          </div>

                          {/* Close button */}
                          <button
                            onClick={() => setIsWidgetOpen(false)}
                            className="p-1.5 rounded-full bg-white/5 hover:bg-white/12 text-white/70 hover:text-white transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-8 text-white relative z-10">
                          <h3 className="text-xl font-bold tracking-tight">
                            {t.greeting} {user.firstName || "there"} 👋
                          </h3>
                          <p className="text-[19px] font-bold tracking-tight text-white/75 mt-0.5">
                            {t.helpQuestion}
                          </p>
                        </div>

                        {/* Contact support button overlay */}
                        <div className="mt-6 relative z-10">
                          <motion.button
                            whileHover={{ y: -1, scale: 1.005, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)" }}
                            whileTap={{ scale: 0.995 }}
                            onClick={() => setWidgetView("create")}
                            className="w-full bg-white dark:bg-white text-zinc-950 px-5 py-3.5 rounded-2xl flex items-center justify-between shadow-lg font-bold text-[13.5px]"
                          >
                            <span>{t.contactSupport}</span>
                            <ArrowRight className="w-4.5 h-4.5 text-zinc-900" />
                          </motion.button>
                        </div>
                      </div>

                      {/* Home Content Body */}
                      <div className="flex-1 overflow-y-auto widget-scrollbar p-5 space-y-5 bg-zinc-50/20 dark:bg-zinc-950/20">
                        {/* Recent conversations block */}
                        <div className="space-y-2.5">
                          <h4 className="text-[10px] font-bold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                            {t.recentConversations}
                          </h4>

                          {loadingTickets ? (
                            <div className="py-8 flex items-center justify-center">
                              <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
                            </div>
                          ) : tickets.length > 0 ? (
                            <div className="space-y-2">
                              {tickets.slice(0, 2).map((ticket) => (
                                <button
                                  key={ticket.id}
                                  onClick={() => setSelectedTicketId(ticket.id)}
                                  className="w-full text-left p-3.5 bg-white dark:bg-[#121214] border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl hover:border-zinc-350 dark:hover:border-zinc-700 transition-all flex items-center justify-between gap-3.5 shadow-sm hover:shadow active:scale-[0.99]"
                                >
                                  <div className="min-w-0 flex-1">
                                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-205 line-clamp-1">
                                      {ticket.subject}
                                    </span>
                                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block mt-1 font-medium">
                                      {getDeptLabel(ticket.department)} • {t.lastActivity} {new Date(ticket.updatedAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <span
                                    className={`text-[8.5px] px-2 py-0.5 rounded-full font-extrabold uppercase border select-none shrink-0 ${getStatusBadgeClass(
                                      ticket.status
                                    )}`}
                                  >
                                    {getStatusLabel(ticket.status)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11.5px] text-zinc-500 dark:text-zinc-500 italic py-2">
                              {t.noConversations}
                            </p>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {/* MESSAGES VIEW */}
                  {widgetView === "messages" && (
                    <>
                      <div className="bg-gradient-to-b from-[#051c16] to-[#030f0c] px-4 py-4 flex items-center justify-between select-none shrink-0 border-b border-zinc-950">
                        <span className="text-sm font-extrabold text-white tracking-wide px-1">
                          {t.messages}
                        </span>
                        <button
                          onClick={() => setIsWidgetOpen(false)}
                          className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <X className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto widget-scrollbar p-5 flex flex-col min-h-0 bg-zinc-50/20 dark:bg-zinc-950/20">
                        {loadingTickets && tickets.length === 0 ? (
                          <div className="flex-1 flex items-center justify-center">
                            <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                          </div>
                        ) : tickets.length > 0 ? (
                          <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5 widget-scrollbar min-h-0">
                            {tickets.map((ticket) => (
                              <button
                                key={ticket.id}
                                onClick={() => setSelectedTicketId(ticket.id)}
                                className="w-full text-left p-3.5 bg-white dark:bg-[#121214] border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl hover:border-zinc-350 dark:hover:border-zinc-700 transition-all flex items-center justify-between gap-3.5 shadow-sm hover:shadow"
                              >
                                <div className="min-w-0 flex-1">
                                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-205 block truncate">
                                    {ticket.subject}
                                  </span>
                                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block mt-1 font-medium">
                                    {getDeptLabel(ticket.department)} • {new Date(ticket.updatedAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <span
                                  className={`text-[8.5px] px-2 py-0.5 rounded-full font-extrabold uppercase border select-none shrink-0 ${getStatusBadgeClass(
                                    ticket.status
                                  )}`}
                                >
                                  {getStatusLabel(ticket.status)}
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
                            <div className="p-3.5 bg-zinc-100 dark:bg-zinc-900 rounded-full text-zinc-400 dark:text-zinc-650">
                              <MessageSquare className="w-6 h-6" />
                            </div>
                            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">{t.noConversations}</p>
                          </div>
                        )}

                        <motion.button
                          whileHover={{ y: -1, scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setWidgetView("create")}
                          className="w-full mt-4 bg-zinc-950 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 py-3 rounded-2xl text-xs font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow"
                        >
                          <span>{t.startNew}</span>
                        </motion.button>
                      </div>
                    </>
                  )}

                  {/* CREATE TICKET VIEW */}
                  {widgetView === "create" && (
                    <>
                      <div className="bg-gradient-to-b from-[#051c16] to-[#030f0c] px-4 py-3.5 flex items-center justify-between select-none shrink-0 border-b border-zinc-950">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setWidgetView(activeTab)}
                            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-extrabold text-white tracking-wide">
                            {t.newChat}
                          </span>
                        </div>
                        <button
                          onClick={() => setIsWidgetOpen(false)}
                          className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <X className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <form
                        onSubmit={handleCreateTicketSubmit}
                        className="flex-1 overflow-y-auto widget-scrollbar p-5 space-y-4 flex flex-col min-h-0 bg-zinc-50/20 dark:bg-zinc-950/20"
                      >
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                            {t.subject}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={t.subjectPlaceholder}
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800/80 rounded-xl bg-white dark:bg-[#121214] text-xs focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:focus:ring-zinc-50 focus:border-zinc-950 dark:focus:border-zinc-550 transition-all font-medium"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                            {t.department}
                          </label>
                          <select
                            value={department}
                            onChange={(e) => setDepartment(e.target.value as TicketDepartment)}
                            className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800/80 rounded-xl bg-white dark:bg-[#121214] text-xs focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:focus:ring-zinc-50 focus:border-zinc-950 dark:focus:border-zinc-550 transition-all font-semibold"
                          >
                            <option value="TECHNICAL">{t.deptTechnical}</option>
                            <option value="SALES">{t.deptSales}</option>
                            <option value="ACCOUNTING">{t.deptAccounting}</option>
                            <option value="CUSTOMER_SERVICE">{t.deptCustomerService}</option>
                          </select>
                        </div>

                        <div className="space-y-1 flex-1 flex flex-col min-h-0">
                          <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                            {t.message}
                          </label>
                          <textarea
                            required
                            placeholder={t.messagePlaceholder}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full flex-1 min-h-[120px] px-4 py-3 border border-zinc-200 dark:border-zinc-800/80 rounded-xl bg-white dark:bg-[#121214] text-xs focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:focus:ring-zinc-50 focus:border-zinc-950 dark:focus:border-zinc-550 resize-none transition-all font-medium"
                          />
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          type="submit"
                          disabled={submitting || !subject.trim() || !message.trim()}
                          className="w-full bg-zinc-950 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 py-3 rounded-2xl text-xs font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow disabled:opacity-40"
                        >
                          {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>{submitting ? t.sending : t.submit}</span>
                        </motion.button>
                      </form>
                    </>
                  )}

                  {/* CHAT FEED VIEW */}
                  {widgetView === "chat" && (
                    <>
                      <div className="bg-gradient-to-b from-[#051c16] to-[#030f0c] px-4 py-3.5 flex items-center justify-between select-none shrink-0 border-b border-zinc-950">
                        <div className="flex items-center gap-1.5 min-w-0 pr-2">
                          <button
                            type="button"
                            onClick={() => {
                              setWidgetView("messages");
                              setSelectedTicketId(null);
                            }}
                            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-extrabold text-white tracking-wide truncate">
                            {selectedTicket?.subject || "Chat"}
                          </span>
                        </div>
                        <button
                          onClick={() => setIsWidgetOpen(false)}
                          className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                        >
                          <X className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <div className="flex-1 flex flex-col min-h-0 bg-zinc-50/20 dark:bg-[#080809]/20">
                        {loadingDetails && !selectedTicket ? (
                          <div className="flex-1 flex items-center justify-center">
                            <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                          </div>
                        ) : selectedTicket ? (
                          <>
                            {/* Messages scroll feed */}
                            <div className="flex-1 overflow-y-auto widget-scrollbar p-5 space-y-4.5 min-h-0">
                              {selectedTicket.messages && selectedTicket.messages.map((msg) => {
                                const isAdmin = msg.senderId !== selectedTicket.userId;
                                const isSelf = !isAdmin;

                                const senderName = isAdmin
                                  ? selectedTicket.supportBrand?.name || "Support"
                                  : `${msg.sender?.firstName || ""} ${msg.sender?.lastName || ""}`.trim() || "User";

                                const senderInitials = (senderName?.[0] || "?").toUpperCase();
                                const avatar = msg.sender?.avatarUrl || null;
                                const cleanHtml = msg.content || "";

                                return (
                                  <div
                                    key={msg.id}
                                    className={`flex gap-2.5 max-w-[85%] ${isSelf ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                                  >
                                    {/* Avatar */}
                                    <div className="w-7 h-7 rounded-full border border-zinc-200/50 dark:border-zinc-800/80 flex items-center justify-center bg-zinc-200 dark:bg-zinc-800 text-[9.5px] font-extrabold text-zinc-700 dark:text-zinc-300 overflow-hidden shrink-0 mt-0.5 select-none shadow-sm ring-1 ring-zinc-950/5">
                                      {avatar ? (
                                        <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                                      ) : (
                                        <span>{senderInitials}</span>
                                      )}
                                    </div>

                                    <div className="space-y-0.5 flex-1 min-w-0">
                                      <div className={`flex items-center gap-1.5 text-[9px] text-zinc-400 dark:text-zinc-500 font-medium ${isSelf ? "justify-end" : ""}`}>
                                        <span>{senderName}</span>
                                        <span className="opacity-60">•</span>
                                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                      </div>

                                      <div
                                        className={`py-2.5 px-4 rounded-2xl text-[12.5px] leading-relaxed w-fit max-w-full shadow-sm border ${isSelf
                                          ? "bg-zinc-950 dark:bg-zinc-100 border-transparent text-zinc-100 dark:text-zinc-950 rounded-tr-none ml-auto"
                                          : "bg-white dark:bg-[#121214] border-zinc-200/60 dark:border-zinc-800/80 text-zinc-800 dark:text-zinc-205 rounded-tl-none"
                                          }`}
                                      >
                                        <div
                                          className="prose dark:prose-invert max-w-none text-inherit break-words"
                                          dangerouslySetInnerHTML={{ __html: cleanHtml }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                              <div ref={chatEndRef} />
                            </div>

                            {/* Reply Composer or closed notice */}
                            {selectedTicket.status === "CLOSED" ? (
                              <div className="p-4 border-t border-zinc-200/50 dark:border-zinc-850/80 bg-zinc-50 dark:bg-zinc-900/10 text-center select-none shrink-0">
                                <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500">
                                  {t.ticketClosed}
                                </p>
                              </div>
                            ) : (
                              <form
                                onSubmit={handleSendReply}
                                className="p-3 border-t border-zinc-200/50 dark:border-zinc-850/80 bg-white dark:bg-[#0c0c0d] shrink-0 flex items-center gap-2.5 select-none"
                              >
                                <input
                                  type="text"
                                  value={replyContent}
                                  onChange={(e) => setReplyContent(e.target.value)}
                                  placeholder={t.replyPlaceholder}
                                  className="flex-1 px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-[#141416]/50 text-xs focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:focus:ring-zinc-50 focus:border-zinc-950 dark:focus:border-zinc-550 transition-all font-medium"
                                />
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  type="submit"
                                  disabled={replying || !replyContent.trim()}
                                  className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 transition-all disabled:opacity-40 shrink-0 shadow-sm"
                                >
                                  {replying ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Send className="w-3.5 h-3.5" />
                                  )}
                                </motion.button>
                              </form>
                            )}
                          </>
                        ) : null}
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* WIDGET FOOTER TABS (Slides down smoothly when inner view is active) */}
            <AnimatePresence>
              {(widgetView === "home" || widgetView === "messages") && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 60, opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="border-t border-zinc-150 dark:border-zinc-850 bg-white dark:bg-[#0c0c0d] flex items-center select-none shrink-0 overflow-hidden"
                >
                  <button
                    onClick={() => handleTabChange("home")}
                    className={`flex-1 h-full flex flex-col items-center justify-center gap-1 transition-all ${activeTab === "home"
                      ? "text-zinc-950 dark:text-zinc-50 font-bold"
                      : "text-zinc-400 dark:text-zinc-650 hover:text-zinc-650 dark:hover:text-zinc-400"
                      }`}
                  >
                    <MessageSquare className={`w-4.5 h-4.5 ${activeTab === "home" ? "fill-current" : ""}`} />
                    <span className="text-[9.5px] font-bold tracking-wide">{t.home}</span>
                  </button>

                  <button
                    onClick={() => handleTabChange("messages")}
                    className={`flex-1 h-full flex flex-col items-center justify-center gap-1 transition-all ${activeTab === "messages"
                      ? "text-zinc-950 dark:text-zinc-50 font-bold"
                      : "text-zinc-400 dark:text-zinc-650 hover:text-zinc-650 dark:hover:text-zinc-400"
                      }`}
                  >
                    <MessageSquare className={`w-4.5 h-4.5 ${activeTab === "messages" ? "fill-current" : ""}`} />
                    <span className="text-[9.5px] font-bold tracking-wide">{t.messages}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Question Button */}
      <motion.button
        onClick={() => {
          if (isWidgetOpen) {
            setIsWidgetOpen(false);
          } else {
            setIsMenuOpen(!isMenuOpen);
          }
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`fixed bottom-6 z-50 w-12 h-12 rounded-full bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 flex items-center justify-center shadow-lg transition-all duration-350 cursor-pointer ${isCollapsed ? "left-[96px]" : "left-[286px] lg:left-[286px]"
          } left-6`}
      >
        <motion.div
          animate={{ rotate: isWidgetOpen || isMenuOpen ? 90 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="flex items-center justify-center"
        >
          {isWidgetOpen || isMenuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <span className="text-[17px] font-extrabold select-none pb-0.5">?</span>
          )}
        </motion.div>
      </motion.button>
    </>
  );
}
