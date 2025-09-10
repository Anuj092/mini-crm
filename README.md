## Mini CRM for Sales Teams

### 1) Business Problem
Sales reps currently manage leads in spreadsheets, making it hard for managers to understand pipeline activity and outcomes. We need a basic CRM where:

- **Sales Reps** can add/update their leads and convert them into opportunities.
- **Managers** can see all data (team view).
- **Admin** exists for future (optional for MVP).

### 2) Objectives 
- **Auth & RBAC** using JWT with roles.
- **CRUD operations for Leads.**
- **CRUD operations for Opportunities.**
- **Convert a Lead → Opportunity.**
- **Role filtering**: Rep sees own data, Manager sees all.
- **Simple frontend UI** with tables and forms.
- Dashboard counts (Leads by status, Opportunities by stage).
- Admin role + user management.
- Deployment (Vercel + MongoDB Atlas).

### 3) Roles & Permissions (Simplified)
- **Sales Rep**: Create/edit/delete their own leads; convert them into opportunities; see their own data only.
- **Sales Manager**: See all leads/opportunities; can update stages; can assign ownership when creating opps.
- **Admin (bonus)**: Manage users and roles.

### 4) Tech Stack
- **Frontend**: Next.js (React)
- **Backend**: Next.js API Routes (Node.js)
- **Auth**: JWT (cookie or Bearer token)
- **Data Store**: `db/db.json` (JSON file)

### 5) Data Model
Users
```json
{
  "id": "u123",
  "name": "Alice",
  "email": "alice@acme.com",
  "password": "...",
  "role": "rep"  // rep | manager | admin
}
```

Leads
```json
{
  "id": "l001",
  "name": "Bob Buyer",
  "email": "bob@buyer.com",
  "phone": "9999999999",
  "status": "New",  // New | Contacted | Qualified
  "ownerId": "u123"
}
```

Opportunities
```json
{
  "id": "o001",
  "title": "Bob Buyer – First Deal",
  "value": 5000,
  "stage": "Discovery",  // Discovery | Proposal | Won | Lost
  "ownerId": "u123",
  "leadId": "l001"
}
```

### 6) Architecture Overview
- **API** in `src/app/api/*` using Next.js App Router.
- **Auth** utilities in `src/lib/auth.ts` (JWT sign/verify, bcrypt) and **RBAC** helpers in `src/lib/rbac.ts`.
- **Data access** in `src/lib/db.ts` (reads/writes `db/db.json`).
- **Types** in `src/lib/types.ts`.

### 7) Authentication & RBAC
- Signup/Login issue a **JWT** containing `{ id, email, name, role }`.
- Tokens are set as an **HTTP-only cookie** (`token`) or accepted as `Authorization: Bearer <token>`.
- `requireAuth()` guards API routes and injects the current user payload.
- **Role filtering**: Reps see own records; Managers see all. Mutations can check role when needed.

### 8) API Endpoints
Note: Routes use JSON bodies and return JSON responses.

Auth
- `POST /api/auth/signup` → create user, set cookie, return user (no password).
- `POST /api/auth/login` → verify credentials, set cookie, return user (no password).
- `GET /api/me` → return `{ user }` from token or `{ user: null }`.
- (Optional) `POST /api/auth/logout` → clear cookie.

Leads
- `GET /api/leads` → list leads (rep: own; manager: all).
- `POST /api/leads` → create lead (owner = current user).
- `PUT /api/leads/:id` → update a lead (rep: own only; manager: any).
- `DELETE /api/leads/:id` → delete a lead (rep: own only; manager: any).
- `POST /api/leads/:id/convert` → create opportunity from lead; set lead status to `Qualified`.

Opportunities
- `GET /api/opportunities` → list opportunities (rep: own; manager: all).
- `POST /api/opportunities` → create opportunity (owner = current user; manager can set owner).
- `PUT /api/opportunities/:id` → update stage/value (rep: own; manager: any).
- `DELETE /api/opportunities/:id` → delete (rep: own; manager: any).

Validation
- Payloads validated with **zod** in route handlers.

### 9) Frontend Screens (MVP)
- **Login Page** → email/password login; stores JWT cookie automatically.
- **Leads Page** → table of leads; add/edit/delete; convert button.
- **Opportunities Page** → table of opportunities; update stage/value.

Bonus (optional)
- **Admin Page** → manage users/roles.
- **Dashboard strip** → counts by status/stage.

### 10) Setup & Local Development
Prerequisites: Node.js 18+.

1. Install dependencies
```bash
npm install
```

2. Configure environment
```bash
# .env.local
JWT_SECRET=replace-with-a-strong-secret
```

3. Run dev server
```bash
npm run dev
```

4. Open the app at `http://localhost:3000`

Database file is created at `db/db.json` on first run.

### 11) Success Criteria
- Reps can login and see only their leads/opportunities.
- Managers can login and see all data.
- Leads CRUD works end-to-end with role filtering.
- Convert Lead → Opportunity works (opportunity created; lead marked `Qualified`).
- Opportunities can be updated by stage/value.
- Frontend forms/tables function end-to-end against the API.

### 12) Code Quality Notes
- Clear domain **types** in `src/lib/types.ts`.
- **RBAC** guard (`requireAuth`) centralizes auth checks.
- **Validation** with zod for all mutation inputs.
- **Error handling** returns consistent JSON `{ error: string }` with proper status codes.
- **Small, focused modules** (`auth`, `rbac`, `db`) to keep logic testable and readable.

### 13) Current Status (Repo)
Implemented:
- Auth (signup/login, JWT cookie), `GET /api/me`.
- Leads: list/create.
- Opportunities: list/create.
- JSON file storage with helpers for CRUD.

To implement next (MVP completion):
- Leads `PUT/DELETE`, conversions endpoint.
- Opportunities `PUT/DELETE`.
- Frontend pages for Login, Leads, Opportunities.
- Optional logout endpoint and dashboard strip.
