import { apiFetch } from "@/lib/api";

export interface TicketAttachment {
  id: string;
  ticketId?: string;
  messageId?: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType?: string;
  createdAt: string;
}

export interface TicketSender {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  role: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  sender: TicketSender;
  content: string; // HTML format
  createdAt: string;
  attachments: TicketAttachment[];
}

export interface Ticket {
  id: string;
  subject: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'ANSWERED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  userType: 'DEVELOPER' | 'CUSTOMER' | 'MERCHANT';
  department: 'SALES' | 'ACCOUNTING' | 'TECHNICAL' | 'CUSTOMER_SERVICE';
  userId: string;
  user: TicketSender;
  createdAt: string;
  updatedAt: string;
  messages?: TicketMessage[];
  attachments?: TicketAttachment[];
}

export async function fetchTickets(): Promise<Ticket[]> {
  const res = await apiFetch("/tickets");
  return res || [];
}

export async function fetchTicketDetails(id: string): Promise<Ticket> {
  return apiFetch(`/tickets/${id}`);
}

export async function createTicket(data: {
  subject: string;
  content: string;
  userType: 'DEVELOPER' | 'CUSTOMER' | 'MERCHANT';
  department: 'SALES' | 'ACCOUNTING' | 'TECHNICAL' | 'CUSTOMER_SERVICE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  attachments?: { fileName: string; fileUrl: string; fileSize: number; mimeType?: string }[];
}): Promise<Ticket> {
  return apiFetch("/tickets", {
    method: "POST",
    body: data,
  });
}

export async function replyTicket(
  ticketId: string,
  data: {
    content: string;
    attachments?: { fileName: string; fileUrl: string; fileSize: number; mimeType?: string }[];
  }
): Promise<TicketMessage> {
  return apiFetch(`/tickets/${ticketId}/replies`, {
    method: "POST",
    body: data,
  });
}

export async function updateTicket(
  ticketId: string,
  data: {
    status?: 'PENDING' | 'IN_PROGRESS' | 'ANSWERED' | 'CLOSED';
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    department?: 'SALES' | 'ACCOUNTING' | 'TECHNICAL' | 'CUSTOMER_SERVICE';
  }
): Promise<Ticket> {
  return apiFetch(`/tickets/${ticketId}`, {
    method: "PATCH",
    body: data,
  });
}
