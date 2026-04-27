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
  "customerDetails": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "password": "SecurePassword123!",
    "dateOfBirth": "1990-05-15",
    "phone": "+33612345678",
    "nationality": "FR",
    "demographicInfo": {
      "clientCode": "CLI001",
      "bankCode": "30001",
      "familyStatus": "Single",
      "gender": "M",
      "birthDate": "1990-05-15",
      "birthCountry": "FR",
      "birthCity": "Paris",
      "languageCode": "FR",
      "titleCode": "MR",
      "familyName": "Doe",
      "firstName": "John",
      "phone1": "+33612345678",
      "email": "john.doe@example.com"
    }
  },
  "primaryAddress": {
    "street": "123 Rue de Paris",
    "city": "Paris",
    "postalCode": "75001",
    "country": "FR"
  },
  "secondaryAddress": [
    {
      "street": "456 Rue de Lyon",
      "city": "Lyon",
      "postalCode": "69001",
      "country": "FR"
    }
  ]
}
```

**Response (Success - 201):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST001",
  "username": "john.doe@example.com",
  "message": "User registered successfully"
}
```

**Response (Error - 400):**

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "INVALID_REQUEST",
    "errorDescription": "Email already exists",
    "timestamp": "2024-04-24T10:00:01Z"
  }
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
  "password": "SecurePassword123!"
}
```

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST001",
  "token": "bearer-token-CUST001-1619270401000",
  "username": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (Error - 401):**

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "INVALID_CREDENTIALS",
    "errorDescription": "Invalid email or password",
    "timestamp": "2024-04-24T10:00:01Z"
  }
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
    "userID": "ADMIN001",
    "institution": "Bank A"
  },
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane.smith@example.com",
  "dateOfBirth": "1992-08-20",
  "phone": "+33687654321",
  "nationality": "FR",
  "demographicInfo": {
    "occupation": "Software Engineer",
    "maritalStatus": "Single",
    "numberOfDependents": 0
  },
  "primaryAddress": {
    "street": "789 Boulevard Saint-Germain",
    "city": "Paris",
    "postalCode": "75005",
    "country": "FR"
  },
  "secondaryAddress": {
    "street": "999 Rue de Rivoli",
    "city": "Paris",
    "postalCode": "75001",
    "country": "FR"
  },
  "cardProduct": "VISA_DEBIT"
}
```

**Response (Success - 201):**

```json
{
  "responseInfo": {
    "resultID": "SUCCESS",
    "errorCode": null,
    "errorDescription": null,
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "customerId": "CUST002",
  "cardNumber": "4532987654321098",
  "maskedPan": "4532-****-****-1098",
  "message": "Customer created successfully with card"
}
```

---

## Card Endpoints

### POST /cards/create

Create a new debit card for an existing customer.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440006",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "CUST001",
    "institution": "Bank A"
  },
  "customerId": "CUST001",
  "cardType": "DEBIT",
  "cardProduct": "VISA_DEBIT",
  "currency": "EUR"
}
```

**Response (Success - 201):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardNumber": "4532668540562599",
  "maskedPan": "4532-****-****-2599",
  "cardHolderName": "JOHN DOE",
  "status": "INACTIVE",
  "cardProduct": "VISA_DEBIT",
  "expiryDate": "04/29",
  "currency": "EUR",
  "customerId": "CUST001",
  "cardId": "CARD105",
  "message": "Card created successfully"
}
```

**Response (Error - 404):**

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "CUSTOMER_NOT_FOUND",
    "errorDescription": "Customer not found",
    "timestamp": "2024-04-24T10:00:01Z"
  }
}
```

**Response (Error - 400):**

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "INVALID_REQUEST",
    "errorDescription": "customerId, cardType, and cardProduct are required",
    "timestamp": "2024-04-24T10:00:01Z"
  }
}
```

---

### POST /cards/info

Get detailed information about a specific card.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440003",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "CUST001",
    "institution": "Bank A"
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
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardId": "CARD001",
  "customerId": "CUST001",
  "clientcode": "CLI001",
  "cardNumber": "4532123456789012",
  "maskedPan": "4532-****-****-9012",
  "cardHolderName": "JOHN DOE",
  "status": "ACTIVE",
  "isBlocked": false,
  "blockType": null,
  "blockReason": null,
  "isContactless": true,
  "cardProduct": "VISA_DEBIT",
  "expiryDate": "12/26",
  "activationDate": "2024-01-20T10:00:00Z",
  "account": {
    "accountNumber": "FR7630001234567890123456789",
    "iban": "FR7630001234567890123456789",
    "accountHolder": "John Doe",
    "bankCode": "30001",
    "balance": 5000.00,
    "currency": "EUR"
  }
}
```

**Response (Error - 404):**

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "CARD_NOT_FOUND",
    "errorDescription": "Card not found",
    "timestamp": "2024-04-24T10:00:01Z"
  }
}
```

---

### POST /cards/transactions

Get transaction history for a card with pagination and date filtering.

**Request Body:**

```json
{
  "requestInfo": {
    "requestUID": "550e8400-e29b-41d4-a716-446655440004",
    "requestDate": "2024-04-24T10:00:00Z",
    "userID": "CUST001",
    "institution": "Bank A"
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
    "resultID": "SUCCESS",
    "errorCode": null,
    "errorDescription": null,
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardNumber": "4532123456789012",
  "page": 1,
  "pageSize": 10,
  "totalTransactions": 25,
  "totalPages": 3,
  "status": "COMPLETED",
  "transactions": [
    {
      "transactionId": "TXN001",
      "amount": 125.50,
      "currency": "EUR",
      "type": "DEBIT",
      "status": "COMPLETED",
      "description": "Online purchase - Amazon",
      "merchant": {
        "name": "Amazon",
        "country": "DE",
        "mcc": "5411"
      },
      "transactionDate": "2024-04-22T18:45:00Z",
      "postingDate": "2024-04-23T00:00:00Z",
      "category": "SHOPPING",
      "reference": "AMZ-20240422-12345",
      "fee": 0.00,
      "balanceAfter": 4874.50
    },
    {
      "transactionId": "TXN002",
      "amount": 45.00,
      "currency": "EUR",
      "type": "DEBIT",
      "status": "COMPLETED",
      "description": "Restaurant - La Belle Vie",
      "merchant": {
        "name": "La Belle Vie",
        "country": "FR",
        "mcc": "5814"
      },
      "transactionDate": "2024-04-20T19:30:00Z",
      "postingDate": "2024-04-21T00:00:00Z",
      "category": "DINING",
      "reference": "RES-20240420-54321",
      "fee": 0.00,
      "balanceAfter": 4919.50
    }
  ]
}
```

**Query Parameters (Alternative to body):**
- `cardNumber` (string): Card number to fetch transactions for
- `startDate` (string, YYYY-MM-DD): Start date for filtering
- `endDate` (string, YYYY-MM-DD): End date for filtering
- `page` (integer): Page number (default: 1)
- `pageSize` (integer): Results per page (default: 10)

---

### POST /cards/action

Perform an action on a card (block, activate, deactivate, unblock).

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
  "blockType": "TEMPORARY",
  "reason": "Lost card",
  "description": "Customer reported card as lost on 2024-04-24"
}
```

**Valid Actions:**
- `ACTIVATE` - Activate an inactive card
- `DEACTIVATE` - Deactivate an active card
- `BLOCK` - Block the card (requires `blockType`)
- `UNBLOCK` - Unblock a blocked card

**blockType (required for BLOCK action):**
- `TEMPORARY` - Block until customer unblocks
- `PERMANENT` - Permanent block (usually due to fraud)

**Response (Success - 200):**

```json
{
  "responseInfo": {
    "resultID": "ProceedWithSuccess",
    "errorCode": "00000",
    "errorDescription": "PROCESSED WITH SUCCESS",
    "timestamp": "2024-04-24T10:00:01Z"
  },
  "cardNumber": "4532123456789012",
  "maskedPan": "4532-****-****-9012",
  "action": "BLOCK",
  "blockType": "TEMPORARY",
  "blockReason": "Lost card",
  "newStatus": "BLOCKED",
  "previousStatus": "ACTIVE",
  "timestamp": "2024-04-24T10:00:01Z",
  "message": "Card blocked successfully"
}
```

**Response (Error - 400):**

```json
{
  "responseInfo": {
    "resultID": "FAILED",
    "errorCode": "INVALID_ACTION",
    "errorDescription": "Cannot block a card that is already blocked",
    "timestamp": "2024-04-24T10:00:01Z"
  }
}
```

---

## Error Response Format

All error responses follow this format:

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

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_REQUEST` | 400 | Malformed request or missing required fields |
| `INVALID_CREDENTIALS` | 401 | Wrong email/password |
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `CARD_NOT_FOUND` | 404 | Card does not exist |
| `CUSTOMER_NOT_FOUND` | 404 | Customer does not exist |
| `INVALID_ACTION` | 400 | Cannot perform this action on the card's current state |
| `DUPLICATE_EMAIL` | 409 | Email already registered |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Response Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication failed |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error |

---

## Testing Notes

- Use Postman to test all endpoints
- All timestamps must be in ISO 8601 format with UTC timezone
- Card numbers in mock data: 4532123456789012, 4532987654321098, etc. (test Visa numbers)
- Test both success and error scenarios
- Verify pagination works correctly for transactions endpoint
