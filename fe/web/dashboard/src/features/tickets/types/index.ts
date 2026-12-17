export type TicketStatus = 'PENDING' | 'IN_PROGRESS' | 'ANSWERED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TicketUserType = 'DEVELOPER' | 'CUSTOMER' | 'MERCHANT';
export type TicketDepartment = 'SALES' | 'ACCOUNTING' | 'TECHNICAL' | 'CUSTOMER_SERVICE';

export interface TicketSender {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  role: string;
  businessPlan?: string | null;
  businessTitle?: string | null;
}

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

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  sender: TicketSender;
  content: string; // HTML format from RichTextEditor
  createdAt: string;
  attachments: TicketAttachment[];
}

export interface Ticket {
  id: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  userType: TicketUserType;
  department: TicketDepartment;
  userId: string;
  user: TicketSender;
  createdAt: string;
  updatedAt: string;
  messages?: TicketMessage[];
  attachments?: TicketAttachment[];
  supportBrand?: {
    name: string;
    logoUrl: string | null;
  } | null;
}
