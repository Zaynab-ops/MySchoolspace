# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Full-stack School Management System — supporting multiple schools, with admin login, student management, academic records, M-Pesa payments, parent portal, staff management, SMS/WhatsApp messaging, audit logs, and reporting dashboards.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 + express-session
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + Recharts
- **Auth**: bcrypt password hashing + express-session cookies (admin + parent sessions)
- **SMS**: Africa's Talking API
- **M-Pesa**: Daraja STK Push API

## Default Admin Account

- Email: `admin@school.com`
- Password: `admin123`
- School: Demo Primary School (schoolId=1)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── routes/     # All API route handlers
│   │       └── lib/        # session, audit, mpesa, sms helpers
│   └── school-fees/        # React + Vite frontend
│       └── src/
│           ├── pages/      # All frontend pages
│           └── components/ # Layout + UI components
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── schools.ts
│           ├── admins.ts
│           ├── students.ts
│           ├── parents.ts
│           ├── student-parents.ts
│           ├── staff.ts
│           ├── academic-years.ts
│           ├── subjects.ts
│           ├── grades.ts
│           ├── fee-structures.ts
│           ├── invoices.ts
│           ├── payments.ts
│           ├── audit-logs.ts
│           ├── mpesa-transactions.ts
│           ├── sms-logs.ts
│           └── activity-log.ts   # System event feed (PAYMENT_RECEIVED, STUDENT_ENROLLED, SMS_SENT, STK_PUSH)
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

### Admin Portal
1. **Multi-School Support** — each school has isolated data; register at `/register`
2. **Dashboard** — redesigned with KPI stat cards (fees collected, outstanding, collection rate %, total students), term selector, quick actions (add student, record payment modal, bulk SMS, download term report), unpaid students list with per-student M-Pesa STK reminder, activity feed of recent system events, CBC deadline strip; all data filterable by academic year term
3. **Student Management** — full CRUD with expanded profiles: gender, DOB, stream, parent name/email/phone, admission date
4. **Staff Management** — CRUD for all staff roles (teacher, admin, accountant, principal, etc.)
5. **Academic Years** — create/manage academic years and terms; set current term
6. **Subjects** — manage school subjects per class
7. **Grades** — record and view student grades (auto-computes A-E grade); report cards with class position
8. **Fee Structures** — create fee periods with amounts and due dates; auto-generates invoices for all students
9. **Invoice Tracking** — per-student invoices (pending/partial/paid status)
10. **Payments** — manually record payments; invoice status auto-updates
11. **M-Pesa STK Push** — initiate Daraja STK Push payments; callback auto-records payment
12. **SMS & Messaging** — fee reminders (to pending/partial invoices) + bulk messages by class; message history log
13. **Audit Logs** — all admin actions are logged (entity, action, actor, timestamp, IP)

### Parent Portal
14. **Parent Login** — at `/parent-portal/login` — separate session from admin
15. **Parent Dashboard** — view children's invoices, balances, and fee statuses

### Teacher Portal
16. **Teacher Login** — at `/teacher-login` — separate session from admin/parent
17. **Teacher Dashboard** — read-only view: student list, fee statuses, grades by subject/class; logout
18. **Staff Portal Access** — admin sets staff password via Staff Management form (Teacher Portal Access section)

### Settings
19. **School Settings** — general info + per-school M-Pesa configuration (shortcode, keys, passkey, env toggle, callback URL, Safaricom setup guide)

## Session Keys

- Admin: `adminId`, `schoolId`
- Parent: `parentId`, `parentSchoolId`
- Staff/Teacher: `staffId`, `staffSchoolId`

## Grade Computation

- A ≥ 80%, B ≥ 70%, C ≥ 60%, D ≥ 50%, E otherwise

## API Routes

### Auth
- `POST /api/auth/login` — admin login
- `POST /api/auth/logout` — admin logout
- `GET /api/auth/me` — current admin user

### Schools
- `POST /api/schools/register` — register new school + admin
- `GET /api/schools/me` — current school info
- `PATCH /api/schools/me` — update school info

### Students
- `GET/POST /api/students`
- `GET/PATCH/DELETE /api/students/:id`

### Parents
- `GET/POST /api/parents` — admin list/create parents
- `POST /api/parents/login` — parent login
- `POST /api/parents/logout`
- `GET /api/parents/me` — parent dashboard (children + invoices)
- `GET/DELETE /api/parents/:id`
- `POST /api/parents/:id/students` — link student to parent

### Staff
- `POST /api/staff/login` — staff/teacher login (no admin auth required)
- `POST /api/staff/logout`
- `GET /api/staff/me` — teacher portal data (students, grades, invoices, subjects)
- `GET/POST /api/staff` — admin: list/create staff
- `GET/PATCH/DELETE /api/staff/:id` — admin: view/update/delete staff

### Academic Years
- `GET/POST /api/academic-years`
- `PATCH/DELETE /api/academic-years/:id`

### Subjects
- `GET/POST /api/subjects`
- `PATCH/DELETE /api/subjects/:id`

### Grades
- `GET/POST /api/grades`
- `DELETE /api/grades/:id`
- `GET /api/grades/report-card/:studentId`

### Finance
- `GET/POST /api/fee-structures`
- `GET/DELETE /api/fee-structures/:id`
- `GET /api/invoices`
- `GET /api/invoices/:id`
- `GET/POST /api/payments`
- `DELETE /api/payments/:id`

### M-Pesa
- `POST /api/mpesa/stk-push` — initiate STK push
- `POST /api/mpesa/callback` — Safaricom callback (no auth)
- `GET /api/mpesa/transactions`

### SMS
- `POST /api/sms/send-reminders` — send fee reminder SMS
- `POST /api/sms/bulk` — send bulk SMS by class or all
- `GET /api/sms/logs`

### Audit & Dashboard
- `GET /api/audit-logs`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/recent-payments`
- `GET /api/dashboard/class-breakdown`
- `GET /api/dashboard/fee-trends`

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET` — Session signing secret
- `AFRICAS_TALKING_API_KEY` — Africa's Talking API key
- `AFRICAS_TALKING_USERNAME` — Africa's Talking username (default: "sandbox")
- `AFRICAS_TALKING_SENDER_ID` — Optional sender ID
- `MPESA_CONSUMER_KEY` — Daraja API consumer key
- `MPESA_CONSUMER_SECRET` — Daraja API consumer secret
- `MPESA_SHORTCODE` — M-Pesa shortcode (default: "174379" sandbox)
- `MPESA_PASSKEY` — Daraja passkey
- `MPESA_CALLBACK_URL` — Public URL for M-Pesa callback
- `MPESA_ENV` — "production" or "sandbox" (default: sandbox)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` with `composite: true`. The root `tsconfig.json` lists all lib packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` for libs
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types from openapi.yaml
- `pnpm --filter @workspace/db run push` — push DB schema changes
