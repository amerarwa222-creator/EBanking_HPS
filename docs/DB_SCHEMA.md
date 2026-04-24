# Database Schema Documentation

This document defines the structure of all data models used in the e-Banking application.
All data is currently stored in JSON format in `data/mockData.js` for simulation purposes.

---

## Tables / Collections

### 1. Customers

Stores customer/user information.

```json
{
  "customerId": "CUST001",
  "username": "john.doe@example.com",
  "password": "hashed_password", // In production: bcrypt or similar
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "dateOfBirth": "1990-05-15",
  "phone": "+33612345678",
  "nationality": "FR",
  "status": "ACTIVE", // ACTIVE, INACTIVE, SUSPENDED
  "createdDate": "2024-01-15T10:00:00Z",
  "lastLoginDate": "2024-04-23T14:30:00Z",
  "primaryAddress": {
    "street": "123 Rue de Paris",
    "city": "Paris",
    "postalCode": "75001",
    "country": "FR"
  },
  "secondaryAddress": {
    "street": "456 Rue de Lyon",
    "city": "Lyon",
    "postalCode": "69001",
    "country": "FR"
  }
}
```

**Fields:**
- `customerId` (String, PK): Unique customer identifier
- `username` (String, Unique): Login username/email
- `password` (String): Hashed password
- `firstName`, `lastName` (String): Customer name
- `email` (String, Unique): Contact email
- `dateOfBirth` (Date): Customer's date of birth
- `phone` (String): Contact phone number
- `nationality` (String): ISO 2-letter country code
- `status` (Enum): Account status
- `createdDate` (DateTime): Account creation timestamp
- `lastLoginDate` (DateTime): Last login timestamp
- `primaryAddress`, `secondaryAddress` (Object): Address objects with street, city, postalCode, country

---

### 2. Cards

Stores card information linked to customers.

```json
{
  "cardId": "CARD001",
  "customerId": "CUST001",
  "cardNumber": "4532123456789012",
  "maskedPan": "4532-****-****-9012",
  "cardHolderName": "JOHN DOE",
  "cardProduct": "VISA_DEBIT",
  "status": "ACTIVE", // ACTIVE, INACTIVE, EXPIRED, BLOCKED
  "isBlocked": false,
  "blockType": null, // TEMPORARY, PERMANENT
  "blockReason": null,
  "isContactless": true,
  "expiryDate": "2026-12-31",
  "activationDate": "2024-01-20T10:00:00Z",
  "cvv": "123", // In reality: encrypted, not stored as plain text
  "account": {
    "accountNumber": "FR7630001234567890123456789",
    "accountHolder": "John Doe",
    "bankCode": "30001",
    "balance": 5000.00,
    "currency": "EUR"
  }
}
```

**Fields:**
- `cardId` (String, PK): Unique card identifier
- `customerId` (String, FK): Reference to customer
- `cardNumber` (String, Unique): Full 16-digit card number
- `maskedPan` (String): Masked card number for display (e.g., 4532-****-****-9012)
- `cardHolderName` (String): Name on card
- `cardProduct` (String): Card type (VISA_DEBIT, MASTERCARD_CREDIT, etc.)
- `status` (Enum): ACTIVE, INACTIVE, EXPIRED, BLOCKED
- `isBlocked` (Boolean): Whether card is blocked
- `blockType` (Enum): TEMPORARY or PERMANENT
- `blockReason` (String): Reason for blocking (e.g., fraud, customer request)
- `isContactless` (Boolean): Supports contactless payment
- `expiryDate` (Date): Card expiry date (MM/YY format: "12/26")
- `activationDate` (DateTime): When card was activated
- `cvv` (String): Card verification value (note: never stored in real systems)
- `account` (Object): Linked bank account info

---

### 3. Transactions

Stores transaction history for each card.

```json
{
  "transactionId": "TXN001",
  "cardId": "CARD001",
  "customerId": "CUST001",
  "amount": 125.50,
  "currency": "EUR",
  "type": "DEBIT", // DEBIT, CREDIT
  "status": "COMPLETED", // COMPLETED, PENDING, FAILED, REVERSED
  "description": "Online purchase - Amazon",
  "merchant": {
    "name": "Amazon",
    "country": "DE",
    "mcc": "5411" // Merchant Category Code
  },
  "transactionDate": "2024-04-22T18:45:00Z",
  "postingDate": "2024-04-23T00:00:00Z",
  "category": "SHOPPING", // SHOPPING, DINING, TRANSPORT, UTILITIES, OTHER
  "reference": "AMZ-20240422-12345",
  "fee": 0.00,
  "balanceAfter": 4874.50
}
```

**Fields:**
- `transactionId` (String, PK): Unique transaction identifier
- `cardId` (String, FK): Reference to card
- `customerId` (String, FK): Reference to customer
- `amount` (Decimal): Transaction amount
- `currency` (String): ISO 4217 currency code (EUR, USD, etc.)
- `type` (Enum): DEBIT or CREDIT
- `status` (Enum): COMPLETED, PENDING, FAILED, REVERSED
- `description` (String): Transaction description
- `merchant` (Object): Merchant details (name, country, MCC code)
- `transactionDate` (DateTime): When transaction occurred
- `postingDate` (DateTime): When transaction was posted to account
- `category` (String): Transaction category for filtering
- `reference` (String): Merchant reference/receipt number
- `fee` (Decimal): Transaction fee (if any)
- `balanceAfter` (Decimal): Card balance after transaction

---

## Relationships

```
Customer (1) ----< (Many) Card
Customer (1) ----< (Many) Transaction
Card (1) ----< (Many) Transaction
```

- One customer can have **multiple cards**
- One card can have **multiple transactions**
- One customer can have **multiple transactions** (via their cards)

---

## Data Types Reference

| Type | Format | Example |
|------|--------|---------|
| String | Text | "John Doe" |
| Boolean | true/false | true |
| Decimal | Floating point with 2 decimals | 125.50 |
| Date | ISO 8601 (YYYY-MM-DD) | "2026-12-31" |
| DateTime | ISO 8601 with timezone | "2024-04-22T18:45:00Z" |
| Enum | Predefined values | "ACTIVE", "BLOCKED" |

---

## Indexes (for future SQL/SQLite implementation)

For optimal query performance:
- `customers.username` (UNIQUE)
- `customers.email` (UNIQUE)
- `cards.customerId` (for card lookup by customer)
- `cards.cardNumber` (UNIQUE)
- `transactions.cardId` (for transaction lookup by card)
- `transactions.transactionDate` (for date-range queries)

---

## Notes

- **No real data**: All values in mock data are fictional
- **Data persistence**: Currently stored in JSON; can migrate to SQLite in Week 3
- **Security**: Passwords should be hashed; CVV/PINs never stored in real systems
- **Timestamps**: All dates/times use ISO 8601 format with UTC timezone
