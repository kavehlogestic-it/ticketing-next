# Ticket Management Application (سامانه مدیریت تیکت و پشتیبانی)

An enterprise-grade Ticket & Support Management application built with Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS, Radix UI, next-intl (Persian, right-to-left), and a centralized typed API layer connected to the live backend API.

---

## 1. Application Overview

The system provides tailored experiences for two distinct user roles:

### 1.1 Ticket Issuer / Regular User (`roleId: 2` or `roleName: "user"`)
- **Dashboard**: Real-time summary KPI cards (Total, Pending Review, In Progress, Closed) and recent group tickets.
- **Create Ticket**: Receiving department (software or hardware), category selection (`GET /api/ticket-groups`), subject, multi-line description, and file attachment support (`multipart/form-data`).
- **Ticket Details & Timeline**: Full conversation history distinguishing user and support responder messages.
- **Reply**: Send text replies with optional attachment files.
- **Close Ticket**: Safely close active tickets with confirmation dialog.
- **1–5 Star Rating**: When a ticket is closed and unrated, the issuer can rate the responder's support quality.

### 1.2 Support Responder / Admin (`roleId: 1` or `roleName: "admin"`)
- **Responder Dashboard**: Support-wide metrics, **Attention-Required** priority queue (open/pending tickets), and recent activity.
- **Ticket Management**: Full ticket list with search, status filtering, and server-side pagination.
- **Reply & Attachment**: Professional support responses with attachments.
- **Change Status**: Direct status transitions (`در انتظار بررسی`, `در حال بررسی`, `در حال انجام`, `خوانده شده`, `بسته شده`).
- **Close Ticket**: Close tickets with confirmation dialog.
- **Groups**: View the user groups; add, rename and delete ticket categories.
- **Accounts**: Create, edit and delete user accounts. Accounts and categories that have tickets can't be deleted.

---

## 2. Group Isolation Rule

- **Strict 1:1 Mapping**: Every user belongs to exactly one user group (`userGroupId`).
- **Group Visibility**: Normal users only see tickets created within their authorized group.
- **Responder Context**: Responders see the tickets sent to their own department.
- **Backend Authority**: Frontend adheres to group isolation while relying on backend JWT authorization as the ultimate security boundary.

---

## 3. Technology Stack

- **Framework**: Next.js 16 (App Router with Turbopack)
- **Language**: TypeScript (strict mode, zero `any` compromises)
- **UI & Styling**: Tailwind CSS, Nova UI (`@darkalpha/nova-ui`), Lucide Icons
- **Internationalization**: `next-intl` (Persian `fa`, RTL; English texts exist but the locale is not enabled)
- **State & Architecture**: Server Components for data fetching, Server Actions for mutations, typed client/server fetch wrappers
- **Validation**: Zod + React Hook Form

---

## 4. Getting Started & Environment Configuration

### 4.1 Prerequisites
- Node.js 20+
- pnpm

### 4.2 Installation

```bash
pnpm install
```

### 4.3 Environment Variables

Create `.env.local` (copied from `.env.example`):

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Backend, as reached from this server (browsers never call it directly)
API_BASE_URL=http://192.168.77.10:6040
API_TIMEOUT_MS=15000

# "true" or "false" to force the cookies' Secure flag; by default it follows NEXT_PUBLIC_APP_URL
# COOKIE_SECURE=false
```

`API_BASE_URL` is read while building for the live-update proxy (`/ticketHub`), so rebuild after changing it.

The session lasts as long as the backend's token (`Jwt:ExpiresMinutes`, 8 hours by default); after that users sign in again.

### 4.4 Development Server

```bash
pnpm dev
```

Visit [http://localhost:3000/](http://localhost:3000/) in your browser.

---

## 5. User Roles

| Role | User Group Access | Description |
| :--- | :--- | :--- |
| **Responder / Admin** | Own department | Support agent: status changes, accounts and ticket categories |
| **Ticket Issuer / User** | Group-Isolated | Regular user with group-isolated ticket creation and rating capabilities |

---

## 6. Backend API Integration Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate user credentials, returns JWT Bearer token & user profile |
| `GET` | `/api/auth/me` | Fetch authenticated user identity and group info |
| `GET` | `/api/ticket-groups` | Retrieve ticket category list |
| `GET` | `/api/user-groups` | Retrieve organizational user groups list |
| `GET` | `/api/tickets?status=&search=&page=&pageSize=` | Retrieve paginated tickets with server-side filtering |
| `POST` | `/api/tickets` | Create ticket (`multipart/form-data`: `DepartmentSelectList`, `TicketGroupId`, `TicketSubject`, `TicketDescription`, `attachment`) |
| `GET` | `/api/tickets/{id}` | Retrieve ticket details, initial description, and replies timeline |
| `POST` | `/api/tickets/{id}/reply` | Reply to ticket (`multipart/form-data`: `Text`, `attachment`) |
| `POST` | `/api/tickets/{id}/close` | Close ticket |
| `POST` | `/api/tickets/{id}/status` | Update ticket status (`{ status: string }`), responders only |
| `POST` | `/api/tickets/{id}/rate` | Rate a closed ticket once (`{ rate: 1-5, description: string }`), users only |
| `GET` | `/api/tickets/stats` | Ticket counts per status |
| `POST` `PUT` `DELETE` | `/api/ticket-groups[/{id}]` | Manage ticket categories, responders only |
| `GET` `POST` `PUT` `DELETE` | `/api/accounts[/{id}]` | Manage accounts, responders only |
| `GET` | `/ticketAttachments/{file}` | Download an attachment of a visible ticket |

Live updates use SignalR at `/ticketHub`, proxied to the backend and authenticated by the session cookie.

---

## 7. Quality & Verification Commands

| Command | Action |
| :--- | :--- |
| `pnpm typecheck` | Run strict TypeScript compiler verification (`tsc --noEmit`) |
| `pnpm test` | Run the unit tests (Vitest) |
| `pnpm lint` | Run ESLint static analysis |
| `pnpm lint:fix` | Automatically fix ESLint formatting and import sorting |
| `pnpm build` | Create optimized Next.js production build |
| `pnpm start` | Start the production server |
