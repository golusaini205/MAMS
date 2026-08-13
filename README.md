# Military Asset Management System (MAMS)

Enterprise-grade inventory system for tracking vehicles, weapons, and ammunition across multiple military bases — with RBAC, cross-base transfers, dynamic balance calculations, and a full audit trail.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React (Vite), Tailwind CSS, Lucide React, Recharts, Axios |
| Backend | Node.js, Express.js (ES modules) |
| Database | **MongoDB** (Mongoose ODM) |
| Auth | JWT + Bcrypt |

## Balance Model

```
Net Movement   = Purchases + Transfers In − Transfers Out
Closing Balance = Opening Balance + Net Movement − Assigned − Expended
```

Balances are computed via MongoDB aggregations (not duplicated stock rows).

## Prerequisites

- Node.js **v18+** and npm
- MongoDB **6+** (local, Docker, or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)
- Git

## Quick Start

### 1. MongoDB

**Option A — local MongoDB** already running on `27017`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/military_assets
```

**Option B — Docker:**

```bash
docker compose up -d
```

**Option C — Atlas:** paste your connection string into `backend/.env` as `MONGODB_URI`.

### 2. Backend

```bash
cd backend
cp .env.example .env   # set MONGODB_URI + JWT_SECRET
npm install
npm run db:init
npm run db:seed
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173

## Sample Test Accounts

| Role | Username | Password | Base |
|------|----------|----------|------|
| Admin | `admin_user` | `AdminPass123!` | All Bases (Global) |
| Base Commander | `commander_alpha` | `CommandPass123!` | Fort Alpha |
| Logistics Officer | `logistics_officer` | `LogisticsPass123!` | Fort Alpha |

## RBAC Matrix

| Capability | Admin | Base Commander | Logistics Officer |
|------------|:-----:|:--------------:|:-----------------:|
| Dashboard (scoped) | All bases | Own base only | All bases |
| Purchases (create) | ✓ | — | ✓ |
| Purchases (view) | ✓ | Own base | ✓ |
| Transfers (create) | ✓ | From own base | ✓ |
| Assignments / Expenditures | ✓ | Own base | — |
| Audit Trail | ✓ | — | — |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | JWT login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/assets/dashboard` | Opening / net / closing metrics |
| GET | `/api/assets/bases` | List bases |
| GET | `/api/assets/equipment-types` | List equipment |
| GET | `/api/assets/audit-logs` | Admin audit trail |
| GET/POST | `/api/purchases` | List / create purchases |
| GET/POST | `/api/transfers` | List / create transfers |
| GET/POST | `/api/assignments` | List / create assignments |
| PATCH | `/api/assignments/:id/return` | Return assignment to stock |
| GET/POST | `/api/expenditures` | List / create expenditures |

## Deployment

1. **Database** — MongoDB Atlas (or hosted Mongo). Set `MONGODB_URI`. Run `npm run db:seed` once.
2. **Backend** — Render / Railway. Env: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`.
3. **Frontend** — Vercel / Netlify. Env: `VITE_API_BASE_URL`.

## License

Educational / assignment use.
