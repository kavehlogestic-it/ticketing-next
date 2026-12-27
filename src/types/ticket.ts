export interface User {
  accountId: number;
  username: string;
  fullName: string;
  roleId: number; // 1 = admin/responder, 2 = user/issuer
  roleName: "admin" | "user" | string;
  departmentId: number;
  userGroupId: number;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface TicketGroup {
  ticketGroupId: number;
  ticketGroupTitle: string;
}

export interface UserGroup {
  userGroupId: number;
  userGroupTitle: string;
}

export interface TicketRate {
  rate: number | null;
  description: string | null;
}

export interface TicketSummary {
  ticketId: number;
  ticketSubject: string;
  ticketStatus: string;
  ticketGroupTitle: string;
  userGroupTitle: string;
  /** Who opened the ticket. */
  accountId: number;
  accountFullName: string;
  ticketAttachment: string | null;
  ticketDate: string;
  lastReplyDateTime: string;
  trackCode: string;
  departmentId: number;
  replyCount: number;
  ticketRate?: TicketRate | null;
}

export interface TicketReply {
  replyId: number;
  text: string;
  accountId: number;
  accountFullName: string;
  roleId: number;
  ticketReplyAttachment: string | null;
  replyDate: string;
}

export interface TicketDetail extends TicketSummary {
  ticketDescription: string;
  replies: TicketReply[];
}

export interface PaginatedTickets {
  total: number;
  page: number;
  pageSize: number;
  items: TicketSummary[];
}

export interface TicketStats {
  total: number;
  byStatus: { status: string | null; count: number }[];
}

export interface TicketFilterParams {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  userGroupType?: number | string;
}

export interface CreateTicketPayload {
  TicketGroupId: number;
  TicketSubject: string;
  TicketDescription: string;
  DepartmentSelectList?: string;
  attachment?: File | null;
}

export interface ReplyTicketPayload {
  Text: string;
  attachment?: File | null;
}

export interface ChangeStatusPayload {
  status: string;
}

export interface RateTicketPayload {
  rate: number;
  description?: string;
}

export type RatingSubmission = RateTicketPayload;

export interface Account {
  accountId: number;
  username: string;
  fullName: string | null;
  phoneNumber: string | null;
  roleId: number;
  roleName: string | null;
  departmentId: number;
  departmentTitle: string | null;
  userGroupId: number;
  userGroupTitle: string | null;
}

export interface SaveAccountPayload {
  username: string;
  /** Empty when editing keeps the current password. */
  password: string;
  fullName: string;
  phoneNumber: string;
  roleId: number;
  departmentId: number;
  userGroupId: number;
}

export interface AccountOptions {
  roles: { roleId: number; roleName: string }[];
  departments: { departmentId: number; departmentTitle: string }[];
  userGroups: UserGroup[];
}
