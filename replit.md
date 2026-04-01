# Workspace

## Overview

pnpm workspace monorepo using TypeScript. School Fee Management System — a full-stack admin portal for school administrators to manage students, fee structures, invoices, and M-Pesa payments, with SMS reminders via Africa's Talking.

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
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Auth**: bcrypt password hashing + express-session cookies
- **SMS**: Africa's Talking API (placeholder key in environment)

## Default Admin Account

- Email: `admin@school.com`
- Password: `admin123`

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── school-fees/        # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── admins.ts
│           ├── students.ts
│           ├── fee-structures.ts
│           ├── invoices.ts
│           └── payments.ts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

1. **Admin Login** — email/password with session cookies
2. **Dashboard** — total students, fees collected, pending balance, invoice status breakdown, recent payments, class breakdown
3. **Student Management** — add, edit, delete students (name, admission number, class, parent phone)
4. **Fee Structures** — create fee structures (e.g. "Term 1 2026") with due dates and amounts; automatically generates invoices for all existing students
5. **Invoice Tracking** — per-student invoices with status (pending/partial/paid)
6. **M-Pesa Payments** — manually record payments with transaction ID, amount, notes; invoice status auto-updates
7. **SMS Reminders** — send bulk SMS via Africa's Talking to parents with pending/partial balances
8. **Payment History** — full history of payments per student/invoice

## API Routes

All routes require authentication via session cookie except `/api/auth/login`.

- `POST /api/auth/login` — login
- `POST /api/auth/logout` — logout
- `GET /api/auth/me` — current user
- `GET/POST /api/students` — list/create students
- `GET/PATCH/DELETE /api/students/:id` — get/update/delete student
- `GET/POST /api/fee-structures` — list/create fee structures (auto-generates invoices)
- `GET/DELETE /api/fee-structures/:id`
- `GET /api/invoices` — list invoices (filter by studentId, feeStructureId, status)
- `GET /api/invoices/:id`
- `GET/POST /api/payments` — list/record payments
- `DELETE /api/payments/:id`
- `POST /api/sms/send-reminders` — send SMS via Africa's Talking
- `GET /api/dashboard/summary`
- `GET /api/dashboard/recent-payments`
- `GET /api/dashboard/class-breakdown`

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET` — Session signing secret (set in Replit secrets)
- `AFRICAS_TALKING_API_KEY` — Africa's Talking API key (placeholder, set before use)
- `AFRICAS_TALKING_USERNAME` — Africa's Talking username (default: "sandbox")
- `AFRICAS_TALKING_SENDER_ID` — Optional sender ID

## Database Schema

- `admins` — admin users with hashed passwords
- `students` — student records
- `fee_structures` — fee periods with amounts and due dates
- `invoices` — auto-generated per student per fee structure
- `payments` — M-Pesa payment records linked to invoices

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` with `composite: true`. The root `tsconfig.json` lists all lib packages as project references. Leaf workspace packages (artifacts, scripts) are not in the root references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` for libs
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types
- `pnpm --filter @workspace/db run push` — push DB schema changes
