# IncidentDesk

A MERN-style incident management app where teams report, track, investigate, and resolve production incidents with role-based access control, SLA tracking, automatic service health calculation, and postmortems.

## Live Deployment

- **Frontend (Vercel):** https://incidentdesk-app-build.vercel.app/
- **Backend API (Vercel):** https://incidentdesk-api.vercel.app
- **Health Check:** https://incidentdesk-api.vercel.app/api/health

## Features

- **Role-Based Access Control (enforced on backend)**
  - `admin`: full engineer permissions plus service CRUD and user role management.
  - `engineer`: create/update incidents, change severity/assignee, advance status, add comments, write postmortems.
  - `viewer`: read-only access (default role on registration; registration ignores any supplied role).
  - User is reloaded from MongoDB on every authenticated request so role changes apply immediately.
- **Incident Lifecycle & SLA Rules**
  - Strict forward-only status flow: `Open → Investigating → Mitigated → Resolved → Closed`.
  - Automatic SLA response deadline (`SEV1`: 15 min, `SEV2`: 1 hour, `SEV3`: 4 hours), recalculated on severity changes.
  - `Overdue` = `Open` and past `responseDueAt`.
  - `resolvedAt` set automatically when moved to `Resolved`.
  - Postmortem (`root cause`, `fix`, `prevention`) editable only when `Resolved`; all 3 fields required to close.
  - `Closed` incidents are permanently read only (no edits, status changes, or comments).
- **Atomic Audit Timeline**
  - Creation, status, severity, assignee changes, and comments are written to `TimelineEntry` inside Prisma transactions (`prisma.$transaction`).
- **Service Health**
  - `Down`: has an `Open` or `Investigating` `SEV1` incident.
  - `Degraded`: has any unresolved incident (`Open`, `Investigating`, `Mitigated`).
  - `Operational`: otherwise.
  - Services with existing incidents cannot be deleted (`409`).
- **Modern SaaS UI**
  - Light/dark mode via CSS variables in `client/src/styles/theme.css`.
  - Responsive sidebar/topbar layout (mobile drawer), Dashboard stat & service health cards, searchable/filterable Incidents table (cards on mobile), Incident Detail stepper, timeline, side panel, and postmortem form.
  - Reusable `Button`, `Input`, `Select`, `Textarea`, `Modal`, `ConfirmModal`, `Badge`, `Card`, `Toast`, `Skeleton`, and `EmptyState` components.

## Tech Stack

- **Database**: MongoDB Atlas
- **ORM**: Prisma ORM v6 (`prisma@6`, `@prisma/client@6`, no Mongoose)
- **Backend**: Node.js (CommonJS), Express 5, JWT, bcrypt, `express-validator`, `cors`, `dotenv`
- **Frontend**: React (Vite), React Router, Axios, plain CSS, `lucide-react`
- **Testing**: Jest + Supertest against isolated `IncidentDesk_test` database

## Architecture

IncidentDesk uses a clean, layered client–server architecture deployed as two Vercel projects backed by MongoDB Atlas.

### System Architecture

```mermaid
flowchart TD
    User["User Browser"] --> FE["Frontend: React 19 + Vite (Vercel)"]
    FE --> SPA["client/vercel.json (SPA Rewrites to index.html)"]
    FE --> Axios["Axios Client (Bearer JWT + 401 Interceptor)"]
    Axios -->|"HTTPS REST + CORS (VITE_API_URL)"| API["Backend: Express 5 API (Vercel)"]

    subgraph Backend["server/src (Layered Express Architecture)"]
        API --> Routes["Routes (/api/auth, /users, /services, /incidents, /dashboard)"]
        Routes --> MW["Middleware (requireAuth DB Reload, requireRole, validate)"]
        MW --> Ctrl["Controllers (HTTP Request/Response Handlers)"]
        Ctrl --> Svc["Services (Business Logic, RBAC, prisma.$transaction)"]
        Svc --> Helpers["Utils (incidentHelpers, constants, AppError, response)"]
        API --> Err["errorHandler (AppError, JSON, JWT, Prisma Codes)"]
    end

    Svc --> Prisma["Prisma ORM v6 (Shared PrismaClient)"]
    Prisma --> DB[("MongoDB Atlas (IncidentDesk / IncidentDesk_test)")]
```

### Data Model (Prisma + MongoDB)

```mermaid
erDiagram
    User ||--o{ Incident : "creates (createdById)"
    User ||--o{ Incident : "assigned to (assigneeId)"
    User ||--o{ TimelineEntry : "authors (actorId)"
    Service ||--o{ Incident : "has (serviceId)"
    Incident ||--o{ TimelineEntry : "logs (incidentId)"

    User {
        ObjectId id PK
        string name
        string email UK
        string passwordHash
        Role role "admin, engineer, viewer"
    }
    Service {
        ObjectId id PK
        string name UK
        string description
    }
    Incident {
        ObjectId id PK
        string title
        string description
        ObjectId serviceId FK
        Severity severity "SEV1, SEV2, SEV3"
        IncidentStatus status "Open, Investigating, Mitigated, Resolved, Closed"
        ObjectId createdById FK
        ObjectId assigneeId FK "nullable"
        datetime responseDueAt
        datetime resolvedAt "nullable"
        string postmortemCause "nullable"
        string postmortemFix "nullable"
        string postmortemPrevention "nullable"
    }
    TimelineEntry {
        ObjectId id PK
        ObjectId incidentId FK
        ObjectId actorId FK
        TimelineType type "created, status, severity, assignee, comment"
        string message
    }
```

### Layer Responsibilities

| Layer | Location | Responsibility |
| --- | --- | --- |
| UI & Routing | `client/src/pages/`, `client/src/components/` | Role-aware pages, protected routes, responsive layout, light/dark theme, reusable form/modal/display components. |
| State & API Client | `client/src/context/`, `client/src/api/` | `AuthContext`, `ThemeContext`, `ToastContext`, Axios instance injecting JWT Bearer tokens and redirecting on `401` (exempting `/auth/login` and `/auth/register`). |
| Routes & Validators | `server/src/routes/`, `server/src/validators/` | Mounts REST endpoints, applies auth/role guards, validates inputs with `express-validator`. |
| Middleware | `server/src/middleware/` | `requireAuth` (verifies JWT and reloads current user from MongoDB), `requireRole`, `validate`, and centralized `errorHandler`. |
| Controllers | `server/src/controllers/` | Thin HTTP layer picking allowed fields, invoking services, and returning standardized JSON responses. |
| Services & Utils | `server/src/services/`, `server/src/utils/` | Enforces status lifecycle, SLA deadlines, postmortem closure rules, service health computation, and atomic `prisma.$transaction` audit writes. |
| Data & Tests | `server/prisma/`, `server/tests/` | Prisma MongoDB schema, admin seed script, and Jest + Supertest integration suite targeting `IncidentDesk_test`. |

### Project Structure

```text
incidentdesk/
├── server/
│   ├── prisma/
│   │   ├── schema.prisma     # MongoDB models & enums (User, Service, Incident, TimelineEntry)
│   │   └── seed.js           # Seeds initial admin from server/.env
│   ├── src/
│   │   ├── config/           # env.js, prisma.js (single shared PrismaClient)
│   │   ├── routes/           # Express routers
│   │   ├── controllers/      # Thin HTTP handlers
│   │   ├── services/         # Business logic & Prisma transactions
│   │   ├── middleware/       # auth.js, validate.js, errorHandler.js
│   │   ├── validators/       # express-validator rules
│   │   ├── utils/            # AppError, constants, response, incidentHelpers
│   │   ├── app.js            # Express app (exported for Supertest)
│   │   └── server.js         # DB connect + HTTP listen + graceful shutdown
│   └── tests/                # Jest + Supertest suite (IncidentDesk_test)
└── client/
    ├── vercel.json           # SPA rewrite rule for client-side route refreshes
    └── src/
        ├── api/              # Axios instance (401 redirect) & endpoint wrappers
        ├── components/       # Reusable UI & modal components
        ├── pages/            # Login, Register, Dashboard, Incidents, Detail, Services, Users
        ├── context/          # AuthContext, ThemeContext, ToastContext
        ├── hooks/            # useAuth, useTheme, useToast, useDebouncedValue
        ├── utils/            # constants, formatters
        └── styles/           # theme.css (tokens), global.css (layout & components)
```

## Setup

### 1. Backend Environment
Copy `server/.env.example` to `server/.env` and fill in your values:

```env
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster>/IncidentDesk?retryWrites=true&w=majority"
PORT=4000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_NAME=IncidentDesk Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

### 2. Install & Sync Database
```powershell
cd server
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

### 3. Frontend Setup
```powershell
cd client
npm install
npm run dev
```

Open http://localhost:5173 (API runs on http://localhost:4000).

## API Summary

| Method | Endpoint | Access | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Always creates `viewer` role |
| `POST` | `/api/auth/login` | Public | Returns `{ user, token }` |
| `GET` | `/api/auth/me` | Auth | Reloads user from DB |
| `GET` | `/api/users` | Admin | Lists users + unresolved assigned count |
| `GET` | `/api/users/assignees` | Admin, Engineer | Lists assignable users |
| `PATCH` | `/api/users/:id/role` | Admin | Blocks self-change & demotion with unresolved incidents |
| `GET` | `/api/services` | Auth | Includes computed service health |
| `POST` | `/api/services` | Admin | Unique name |
| `PATCH` | `/api/services/:id` | Admin | Update name/description |
| `DELETE` | `/api/services/:id` | Admin | Returns `409` if incidents exist |
| `GET` | `/api/incidents` | Auth | Query: `search`, `status`, `severity`, `service`, `page`, `limit` |
| `POST` | `/api/incidents` | Admin, Engineer | Creates incident + `created` timeline entry |
| `GET` | `/api/incidents/:id` | Auth | Includes `isOverdue` and `nextStatus` |
| `PATCH` | `/api/incidents/:id` | Admin, Engineer | Updates details, severity, assignee, postmortem |
| `PATCH` | `/api/incidents/:id/status` | Admin, Engineer | Strict forward transition |
| `GET` | `/api/incidents/:id/timeline` | Auth | Chronological audit & comment log |
| `POST` | `/api/incidents/:id/timeline` | Admin, Engineer | Adds comment (blocked when `Closed`) |
| `GET` | `/api/dashboard` | Auth | Unresolved by severity, overdue count, avg resolve min, service health |

## Running Tests

Tests run against `IncidentDesk_test` (derived automatically from `DATABASE_URL` in `server/.env` without modifying `IncidentDesk`).

```powershell
cd server
npm test
```

## Screenshots

- _Placeholder:_ Dashboard (Light Mode)
- _Placeholder:_ Dashboard (Dark Mode)
- _Placeholder:_ Incidents List & Mobile Cards
- _Placeholder:_ Incident Detail (Stepper, Timeline, Postmortem)
- _Placeholder:_ Services & Users Management

## Known Limitations

- Single-organization workspace (no multi-tenancy or SSO).
- No real-time WebSocket push (pages refresh on navigation or user action).
- Leftover template files exist in the repository root from initial project creation (`app/`, `components/`, `lib/`, `public/`, root `package.json`).

## Code0 Notes

The `incidentdesk` system was built exclusively using **Code0 (`frigga.code0`)** — no other AI coding tools were used. Key development tasks completed with Code0 include:

- **Schema & Database Setup:** Designed the MongoDB Prisma schema (`User`, `Service`, `Incident`, `TimelineEntry`), enums, shared Prisma client, and admin seed script (`server/prisma/schema.prisma`, `server/prisma/seed.js`).
- **Authentication & Live RBAC:** Built registration (forced `viewer` role), JWT login, per-request user reload middleware (`server/src/middleware/auth.js`), and admin role-change guardrails (`server/src/services/userService.js`).
- **Incident Lifecycle, SLA & Audit Timeline:** Implemented strict forward-only status transitions, severity-based SLA response deadlines, postmortem closure checks, read-only `Closed` rules, and atomic `prisma.$transaction` timeline logging (`server/src/utils/incidentHelpers.js`, `server/src/services/incidentService.js`).
- **Service Health, Dashboard & Error Handling:** Added computed service health (`Down`/`Degraded`/`Operational`), delete conflict protection (`409`), dashboard aggregations, strict CORS config, and centralized Prisma/JWT/AppError mapping (`server/src/services/serviceService.js`, `server/src/services/dashboardService.js`, `server/src/middleware/errorHandler.js`).
- **Frontend & Integration Test Suite:** Built the React + Vite UI, Axios `401` interceptor and `AuthContext` session handling, reusable components, and the Jest + Supertest suite against `IncidentDesk_test` (`client/src/`, `server/tests/incidentDesk.test.js`).

- _Optional personal note:_ Add any specific bugs encountered, design trade-offs, or next improvements before submitting.
