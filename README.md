# MediBite KDS — Smart Hospital Canteen & Diet-Aware Live Kitchen Display System

A hospital canteen where doctors prescribe dietary safety, the kitchen cooks critical meals first, and every rupee is traceable to a hash.

**End-to-end flow:** Doctor assigns a diabetic diet to patient Ramesh → Ramesh sees Gulab Jamun locked ("Sugar 38g > 6g cap") and Steamed Khichdi ranked #1 → orders khichdi, wallet debited ₹180 → KDS ticket appears with priority weight 10 (medication-scheduled) → kitchen advances Queued → Preparing → DietVerified → OutForDelivery/Ready → Completed → patient sees live status via Socket.io.

## Tech stack (JavaScript only — no TypeScript)

- **Backend:** Node.js, Express 4.19, Mongoose 8, Socket.io 4.7, jsonwebtoken, bcryptjs, zod, helmet, cors, express-rate-limit, dotenv, cookie-parser
- **Frontend:** React 18, Vite 5, Tailwind CSS 3.4, React Router 6, Axios, socket.io-client, lucide-react
- **Database:** MongoDB (replica set / Atlas for ACID transactions; standalone local Mongo works via graceful non-transactional fallback in `server/utils/dbTransaction.js`)
- Not used: TypeScript, Next.js, GraphQL, Redux (React Context only)

## Setup

Prerequisites: Node 18+, MongoDB running locally or an Atlas URI.

```bash
# 1. Server
cd server
cp .env.example .env        # edit secrets + MONGO_URI if needed
npm install
npm run seed                # 5 users, 6 menu items, 13-point verification
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

Run algorithm tests: `cd server && npm test` (24 Jest tests).

## Demo credentials (seeded)

| Role | Identifier | Password/PIN | Location | Balance |
|---|---|---|---|---|
| Doctor | `DOC-101` | `password123` | DOCTOR_CABIN_1 | ₹1,500 |
| Patient (Diabetic) | `ADM-2026-01` | `1234` | WARD_B — Bed 12 | ₹2,000 → ₹1,820 after seed debit test |
| Patient (Post-Op) | `ADM-2026-02` | `1234` | ICU_WING — ICU-04 | ₹1,200 |
| Kitchen | `KIT-01` | `password123` | KITCHEN | — |
| Admin | `ADM-01` | `password123` | COUNTER_PICKUP | — |

Login locks for 15 minutes after 5 failed attempts (HTTP 423 `ACCOUNT_LOCKED`).

## The three core algorithms (`server/algorithms/`, pure + Jest-tested)

1. **Dynamic Min-Heap Priority Queue** — `P = W_role + T_prep − 1.5·T_wait` (lower = more urgent). Medication patient 10, doctor 20, ward patient 30, visitor 50. Aging makes starvation impossible: any ticket eventually surfaces.
2. **Hard Filter + Cosine Similarity Recommender** — unsafe dishes (allergen, texture, restricted tag, sugar/sodium/calorie caps) are eliminated first and shown locked with a reason; survivors are ranked by cosine similarity between the doctor's target nutrition vector and each dish vector.
3. **0/1 Knapsack DP** — optimal safe meal tray within sugar/sodium/calorie caps + wallet (`knapsackMealOptimizer.js`).
4. **Apriori Association Rules** — diet-safe frequently paired dishes from order history (`aprioriRecommender.js`). KDS queue is Shortest Job First with Aging in a min-heap; Ready deliveries are batch-grouped by ward/bed.

## API endpoints (base `/api`, Bearer JWT except login/refresh)

| Method | Path | Roles |
|---|---|---|
| POST | `/auth/login` | public |
| POST | `/auth/refresh` | refresh cookie |
| POST | `/auth/logout` | any |
| GET | `/auth/me` | any |
| GET | `/menu` | any (patient: locked items + `lockReason`) |
| GET | `/menu/recommendations` | patient |
| POST/PATCH/DELETE | `/menu`, `/menu/:id` | admin (delete = `isAvailable:false`) |
| POST | `/orders` | patient, doctor, admin (idempotencyKey supported) |
| GET | `/orders`, `/orders/:id` | role-filtered |
| PATCH | `/orders/:id/status` | kitchen, admin (strict transition matrix) |
| GET | `/doctor/patients` | doctor |
| POST | `/doctor/diet/:patientId` | assigned doctor only |
| GET/PATCH | `/doctor/approvals`, `/doctor/approvals/:orderId` | doctor |
| GET | `/doctor/intake/:patientId` | doctor |
| POST | `/wallet/topup` | admin |
| POST | `/wallet/checkout` | patient, doctor (sandbox eSewa/Khalti) |
| GET | `/wallet/transactions`, `/wallet/statement` | own / patient |
| GET | `/wallet/audit/:userId` | admin (hash-chain verification) |
| GET | `/menu/optimal-combo`, `/menu/pairings/:menuItemId` | patient |
| GET | `/kds/queue` | kitchen, admin, doctor |
| GET | `/admin/users` | admin (for top-up/audit selection) |

Errors are `{ error, code }`. Key codes: `DIET_VIOLATION` 403, `INSUFFICIENT_FUNDS` 402, `OUT_OF_STOCK` 409, `INVALID_STATUS_TRANSITION` 400, `ACCOUNT_LOCKED` 423.

Order status flow: `PendingApproval → Queued → Preparing → DietVerified → Ready` (pickup) or `OutForDelivery` (delivery) `→ Completed`; `Rejected` refunds wallet + restores stock.

## Socket.io events (JWT via `handshake.auth.token`, push-only)

Rooms: `room:user:<id>`, `room:role:<role>`, `room:kitchen`.
Events: `kds:ticket-created`, `kds:ticket-updated` (kitchen), `order:created`, `order:status` (patient), `approval:pending` (doctor), `wallet:update` (user). All writes go through REST.

## Folder structure

```
medibite-kds/
├── server/
│   ├── algorithms/    priorityQueue (SJF+aging), dietRecommender, knapsackMealOptimizer, aprioriRecommender (pure)
│   ├── config/        db, env, cors
│   ├── constants/     roles, orderStatus, errorCodes
│   ├── controllers/   thin HTTP handlers
│   ├── services/      business logic (auth, order, dietGuard, menu, wallet, doctor)
│   ├── middleware/    auth, role, validate (zod), rateLimit, error
│   ├── models/        User, MenuItem, Order, WalletTransaction (hash-chained ledger)
│   ├── routes/        auth, menu, order, doctor, wallet, kds, admin
│   ├── sockets/       kdsSocket (JWT auth + rooms)
│   ├── utils/         encryption (AES-256-GCM + HMAC blind index), dbTransaction, retryOnConflict, redact
│   ├── validators/    zod schemas
│   ├── scripts/seed.js
│   ├── tests/algorithms/  24 Jest tests
│   ├── app.js         Express app factory (smoke-testable)
│   └── server.js      connect DB → transaction probe → HTTP + Socket.io
└── client/
    └── src/
        ├── components/  common, layout, doctor, patient, kds, admin
        ├── context/     AuthContext, SocketContext
        ├── hooks/       useAuth, useSocket
        ├── pages/       Login, PatientPortal, DoctorDashboard, KitchenDisplay, AdminDashboard
        └── services/    api (axios + refresh interceptor) + per-domain services
```

## Security notes

JWT access token (15m) + httpOnly refresh cookie (rotated, hash stored server-side), bcrypt password hashing, account lockout, zod validation on every write, rate limiting (login 10/15min, API 120/min), helmet, CORS locked to `CLIENT_URL`, AES-256-GCM encryption util + HMAC blind indexes for identifiers, atomic wallet/stock updates with `$gte` guards, hash-chained wallet ledger (`prevHash`/`txHash`, tamper-evident via `/wallet/audit`), password hashes never returned.

## Out of scope

Real payment gateways (sandbox only), TypeScript, Docker, email/SMS, registration, dark mode, i18n, Redis, E2E tests.
