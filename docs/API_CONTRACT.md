# e-Banking API Contract

Complete specification of all REST API endpoints, request/response formats, and examples.

## Base URL

```
http://localhost:3000
```

---

## Request Header Format

All requests must include a `requestInfo` object in the request body:

```json
{
  "requestUID": "string (unique request ID, e.g., UUID)",
  "requestDate": "string (ISO 8601 timestamp, e.g., 2024-04-24T10:00:00Z)",
  "userID": "string (authenticated user ID, e.g., CUST001)",
  "institution": "string (optional, e.g., Bank A)"
}
```

Every success `responseInfo` includes a `responseUID` that mirrors the incoming `requestUID`.

---

## Authentication Endpoints

### POST /auth/register

Register a new user account.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440000",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "system"
  },
  "email": "john.doe@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (Success - 201):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "550e8400-e29b-41d4-a716-446655440000",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST001",
  "username": "john.doe@example.com",
  "message": "User registered successfully"
}
```

---

### POST /auth/login

Authenticate and retrieve user session.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440001",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "system"
  },
  "email": "john.doe@example.com",
  "password": "hashed_password_1"
}
```

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "550e8400-e29b-41d4-a716-446655440001",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST001",
  "token": "bearer-token-CUST001-1619270401000",
  "username": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe"
}
```

---

## Customer Endpoints

### POST /customers/create

Create a new customer and their first card.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440002",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "ADMIN001"
  },
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane.smith@example.com",
  "cardProduct": "VISA_DEBIT"
}
```

**Response (Success - 201):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "550e8400-e29b-41d4-a716-446655440002",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST002",
  "cardNumber": "4532987654321098",
  "maskedPan": "4532-****-****-1098",
  "message": "Customer created successfully with card"
}
```

---

### GET /customers/:customerId/cards

Get all cards belonging to a specific customer.

**URL Parameter:** `customerId` — e.g. `CUST001`

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": null,
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST001",
  "cards": [
    {
      "cardId": "CARD001",
      "cardNumber": "4532123456789012",
      "maskedPan": "4532-****-****-9012",
      "cardHolderName": "JOHN DOE",
      "status": "ACTIVE",
      "cardProduct": "VISA_DEBIT",
      "expiryDate": "12/26"
    }
  ]
}
```

**Error Response — Customer not found (404):**

```json
{ "status": "ERROR", "message": "Customer not found" }
```

---

## Card Endpoints

### POST /cards/create

Creates a new customer and card from `customerDetails.Demographicinf`. A new `customerId` is generated automatically.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "8f41f747-9bf3-41c2-8b86-80d2a3997b69",
    "requestDate": "2020-04-05T16:19:20",
    "userID": "DIGITAL"
  },
  "customerDetails": {
    "cardType": "PHYSICAL",
    "Demographicinf": {
      "clientCode": "CLI001",
      "familyStatus": "M",
      "gender": "M",
      "birthDate": "1999-04-06",
      "birthCountry": "Morocco",
      "birthCity": "Casa",
      "languageCode": "ENG",
      "titleCode": "MR",
      "familyName": "TEST",
      "firstName": "TEST",
      "account": "0001151",
      "phone1": {
        "phoneType": "MOBILE",
        "phoneNumber": "111111"
      },
      "email": "rrrr@gmail.com"
    },
    "primaryAddress": {
      "addressLine1": "M PrimaryAddress LINE 11111",
      "addressLine2": "M PrimaryAddress LINE 2",
      "addressLine3": "M PrimaryAddress LINE 3",
      "addressLine4": "M PrimaryAddress LINE 4",
      "zipCode": "25000",
      "cityCode": "",
      "countryCode": "maroc"
    }
  }
}
```

**Validation Rules:**

| Field | Rule | Error |
|-------|------|-------|
| All 13 `Demographicinf` fields | Required, non-empty | `{"status":"ERROR","message":"Missing required field: <field>"}` |
| `birthDate` | Must match `YYYY-MM-DD` exactly | `{"status":"ERROR","message":"Invalid birthDate format. Use YYYY-MM-DD"}` |
| `titleCode` | Must be `MR` or `MS` (case-insensitive) | `{"status":"ERROR","message":"Invalid titleCode. Must be MR or MS"}` |
| `phone1.phoneNumber` | Digits only, minimum 6 digits | `{"status":"ERROR","message":"Invalid phone number. Must contain at least 6 digits"}` |
| `email` | Must contain `@` and a dot after `@` | `{"status":"ERROR","message":"Invalid email format"}` |
| `email` | Must not already be registered | `409` `{"status":"ERROR","message":"Email already registered"}` |
| `primaryAddress.zipCode` | Required, non-empty | `{"status":"ERROR","message":"Missing required field: zipCode"}` |
| `primaryAddress` | At least one of `addressLine1–4` non-empty | `{"status":"ERROR","message":"At least one address line is required"}` |
| `customerDetails.cardType` | Optional. If provided, must be `PHYSICAL`, `VIRTUAL`, or `PREPAID` (case-insensitive). Defaults to `PHYSICAL`. | `{"status":"ERROR","message":"Invalid cardType. Must be PHYSICAL, VIRTUAL or PREPAID"}` |

**Response (Success - 201):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "8f41f747-9bf3-41c2-8b86-80d2a3997b69",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardNumber": "4532668540562599",
  "maskedPan": "4532-****-****-2599",
  "cardHolderName": "TEST TEST",
  "cardType": "PHYSICAL",
  "status": "INACTIVE",
  "cardProduct": "VISA_DEBIT",
  "expiryDate": "05/29",
  "currency": "EUR",
  "customerId": "CUST104",
  "cardId": "CARD105",
  "message": "Card created successfully"
}
```

**Error Responses:**

| Condition | Response |
|-----------|----------|
| Missing Demographicinf field | `400` `{ "status": "ERROR", "message": "Missing required field: <fieldName>" }` |
| All address lines empty | `400` `{ "status": "ERROR", "message": "At least one address line is required" }` |
| Invalid cardType | `400` `{ "status": "ERROR", "message": "Invalid cardType. Must be PHYSICAL, VIRTUAL or PREPAID" }` |
| Duplicate email | `409` `{ "status": "ERROR", "message": "Email already registered" }` |

---

### POST /cards/info

Get detailed information about a specific card.

> **Note:** `clientcode` and `account.accountHolder` fields have been removed from this response.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440003",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "CUST001"
  },
  "cardNumber": "4532123456789012"
}
```

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "550e8400-e29b-41d4-a716-446655440003",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardId": "CARD001",
  "customerId": "CUST001",
  "cardNumber": "4532123456789012",
  "maskedPan": "4532-****-****-9012",
  "cardHolderName": "JOHN DOE",
  "status": "ACTIVE",
  "isBlocked": false,
  "blockType": null,
  "blockReason": null,
  "isContactless": true,
  "cardType": "PHYSICAL",
  "cardProduct": "VISA_DEBIT",
  "expiryDate": "12/26",
  "activationDate": "2024-01-20",
  "account": {
    "accountNumber": "FR7630001234567890123456789",
    "iban": "FR7630001234567890123456789",
    "bankCode": "30001",
    "balance": 5000.00,
    "currency": "EUR"
  }
}
```

---

### POST /cards/transactions

Get transaction history for a card with pagination and date filtering.

> **Note:** `cardId`, `merchant.mcc`, and `balanceAfter` fields have been removed from each transaction object.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440004",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "CUST001"
  },
  "cardNumber": "4532123456789012",
  "startDate": "2024-01-01",
  "endDate": "2024-04-24",
  "page": 1,
  "pageSize": 10
}
```

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "550e8400-e29b-41d4-a716-446655440004",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardNumber": "4532123456789012",
  "page": 1,
  "pageSize": 10,
  "totalTransactions": 6,
  "totalPages": 1,
  "status": "COMPLETED",
  "transactions": [
    {
      "transactionId": "TXN016",
      "customerId": "CUST001",
      "amount": 125.50,
      "currency": "EUR",
      "type": "DEBIT",
      "status": "COMPLETED",
      "description": "Online purchase - Amazon",
      "merchant": {
        "name": "Amazon",
        "country": "DE"
      },
      "transactionDate": "2024-04-05",
      "postingDate": "2024-04-06",
      "category": "GROCERIES",
      "reference": "CAR-20240405-00016",
      "fee": 0.00
    }
  ],
  "analytics": {
    "spendingByCategory": {
      "GROCERIES": 375.40,
      "SUBSCRIPTIONS": 63.96,
      "DINING": 145.00,
      "TRANSPORT": 46.10,
      "BILLS": 231.99,
      "SHOPPING": 157.89,
      "HEALTH": 28.90,
      "ENTERTAINMENT": 22.00
    },
    "spendingByMerchant": {
      "Carrefour": 263.10,
      "EDF France": 182.00,
      "Monoprix": 112.30,
      "Zara": 89.90,
      "Amazon": 67.99,
      "La Belle Vie": 67.50,
      "Netflix": 63.96,
      "Orange": 49.99,
      "Le Petit Bistrot": 45.00,
      "Sushi Shop": 32.50,
      "Pharmacie Lafayette": 28.90,
      "RATP Paris": 27.60,
      "UGC Cinema": 22.00,
      "Uber": 18.50
    },
    "monthlyExpenses": {
      "2024-01": 273.09,
      "2024-02": 257.68,
      "2024-03": 252.58,
      "2024-04": 287.89
    },
    "currentVsPreviousMonth": {
      "currentMonth": "2024-04",
      "currentTotal": 287.89,
      "previousMonth": "2024-03",
      "previousTotal": 252.58,
      "percentageChange": 13.98,
      "trend": "UP"
    },
    "topCategory": { "category": "GROCERIES", "total": 375.40 },
    "topMerchant":  { "merchant": "Carrefour",  "total": 263.10 },
    "transactionsPerCategory": {
      "GROCERIES": 4, "SUBSCRIPTIONS": 4, "DINING": 3,
      "TRANSPORT": 2, "BILLS": 3, "SHOPPING": 2,
      "HEALTH": 1, "ENTERTAINMENT": 1
    },
    "insightMessage": "Spending increased by 13.98% compared to last month"
  }
}
```

> **Note:** `analytics` is always present in the response. All spending figures use DEBIT transactions only. Analytics are computed from the full filtered set (pre-pagination), so they reflect all matching transactions regardless of page size.

**Date Validation Rules** (applied when both `startDate` and `endDate` are provided):

| Rule | Error |
|------|-------|
| Both dates must match `YYYY-MM-DD` | `{"status":"ERROR","message":"Invalid date format. Use YYYY-MM-DD"}` |
| Neither date can be in the future | `{"status":"ERROR","message":"Date cannot be in the future"}` |
| `startDate` must be ≤ `endDate` | `{"status":"ERROR","message":"startDate must be before endDate"}` |
| No transactions found in range | `404` `{"status":"ERROR","message":"No transactions found for the given date range"}` |

> **Note:** `transactionDate` and `postingDate` are returned as `YYYY-MM-DD`. `activationDate` in `/cards/info` is also returned as `YYYY-MM-DD`.

---

### POST /cards/action

Perform an action on a card.

> **Note:** `blockType` has been removed. BLOCK now requires `reason` to be one of `FRAUD`, `LOST`, or `STOLEN`. `action` is case-insensitive.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440005",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "CUST001",
    "institution": "Bank A"
  },
  "cardNumber": "4532123456789012",
  "action": "BLOCK",
  "reason": "LOST"
}
```

**Valid Actions (case-insensitive):**

| Action | Description |
|--------|-------------|
| `ACTIVATE` | Activate an inactive card |
| `DEACTIVATE` | Deactivate an active card |
| `BLOCK` | Block the card — requires `reason`: `FRAUD`, `LOST`, or `STOLEN` |
| `UNBLOCK` | Unblock a blocked card |

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "responseUID": "550e8400-e29b-41d4-a716-446655440005",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardNumber": "4532123456789012",
  "maskedPan": "4532-****-****-9012",
  "action": "BLOCK",
  "blockReason": "LOST",
  "newStatus": "BLOCKED",
  "previousStatus": "ACTIVE",
  "timestamp": "2024-04-24T10:00:01Z",
  "message": "Card blocked successfully"
}
```

**Error Response — Invalid BLOCK reason (400):**

```json
{ "status": "ERROR", "message": "Invalid reason. Must be FRAUD, LOST or STOLEN" }
```

---

## Error Response Formats

### Standard error (all endpoints):

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "ERROR_CODE",
    "errorDescription": "Human-readable error message",
    "timestamp": "2024-04-24T10:00:01Z"
  }
}
```

### Validation error (specific cases):

```json
{ "status": "ERROR", "message": "Human-readable error message" }
```

Used for: missing Demographicinf field, empty address lines, invalid BLOCK reason, no transactions in date range.

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_REQUEST` | 400 | Malformed request or missing required fields |
| `INVALID_CREDENTIALS` | 401 | Wrong email/password |
| `CARD_NOT_FOUND` | 404 | Card does not exist |
| `CUSTOMER_NOT_FOUND` | 404 | Customer does not exist |
| `INVALID_ACTION` | 400 | Cannot perform this action on the card's current state |
| `DUPLICATE_EMAIL` | 409 | Email already registered |

---

## Response Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK — Request succeeded |
| 201 | Created — Resource created successfully |
| 400 | Bad Request — Invalid input |
| 401 | Unauthorized — Authentication failed |
| 404 | Not Found — Resource not found |
| 409 | Conflict — Resource already exists |
| 500 | Internal Server Error |
