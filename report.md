# e-Banking API Simulator — Project Report

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Database Design](#4-database-design)
5. [API Endpoints](#5-api-endpoints)
6. [Work Performed — Phase by Phase](#6-work-performed--phase-by-phase)
   - [Phase 1 — Bug Fixes (Initial)](#phase-1--bug-fixes-initial)
   - [Phase 2 — SQLite Migration](#phase-2--sqlite-migration)
   - [Phase 3 — Field & Format Corrections](#phase-3--field--format-corrections)
   - [Phase 4 — Git Cleanup & History Rewrite](#phase-4--git-cleanup--history-rewrite)
   - [Phase 5 — responseUID on All Success Responses](#phase-5--responseuid-on-all-success-responses)
   - [Phase 6 — API Contract Overhaul](#phase-6--api-contract-overhaul)
   - [Phase 7 — React Frontend (Initial)](#phase-7--react-frontend-initial)
   - [Phase 8 — Full Frontend Build + Backend Extensions](#phase-8--full-frontend-build--backend-extensions)
   - [Phase 9 — HPS Branding + Moroccan Data Finalization](#phase-9--hps-branding--moroccan-data-finalization)
7. [Error Response Formats](#7-error-response-formats)
8. [Test Suite](#8-test-suite)
9. [Git History](#9-git-history)
10. [Key Technical Decisions](#10-key-technical-decisions)

---

## 1. Project Overview

This project is a **REST API simulator for an e-Banking system**, built with Node.js and Express. It simulates the back-end operations of a digital banking platform, providing endpoints for user authentication, customer management, card lifecycle management, and transaction history retrieval.

The API was built iteratively: starting from a skeleton with an in-memory mock database, progressing through a real SQLite persistence layer, and ending with a complete API contract aligned with banking industry conventions. A full React frontend was then built on top of the API.

**Base URL:** `http://localhost:3000`

---

## 2. Technology Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js >= 16.0.0 |
| Framework | Express 5.x |
| Database | SQLite via `better-sqlite3` 12.x |
| Cross-origin | `cors` 2.x |
| Test runner | PowerShell `Invoke-WebRequest` |
| Frontend framework | React 19 + Vite 8 |
| Frontend routing | React Router v6 |
| Frontend charts | Recharts 2.x |
| Frontend styling | CSS Modules (scoped per component) |
| Frontend HTTP | Native `fetch` API |

`better-sqlite3` was chosen over `sqlite3` because it is **synchronous** (no callback/promise overhead), which fits the Express synchronous request-handling pattern and simplifies error handling.

---

## 3. Project Structure

```
ebanking-project/                    # Back-end (Node.js / Express)
├── server.js                        # Express app entry point, route registration
├── package.json
├── report.md                        # This report
├── .gitignore                       # Excludes ebanking.db* files
│
├── data/
│   ├── database.js                  # SQLite init, table creation, seed data (41 transactions)
│   └── mockData.js                  # Legacy in-memory data (kept, no longer used)
│
├── controllers/
│   ├── auth.controller.js           # POST /auth/register, POST /auth/login
│   ├── customers.controller.js      # POST /customers/create, GET /customers/:id/cards
│   ├── cards.controller.js          # POST /cards/create|create-for-customer|info|transactions|action
│   └── transactions.controller.js   # GET /transactions (legacy)
│
├── routes/
│   ├── auth.routes.js
│   ├── customers.routes.js
│   ├── cards.routes.js
│   └── transactions.routes.js
│
├── docs/
│   └── API_CONTRACT.md              # Full API specification
│
├── test.ps1                         # PowerShell test suite (23 tests)
└── ebanking.db                      # SQLite database file (git-ignored)

ebanking-frontend/                   # Front-end (React + Vite)
├── index.html
├── vite.config.js
├── package.json
│
└── src/
    ├── main.jsx                     # React root mount
    ├── App.jsx                      # React Router v6: routes + auth state + localStorage
    ├── App.css
    ├── index.css                    # Global reset and base styles
    │
    ├── services/
    │   └── api.js                   # All fetch calls: login, register, getCustomerCards,
    │                                #   getCardInfo, getCardTransactions, performCardAction,
    │                                #   createCard, createCardForCustomer
    │
    └── pages/
        ├── LoginPage.jsx            # Login form with error handling
        ├── LoginPage.module.css
        ├── RegisterPage.jsx         # New user registration form
        ├── RegisterPage.module.css
        ├── CardDetailsPage.jsx      # Dynamic cards grid + per-card actions + eye toggle
        ├── CardDetailsPage.module.css
        ├── TransactionsPage.jsx     # Paginated transaction history with date filters
        ├── TransactionsPage.module.css
        ├── DashboardPage.jsx        # Analytics: bar chart, pie chart, metric cards
        ├── DashboardPage.module.css
        ├── CreateCardPage.jsx       # Create PHYSICAL/VIRTUAL/PREPAID card form
        └── CreateCardPage.module.css
```

---

## 4. Database Design

The database (`ebanking.db`) is a SQLite file created and seeded automatically on first run by `data/database.js`. It uses **WAL journal mode** for better concurrent read performance and enforces **foreign key constraints**.

### Tables

#### `customers`

| Column | Type | Notes |
|--------|------|-------|
| customerId | TEXT PRIMARY KEY | e.g. `CUST001` |
| clientCode | TEXT | e.g. `CLI001` — used for card creation lookup |
| username | TEXT | mirrors email |
| password | TEXT | plain-text for simulation only |
| firstName | TEXT | |
| lastName | TEXT | |
| email | TEXT UNIQUE | |
| dateOfBirth | TEXT | ISO date |
| phone | TEXT | |
| nationality | TEXT | default `FR` |
| status | TEXT | `ACTIVE` / `INACTIVE` |
| createdDate | TEXT | ISO timestamp |
| lastLoginDate | TEXT | updated on each login |
| demographicInfo | TEXT | JSON blob |
| primaryAddress | TEXT | JSON blob |
| secondaryAddress | TEXT | JSON blob (array) |

#### `cards`

| Column | Type | Notes |
|--------|------|-------|
| cardId | TEXT PRIMARY KEY | e.g. `CARD001` |
| customerId | TEXT | FK → customers |
| cardNumber | TEXT UNIQUE | 16-digit PAN |
| maskedPan | TEXT | `XXXX-****-****-XXXX` |
| cardHolderName | TEXT | |
| cardType | TEXT | `PHYSICAL` / `VIRTUAL` / `PREPAID` |
| cardProduct | TEXT | `VISA_DEBIT`, `MASTERCARD_CREDIT`, etc. |
| status | TEXT | `ACTIVE` / `INACTIVE` / `BLOCKED` |
| isBlocked | INTEGER | 0 or 1 |
| blockType | TEXT | stored but removed from API responses |
| blockReason | TEXT | `FRAUD`, `LOST`, `STOLEN` |
| isContactless | INTEGER | 0 or 1 |
| expiryDate | TEXT | `MM/YY` |
| activationDate | TEXT | ISO timestamp |
| cvv | TEXT | |
| accountNumber | TEXT | IBAN-format |
| accountIban | TEXT | IBAN |
| accountHolder | TEXT | stored but removed from API responses |
| bankCode | TEXT | |
| balance | REAL | |
| currency | TEXT | `MAD` |

#### `transactions`

| Column | Type | Notes |
|--------|------|-------|
| transactionId | TEXT PRIMARY KEY | e.g. `TXN001` |
| cardId | TEXT | FK → cards |
| customerId | TEXT | |
| amount | REAL | |
| currency | TEXT | |
| type | TEXT | `DEBIT` / `CREDIT` |
| status | TEXT | `COMPLETED` / `PENDING` |
| description | TEXT | |
| merchant | TEXT | JSON blob `{name, country, mcc}` |
| transactionDate | TEXT | ISO timestamp |
| postingDate | TEXT | ISO timestamp |
| category | TEXT | `SHOPPING`, `DINING`, `TRANSPORT`, etc. |
| reference | TEXT | |
| fee | REAL | |
| balanceAfter | REAL | stored but removed from API responses |

### Seed Data

The database is seeded once (guarded by `COUNT(*) = 0`) with:
- **3 customers**: CUST001 (Amine Benali / CLI001 / Casablanca), CUST002 (Salma Chraibi / CLI002 / Rabat), CUST003 (Youssef Mansouri / CLI003 / Marrakech)
- **5 cards**: CARD001–CARD002 for CUST001, CARD003–CARD004 for CUST002, CARD005 for CUST003
- **41 transactions** covering January 2024 through April 2025 across CARD001, CARD002, CARD003, and CARD005 — expanded from the original 11 to give the analytics dashboard meaningful multi-month data

---

## 5. API Endpoints

All requests include a `requestInfo` object. All success responses include a `responseInfo` with `resultID: "ProceedWithSuccess"`, `errorCode: "00000"`, and `responseUID` mirroring the incoming `requestUID`.

### Authentication

#### `POST /auth/register`

Creates a new user account.

**Request:**
```json
{
  "requestInfo": { "requestUID": "...", "requestDate": "...", "userID": "system" },
  "email": "john.doe@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):** Returns `customerId`, `username`, `message`.

---

#### `POST /auth/login`

Authenticates a user and returns a bearer token.

**Request:**
```json
{
  "requestInfo": { "requestUID": "...", "requestDate": "...", "userID": "system" },
  "email": "john.doe@example.com",
  "password": "hashed_password_1"
}
```

**Response (200):** Returns `customerId`, `token`, `username`, `firstName`, `lastName`. Updates `lastLoginDate` in the database.

---

### Customer Management

#### `POST /customers/create`

Creates a new customer and provisions their first card automatically.

**Request fields:** `requestInfo`, `firstName`, `lastName`, `email`, `cardProduct` (optional, defaults to `VISA_DEBIT`).

**Response (201):** Returns `customerId`, `cardNumber`, `maskedPan`.

---

#### `GET /customers/:customerId/cards`

Returns all cards belonging to a customer. `customerId` is a URL path parameter. Used by the frontend to populate the card grid and card selectors in the Transactions and Dashboard pages.

**Response (200):**
```json
{
  "responseInfo": { ... },
  "customerId": "CUST001",
  "cards": [
    {
      "cardId": "CARD001",
      "cardNumber": "4532123456789012",
      "maskedPan": "4532-****-****-9012",
      "cardHolderName": "AMINE BENALI",
      "status": "ACTIVE",
      "cardProduct": "VISA_DEBIT",
      "expiryDate": "12/26"
    }
  ]
}
```

**Error (404):** `{ "status": "ERROR", "message": "Customer not found" }` if the `customerId` does not exist.

---

### Card Management

#### `POST /cards/create`

Dual-path endpoint. Chooses behavior based on the `customerDetails` body:

**Path A — Create card for existing customer** (used by `POST /cards/create` with `customerId` inside `customerDetails`):
- Validates `customerId` exists
- Validates `cardType` is `PHYSICAL`, `VIRTUAL`, or `PREPAID`
- Creates a new `INACTIVE` `VISA_DEBIT` card for that customer
- Returns full card details

**Path B — Create new customer + card from Demographicinf** (original behavior):
- Reads `customerDetails.Demographicinf` and `customerDetails.primaryAddress`
- Validates all 13 required `Demographicinf` fields
- Validates `birthDate` format (YYYY-MM-DD), `titleCode` (MR/MS), phone (6+ digits), email format
- Validates at least one `addressLine1–4` is non-empty
- Returns `{ "status": "ERROR", "message": "..." }` for any validation failure

**Response (201):** Returns `cardNumber`, `maskedPan`, `cardHolderName`, `status`, `cardProduct`, `expiryDate`, `currency`, `customerId`, `cardId`.

---

#### `POST /cards/create-for-customer`

Simplified endpoint for the frontend's "Create Card" flow. Takes a `customerId` and `cardType` directly without requiring the full `customerDetails` wrapper.

**Request:**
```json
{
  "requestInfo": { "requestUID": "...", "requestDate": "...", "userID": "CUST001" },
  "customerId": "CUST001",
  "cardType": "VIRTUAL"
}
```

**Validation:**
- `customerId` required; returns 404 if not found
- `cardType` must be `PHYSICAL`, `VIRTUAL`, or `PREPAID` (defaults to `PHYSICAL`)

**Response (201):** Returns same fields as `/cards/create`.

---

#### `POST /cards/info`

Returns detailed card information.

**Request fields:** `requestInfo`, `cardNumber`.

**Response (200):** Returns card details + embedded `account` object (`accountNumber`, `iban`, `bankCode`, `balance`, `currency`).

> Fields intentionally excluded from response: `clientcode`, `account.accountHolder`.

---

#### `POST /cards/transactions`

Returns paginated transaction history with optional date filtering and a full analytics object.

**Request fields:** `requestInfo`, `cardNumber`, `startDate`, `endDate`, `page`, `pageSize`.

**Response (200):** Returns `cardNumber`, `page`, `pageSize`, `totalTransactions`, `totalPages`, `status`, `transactions[]`, and an `analytics` object.

**`analytics` object:**
```json
{
  "spendingByCategory": { "GROCERIES": 355.00, "DINING": 167.50, ... },
  "spendingByMerchant": { "Carrefour": 277.10, "Netflix": 63.96, ... },
  "monthlyExpenses": { "2024-01": 272.09, "2024-02": 244.77, ... },
  "transactionsPerCategory": { "GROCERIES": 4, "DINING": 3, ... },
  "topCategory": { "category": "GROCERIES", "total": 355.00 },
  "topMerchant": { "merchant": "Carrefour", "total": 277.10 },
  "currentVsPreviousMonth": {
    "currentMonth": "2024-04", "currentTotal": 289.89,
    "previousMonth": "2024-03", "previousTotal": 251.58,
    "percentageChange": 15.22, "trend": "UP"
  },
  "insightMessage": "Spending increased by 15.22% compared to last month"
}
```

**Date validation errors (flat format):**
- Invalid format → 400 `"Invalid date format. Use YYYY-MM-DD"`
- Future date → 400 `"Date cannot be in the future"`
- `startDate` after `endDate` → 400 `"startDate must be before endDate"`

> Fields intentionally excluded from each transaction: `cardId`, `merchant.mcc`, `balanceAfter`.

> Empty date range returns the analytics for all available transactions (no 404). The frontend displays an "empty" message.

---

#### `POST /cards/action`

Performs a lifecycle action on a card.

**Request fields:** `requestInfo` (with optional `institution`), `cardNumber`, `action`, `reason` (required for BLOCK).

**Valid actions (case-insensitive):**

| Action | Description | Preconditions |
|--------|-------------|---------------|
| `ACTIVATE` | Activates the card | Card must not already be ACTIVE |
| `DEACTIVATE` | Deactivates the card | Card must not already be INACTIVE |
| `BLOCK` | Blocks the card | Card must not be blocked; `reason` must be `FRAUD`, `LOST`, or `STOLEN` |
| `UNBLOCK` | Unblocks the card | Card must currently be blocked |

**Response (200):** Returns `cardNumber`, `maskedPan`, `action`, `blockReason`, `newStatus`, `previousStatus`, `timestamp`, `message`.

> Field intentionally excluded: `blockType`.

---

### Legacy Endpoint

#### `GET /transactions?cardId=<cardId>`

Returns all transactions for a card by `cardId`. Retained from the initial implementation.

---

## 6. Work Performed — Phase by Phase

### Phase 1 — Bug Fixes (Initial)

The starting `cards.controller.js` had four bugs that were corrected:

1. **Missing `iban` field in `createCard` response** — The `cardRowToAccount` helper was referencing `row.accountIban` but returning it as `iban`. The `createCard` success response was missing the field entirely.

2. **Grammar bug `"deactivateed"`** — The action label generation used a naive `action.toLowerCase() + "ed"` pattern, producing `"deactivateed"`. Fixed with a conditional: `action === 'DEACTIVATE' ? 'deactivated' : \`${action.toLowerCase()}ed\``.

3. **`cardType` required in DB insert but never passed** — The INSERT statement expected a `cardType` value but it was not being provided.

4. **Wrong comment `// GET /cards/create`** — Corrected to `// POST /cards/create`.

---

### Phase 2 — SQLite Migration

**Objective:** Replace the in-memory `mockData.js` with a persistent SQLite database.

**Steps taken:**

1. Installed `better-sqlite3` as a production dependency.

2. Created `data/database.js`:
   - Opens/creates `ebanking.db` at the project root.
   - Sets `PRAGMA journal_mode = WAL` and `PRAGMA foreign_keys = ON`.
   - Creates three tables: `customers`, `cards`, `transactions`.
   - Seeds all tables inside a single SQLite transaction, guarded by a `COUNT(*) = 0` check so the seed only runs once on a fresh database.

3. Rewrote all four controllers to use `db.prepare(...).get()` / `.all()` / `.run()` instead of array lookups on mock data.

4. Auto-generated IDs:
   - `customerId`: `CUST` + last 3 digits of `(COUNT(*) + 100)` → e.g. `CUST100`
   - `cardId`: `CARD` + last 3 digits of `(COUNT(*) + 100)` → e.g. `CARD100`

5. Helper functions for card generation:
   - `generateCardNumber()` — 16-digit number starting with `4532`
   - `maskCardNumber()` — `XXXX-****-****-XXXX`
   - `generateCVV()` — random 3-digit string
   - `getExpiryDate()` — current month + 3 years
   - `generateIBAN()` — `FR7630001` + 18 random digits

---

### Phase 3 — Field & Format Corrections

Several field-level discrepancies between the running code and the expected API contract were corrected:

| Issue | Fix |
|-------|-----|
| `resultID: "SUCCESS"` on success responses | Changed to `"ProceedWithSuccess"` across all controllers |
| `errorCode: "0"` on success responses | Changed to `"00000"` |
| `institution` field inside `requestInfo` was not being accepted | Added to request reading and passed through |
| `clientcode` appearing in `/cards/info` response | Removed — field is not in the API contract |
| `account.accountHolder` appearing in `/cards/info` response | Removed from `cardRowToAccount()` helper |

---

### Phase 4 — Git Cleanup & History Rewrite

1. **Added SQLite files to `.gitignore`.**

2. **Removed tracked DB files from git.**

3. **Rewrote a commit message** using non-interactive `git rebase` with `GIT_SEQUENCE_EDITOR` and `GIT_EDITOR` environment variables pointing to shell scripts to avoid an interactive editor on Windows.

---

### Phase 5 — responseUID on All Success Responses

Every success `responseInfo` was updated to include a `responseUID` field that mirrors the incoming `requestInfo.requestUID`:

```js
responseInfo: {
  resultID: 'ProceedWithSuccess',
  errorCode: '00000',
  errorDescription: 'PROCESSED WITH SUCCESS',
  responseUID: requestInfo.requestUID,
  timestamp: new Date().toISOString()
}
```

---

### Phase 6 — API Contract Overhaul

This was the largest set of changes, covering four endpoints, the API contract documentation, and the test suite.

#### 6.1 — `POST /cards/create` — New Request Format

**Before:** Accepted a flat body: `{ customerId, cardType, cardProduct, currency }`.

**After:** Accepts the banking-industry-standard structure with `customerDetails.Demographicinf` (13 required fields) and `customerDetails.primaryAddress`.

#### 6.2 — `POST /cards/info` — Removed Fields

`clientcode` and `account.accountHolder` removed from the response per API contract.

#### 6.3 — `POST /cards/transactions` — Removed Fields + Date Validation

`cardId`, `merchant.mcc`, `balanceAfter` removed from each transaction object. Date validation added (format, future-date, and start-after-end checks).

#### 6.4 — `POST /cards/action` — blockType Removed, Reason Validation, Case-Insensitive Action

`blockType` removed; BLOCK reason validated as `FRAUD`/`LOST`/`STOLEN`; action normalized to uppercase.

#### 6.5 — `docs/API_CONTRACT.md` Updated

Contract document fully rewritten to reflect all changes.

---

### Phase 7 — React Frontend (Initial)

A React + Vite front-end was bootstrapped with a minimal structure: a `LoginPage` and a basic `CardDetailsPage` that used a **hardcoded `CARD_BY_CUSTOMER` map** to look up a card number from the logged-in customer's ID. The app used simple boolean state for routing with no router library.

This phase established the service layer pattern in `api.js`, the CSS Modules convention, and the overall visual style (blue gradient header, card shadow, action button layout).

---

### Phase 8 — Full Frontend Build + Backend Extensions

This phase replaced the prototype frontend with a full multi-page application and extended the backend with new endpoints and expanded seed data.

#### 8.1 — Backend: New Endpoints

**`GET /customers/:customerId/cards`** added to `customers.controller.js`:
- Looks up customer by `customerId` path param; returns 404 if not found
- Returns all the customer's cards with only the fields needed by the frontend: `cardId`, `cardNumber`, `maskedPan`, `cardHolderName`, `status`, `cardProduct`, `expiryDate`
- Used by every frontend page that needs to populate a card list

**`POST /cards/create-for-customer`** added to `cards.controller.js`:
- Simplified card creation for the frontend: takes `customerId` + `cardType` directly
- Validates customer exists, validates `cardType` is `PHYSICAL`/`VIRTUAL`/`PREPAID`
- Creates a new `INACTIVE` `VISA_DEBIT` card and returns its full details
- Used by `CreateCardPage` in the frontend

**`POST /cards/create` — Path A** added alongside the existing Path B (Demographicinf):
- When `customerDetails.customerId` is present, skips Demographicinf validation and creates a card for that existing customer directly

#### 8.2 — Backend: Analytics in Transactions Response

A `computeAnalytics(transactions)` function was added to `cards.controller.js`. It runs on the filtered transaction set before pagination and is included in every `/cards/transactions` response as an `analytics` field.

Analytics computed:
- `spendingByCategory` — sum of DEBIT amounts per category
- `spendingByMerchant` — sum of DEBIT amounts per merchant name
- `monthlyExpenses` — sum of DEBIT amounts per `YYYY-MM` month key
- `transactionsPerCategory` — count of transactions per category
- `topCategory` / `topMerchant` — highest-spending category and merchant
- `currentVsPreviousMonth` — comparison of the two most recent months with `percentageChange` and `trend` (`UP`/`DOWN`/`NEUTRAL`)
- `insightMessage` — human-readable string, e.g. `"Spending increased by 15.22% compared to last month"`

#### 8.3 — Backend: Expanded Seed Data

The seed transaction set was expanded from 11 to **41 transactions** to give the analytics dashboard meaningful multi-month data:

| Card | Period | Transactions |
|------|--------|-------------|
| CARD001 (Amine Benali) | Jan–Apr 2024 + Jan–Apr 2025 | 25 |
| CARD002 (Amine Benali) | Feb–Apr 2024 | 3 |
| CARD003 (Salma Chraibi) | Jan–Apr 2024 + Jan–Mar 2025 | 8 |
| CARD005 (Youssef Mansouri) | Jan–Mar 2024 | 5 |

Categories covered: GROCERIES, SUBSCRIPTIONS, DINING, TRANSPORT, BILLS, SHOPPING, HEALTH, ENTERTAINMENT.

#### 8.4 — Frontend: React Router + App.jsx

`App.jsx` was migrated from boolean state routing to **React Router v6** (`<Routes>` + `<Route>`). Auth state is persisted in `localStorage` under the key `ebanking_user` so sessions survive page refresh.

Routes:

| Path | Component | Guard |
|------|-----------|-------|
| `/` | `LoginPage` | Redirects to `/cards` if logged in |
| `/register` | `RegisterPage` | Redirects to `/cards` if logged in |
| `/cards` | `CardDetailsPage` | Requires auth |
| `/transactions` | `TransactionsPage` | Requires auth |
| `/dashboard` | `DashboardPage` | Requires auth |
| `/create-card` | `CreateCardPage` | Requires auth |
| `*` | Redirect to `/` | — |

All protected routes redirect to `/` when not authenticated.

#### 8.5 — Frontend: API Service Layer Extensions

Six functions added to `src/services/api.js`:

| Function | Method | Endpoint |
|----------|--------|----------|
| `getCustomerCards(customerId)` | GET | `/customers/:customerId/cards` |
| `getCardTransactions(cardNumber, userID, options)` | POST | `/cards/transactions` |
| `createCardForCustomer(customerId, cardType, userID)` | POST | `/cards/create-for-customer` |
| `createCard(payload, userID)` | POST | `/cards/create` |
| `register(payload)` | POST | `/auth/register` |

All functions construct `requestInfo` automatically with `crypto.randomUUID()` and throw a plain `Error` on non-OK responses using the server's error description.

#### 8.6 — Frontend: RegisterPage

New `RegisterPage.jsx` with:
- First name, last name, email, password inputs
- Calls `register()` on submit, then redirects to `/` (login) on success
- Error banner for API failures (e.g. duplicate email)
- Linked from `LoginPage` via a "Don't have an account? Register" link

#### 8.7 — Frontend: CreateCardPage

New `CreateCardPage.jsx` with:
- Card holder section showing the logged-in user's name and initials avatar
- Card type radio selector: `PHYSICAL`, `VIRTUAL`, `PREPAID` with descriptions
- On submit: calls `createCardForCustomer(user.customerId, cardType, user.customerId)`
- On success: navigates to `/cards` with `location.state = { createdCard: data }` so the Cards page can auto-select the new card and show a success banner

#### 8.8 — Frontend: CardDetailsPage (Complete Rebuild)

`CardDetailsPage.jsx` was completely rewritten. The hardcoded `CARD_BY_CUSTOMER` map was removed. The page now:

**Data fetching:**
- Calls `getCustomerCards(user.customerId)` to get the card list
- Calls `getCardInfo(cardNumber)` for every card in parallel (`Promise.all`) to build an `allCardDetails` map
- `refreshAll(autoSelect, preferCardNumber)` — reusable async function called on mount, on card action completion, and optionally with a preferred card number (used to auto-select a newly created card)

**Stats row:** Three summary cards in a horizontal grid:
- Total Cards (count from card list)
- Active (filtered count)
- Total Balance (sum of `account.balance` across all cards)

**Cards grid:** 2-column grid of clickable card tiles. Each tile renders:
- A mini credit card visual with the correct gradient per card product (MASTERCARD = purple/indigo, CREDIT = dark blue, default = green), chip SVG, bank name, PAN, card holder name, expiry date, and VISA/Mastercard logo
- A per-card eye button inside the PAN row to reveal/mask the full card number
- A footer row with the card product label and status badge

**Per-card eye toggle:**
- State: `revealedCards` — an object `{ [cardNumber]: boolean }` tracking reveal state independently per card
- `toggleReveal(cardNumber, e)` — calls `e.stopPropagation()` to prevent the tile click from firing, then flips only that card's entry
- When revealed: displays `formatPan(fullCardNumber)` in `XXXX-XXXX-XXXX-XXXX` format using the `cardNumber` field from `allCardDetails`
- Other cards stay masked; state persists across card selection changes

**Selected card panel:** Appears below the grid when a card is selected:
- Panel header: status badge, PAN (masked or revealed via the same `revealedCards` state), card holder name, eye toggle button
- Action buttons: Activate, Deactivate, Block/Unblock, History — 4-column grid; disabled states based on current status
- Block reason picker: inline row of FRAUD / LOST / STOLEN buttons, appears when Block is clicked
- Card details grid: Card Type, Balance, IBAN, Card Product, Contactless, Block Reason (if blocked)
- Success/error banners auto-clear after 4 seconds

**New card auto-select:**
- `location.state?.createdCard?.cardNumber` is read on mount
- Passed to `refreshAll(true, preferCardNumber)` which selects the new card instead of `list[0]` after the fetch completes

**Card tile HTML structure:** Changed outer element from `<button>` to `<div role="button" tabIndex={0}>` to allow a real `<button>` (the eye icon) nested inside without violating HTML spec (interactive elements cannot be nested).

#### 8.9 — Frontend: CardDetailsPage CSS (Complete Rewrite)

`CardDetailsPage.module.css` was fully rewritten to implement a professional banking UI:

**Stats row:**
- `grid-template-columns: repeat(3, 1fr)` — three equal columns
- White background cards with `border-radius: 14px` and box shadow
- `.statLabel` — small uppercase grey text; `.statValue` — 28px bold number

**Cards grid:**
- `grid-template-columns: repeat(2, 1fr)` on desktop; single column below 720px
- `.cardTile` — white wrapper with `border: 2px solid transparent`; selected state gets blue border; hover lifts with shadow
- `.miniCard` — `aspect-ratio: 1.586 / 1` (standard credit card ratio 85.60mm × 53.98mm); `flex-direction: column; justify-content: space-between`; decorative translucent circle overlay via `::before`
- `.miniCardPanRow` — flex row wrapping PAN text and eye button
- `.miniCardEyeBtn` — transparent button on the card surface; white icon at 60% opacity, full white on hover
- Font sizes inside the card use `clamp()` to scale with container width

**Selected card section:**
- White card with `border-radius: 16px`, box shadow, `26px 28px` padding
- Panel header separated by a bottom border; eye button styled like the one in the grid
- Action buttons: `grid-template-columns: repeat(4, 1fr)`; History gets a purple variant (`.actionBtn_history`)
- Details grid: `grid-template-columns: repeat(3, 1fr)`; collapses to 2 then 1 on smaller screens

#### 8.10 — Frontend: TransactionsPage

New `TransactionsPage.jsx`:

**Filters panel:**
- Card selector — populated via `getCustomerCards`, defaults to the first card
- Date range — `From` and `To` date inputs; `From` defaults to `2024-01-01`, `To` defaults to today
- Reset button — appears only when dates differ from defaults

**Data fetching:**
- Auto-fetches using a `useEffect` that watches `[selectedCard, startDate, endDate]` — no submit button needed
- Pagination handled by a separate `goToPage(p)` function that reuses the current filter state
- Cancellation via a `cancelled` flag to prevent stale responses from overwriting current state

**Results table columns:** Date, Description, Merchant, Category (badge), Type (DEBIT/CREDIT badge), Amount (prefixed with − or +), Status

**Pagination bar:** Prev / Page X of Y · N transactions / Next

#### 8.11 — Frontend: DashboardPage

New `DashboardPage.jsx` using **Recharts**:

**Card selector:** Dropdown at the top right, populated via `getCustomerCards`. Switching cards re-fetches analytics.

**4 summary metric cards:**
| Card | Value | Sub-label |
|------|-------|-----------|
| Total Spent | Sum of all spending | Number of transactions |
| Top Category | Category name | Total amount |
| Top Merchant | Merchant name | Total amount |
| Monthly Trend | ±X% change | vs previous month |

The Monthly Trend card changes background color: green for DOWN (spending fell), red for UP (spending rose).

**Insight banner:** Shows the `insightMessage` from analytics (e.g. "Spending increased by 15.22% compared to last month"). Hidden when there is not enough data.

**Charts:**
- **Monthly Expenses bar chart** — `BarChart` from Recharts with blue bars, rounded tops, formatted Y-axis (`DH`), custom tooltip
- **Spending by Category pie chart** — Donut `PieChart` with custom category colors, percentage labels rendered inside slices (hidden below 6%), color legend with amounts on the right

**Breakdown tables:**
- Spending by Merchant — merchant name + total amount, sorted descending
- Transactions per Category — category name + count + total amount, sorted descending

**Data flow:** The page calls `getCardTransactions` with `startDate: '2024-01-01'` and `endDate: today` (full date range) to get the `analytics` object. The `transactions` array is discarded — only `analytics` is used by the charts.

---

### Phase 9 — HPS Branding + Moroccan Data Finalization

This phase completed the Moroccan localization and applied HPS company branding across the entire frontend.

#### 9.1 — HPS Branding (All Pages)

The generic bank logo (building SVG) was replaced with an HPS logo on every page. The new logo is an inline SVG — a blue square (`#1a56db`) with `"HPS"` text in white:

```jsx
<svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="8" fill="#1a56db"/>
  <text x="18" y="24" fill="#fff" fontSize="13" fontWeight="800"
        fontFamily="Arial,sans-serif" textAnchor="middle">HPS</text>
</svg>
```

The 36×36 variant is used on LoginPage and RegisterPage; the 28×28 (26×26 for Dashboard) variant is used in the navigation header of all other pages.

**App name** changed from `"e-Banking"` to `"HPS e-Banking"` in every header `<span>` and in `index.html`'s `<title>` tag.

**LoginPage** updated:
- Title: `"HPS e-Banking"`
- Subtitle: `"Secure Banking Platform"`

**CardDetailsPage** mini-card: the bank name label on each card tile changed from `"e-Banking"` to `"HPS"`.

**Files changed:** `index.html`, `LoginPage.jsx`, `RegisterPage.jsx`, `CardDetailsPage.jsx`, `TransactionsPage.jsx`, `DashboardPage.jsx`, `CreateCardPage.jsx`.

#### 9.2 — Currency Symbol: € → DH

All currency displays in the frontend were changed from the Euro symbol (`€`) to `DH` (Moroccan Dirham shorthand):

| Location | Before | After |
|----------|--------|-------|
| CardDetailsPage — Total Balance stat | `€50,000.00` | `50,000.00 DH` (currency from API: `MAD`) |
| CardDetailsPage — Balance detail field | `€50,000.00 MAD` | `50,000.00 MAD` |
| DashboardPage — Top Merchant sub-label | `€277.10` | `DH 277.10` |
| DashboardPage — Chart tooltip | `€277.10` | `DH 277.10` |
| DashboardPage — Monthly table amounts | `€277.10` | `DH 277.10` |
| DashboardPage — Pie chart legend amounts | `€277.10` | `DH 277.10` |

#### 9.3 — Seed Data: Email Domain + IBAN Format

The final seed data refinements applied to `data/database.js`:

**Email domain:** All three customer emails and usernames changed from `@example.com` to `@example.ma`:
- `amine.benali@example.com` → `amine.benali@example.ma`
- `salma.chraibi@example.com` → `salma.chraibi@example.ma`
- `youssef.mansouri@example.com` → `youssef.mansouri@example.ma`

**IBAN format:** All five card IBANs updated to use the `MA64011519...` prefix pattern:

| Card | Old IBAN | New IBAN |
|------|----------|----------|
| CARD001, CARD002 | `MA64001010000000001234567890` | `MA64011519000001234567890` |
| CARD003, CARD004 | `MA64001020000000002345678901` | `MA64011519000002345678901` |
| CARD005 | `MA64001030000000003456789012` | `MA64011519000003456789012` |

#### 9.4 — Database Reset Procedure

After each seed data change, the database is rebuilt from scratch:

1. Stop the Node server (`taskkill /F /IM node.exe` or `npx kill-port 3000`)
2. Delete `ebanking.db`, `ebanking.db-shm`, `ebanking.db-wal`
3. Run `node server.js` — the `COUNT(*) = 0` guard in `database.js` triggers a fresh seed
4. Verify with `GET /health` → `{"status":"OK","message":"e-Banking API is running"}`

---

## 7. Error Response Formats

Two distinct error formats are used:

### Standard Error (most endpoints)
```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "ERROR_CODE",
    "errorDescription": "Human-readable message",
    "timestamp": "2024-04-24T10:00:01Z"
  }
}
```

### Validation Error (specific cases)
```json
{ "status": "ERROR", "message": "Human-readable message" }
```

Used for: missing `Demographicinf` field, empty address lines, invalid BLOCK reason, date validation failures, invalid `cardType`.

### Common Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `INVALID_REQUEST` | 400 | Malformed request or missing fields |
| `INVALID_CREDENTIALS` | 401 | Wrong email/password |
| `CARD_NOT_FOUND` | 404 | Card does not exist |
| `CUSTOMER_NOT_FOUND` | 404 | Customer does not exist |
| `INVALID_ACTION` | 400 | Action not valid for card's current state |
| `DUPLICATE_EMAIL` | 409 | Email already registered |

---

## 8. Test Suite

The test suite is a PowerShell script (`test.ps1`) using `Invoke-WebRequest`. It covers 23 tests.

| # | Test | Method | Endpoint | Expected |
|---|------|--------|----------|----------|
| 1 | Health Check | GET | `/health` | 200 OK |
| 2 | Login | POST | `/auth/login` | 200 + token + responseUID |
| 3 | Card Info | POST | `/cards/info` | 200, no `clientcode`/`accountHolder` |
| 4 | Transactions (paginated + date filter) | POST | `/cards/transactions` | 200, no `cardId`/`mcc`/`balanceAfter` |
| 5 | Block Card | POST | `/cards/action` | 200 with `reason: "LOST"`, no `blockType` |
| 6 | Unblock Card | POST | `/cards/action` | 200 |
| 7 | Register New User | POST | `/auth/register` | 201 |
| 8 | Create Card (full Demographicinf body) | POST | `/cards/create` | 201 |
| 9 | Create Card — missing `email` field | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Missing required field: email"}` |
| 10 | Create Card — all address lines empty | POST | `/cards/create` | **400** `{"status":"ERROR","message":"At least one address line is required"}` |
| 11 | Block Card — invalid reason + lowercase action | POST | `/cards/action` | **400** `{"status":"ERROR","message":"Invalid reason. Must be FRAUD, LOST or STOLEN"}` |
| 12 | Transactions — no results in date range | POST | `/cards/transactions` | **404** `{"status":"ERROR","message":"No transactions found for the given date range"}` |
| 13 | Get cards for CUST001 | GET | `/customers/CUST001/cards` | 200, array of cards |
| 14 | Get cards — customer not found | GET | `/customers/CUST999/cards` | **404** `{"status":"ERROR","message":"Customer not found"}` |
| 15 | Create Card — invalid `birthDate` format | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Invalid birthDate format. Use YYYY-MM-DD"}` |
| 16 | Create Card — invalid `titleCode` (`DR`) | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Invalid titleCode. Must be MR or MS"}` |
| 17 | Create Card — invalid email | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Invalid email format"}` |
| 18 | Create Card — invalid phone (too short) | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Invalid phone number. Must contain at least 6 digits"}` |
| 19 | Create Card — empty `birthCity` | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Missing required field: birthCity"}` |
| 20 | Create Card — empty `zipCode` | POST | `/cards/create` | **400** `{"status":"ERROR","message":"Missing required field: zipCode"}` |
| 21 | Transactions — future date | POST | `/cards/transactions` | **400** `{"status":"ERROR","message":"Date cannot be in the future"}` |
| 22 | Transactions — invalid date format | POST | `/cards/transactions` | **400** `{"status":"ERROR","message":"Invalid date format. Use YYYY-MM-DD"}` |
| 23 | Transactions — `startDate` after `endDate` | POST | `/cards/transactions` | **400** `{"status":"ERROR","message":"startDate must be before endDate"}` |

**All 23 tests pass.**

---

## 9. Git History

| Commit | Message |
|--------|---------|
| `ebed0db` | fix: convert cards/info and cards/transactions from GET to POST |
| `0136520` | initial commit |

Additional work performed in sessions (not yet committed as separate commits):
- SQLite migration (`better-sqlite3`, `data/database.js`, all controllers rewritten)
- Field corrections (`ProceedWithSuccess`, `00000`, removed `clientcode`/`accountHolder`)
- Git cleanup (`.gitignore` for db files, commit message rewrite)
- `responseUID` added to all success responses
- API contract overhaul (new `/cards/create` format, date validation, `blockType` removed)
- Full React frontend (all 6 pages, React Router, Recharts, CSS Modules)
- New backend endpoints (`GET /customers/:id/cards`, `POST /cards/create-for-customer`)
- Analytics engine in `/cards/transactions` response
- Expanded seed data (41 transactions, 2024–2025, Moroccan merchants, MAD currency)
- HPS branding applied across all frontend pages
- Email domains updated to `@example.ma`, IBANs updated to `MA64011519...` format

---

## 10. Key Technical Decisions

### Why `better-sqlite3` over `sqlite3`?
`better-sqlite3` is synchronous, which means no callbacks or promises are needed. This matches Express's request-handler pattern cleanly and makes error handling straightforward — if a query throws, it propagates as a normal exception.

### Why WAL journal mode?
WAL (Write-Ahead Logging) allows concurrent reads while a write is in progress, which is better for an API that may serve multiple requests simultaneously.

### Why two error response formats?
The API contract defines two distinct error shapes depending on context:
- **Standard `responseInfo`**: used for structural/authentication errors where the request reached the business logic layer.
- **Flat `{ status, message }`**: used for field-level validation failures and specific business rule violations. This pattern follows common banking middleware conventions where field validation errors are kept lightweight.

### Why case-insensitive `clientCode` lookup in SQL?
Using `UPPER(clientCode) = UPPER(?)` at the database level ensures consistent behavior regardless of how the application layer normalizes strings.

### Why `responseUID` mirrors `requestUID`?
Standard banking API pattern for request tracing and idempotency — the client can correlate any response back to the originating request.

### Why `revealedCards` as an object map instead of a single boolean?
Each card in the grid needs independent reveal state. A single `showCardNumber` boolean would reveal all cards simultaneously. The object map `{ [cardNumber]: bool }` ensures toggling one card has no effect on others, and the state persists when the user switches between cards.

### Why `aspect-ratio: 1.586 / 1` for the mini card?
Standard credit card dimensions are 85.60mm × 53.98mm, giving a ratio of exactly 1.586. Using the CSS `aspect-ratio` property ensures the card always looks like a real payment card regardless of screen size, without needing fixed pixel dimensions.

### Why `<div role="button">` instead of `<button>` for the card tile?
The HTML spec does not allow interactive elements (like `<button>`) to be nested inside other interactive elements. Each card tile needed a nested eye-toggle `<button>`. Changing the outer wrapper to a `<div role="button" tabIndex={0}>` with a keyboard handler preserves full accessibility while allowing the proper DOM structure.

### Why `Promise.all` for card detail fetching?
Fetching all card details sequentially would add latency proportional to the number of cards. `Promise.all` fires all `POST /cards/info` requests in parallel, so the page loads in the time of a single request regardless of how many cards the customer has.
