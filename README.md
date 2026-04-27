# e-Banking Application

A simplified e-Banking web application for managing bank cards, checking transactions, and performing card actions. This is an internship project built with a React frontend and Node.js/Express API simulator.

## Overview

This application provides:
- User authentication (login/register)
- Card management (view, activate, block, unblock, deactivate)
- Transaction history with date filtering
- Paginated transaction viewing
- REST API simulator (no real bank connection)

## Tech Stack

- **Frontend**: React 18+ with Vite
- **Backend**: Node.js with Express
- **Database**: JSON file-based mock data (simulated, no real database)
- **Version Control**: Git
- **API Testing**: Postman

## Project Structure

```
ebanking-project/
├── controllers/           # Request handlers for each route
├── routes/               # API route definitions
├── data/                 # Mock data and seed files
├── server.js             # Express server entry point
├── package.json          # Project dependencies
└── README.md             # This file

frontend/                # React app (scaffolded separately)
├── src/
│   ├── pages/           # Login, CardList, CardDetail, Transactions
│   ├── components/      # Reusable UI components
│   ├── services/        # API call functions
│   └── App.jsx
└── package.json
```

## Prerequisites

- Node.js v16+ and npm
- Git

## Installation & Setup

### 1. Backend Setup

```bash
# Navigate to the project directory
cd ebanking-project

# Install dependencies
npm install

# Start the backend server
npm start
# Server runs on http://localhost:3000
```

### 2. Frontend Setup (Week 2)

```bash
# Create React app with Vite
npm create vite@latest frontend -- --template react
cd frontend
npm install

# Start development server
npm run dev
# Frontend runs on http://localhost:5173
```

## API Endpoints

All endpoints require a `requestInfo` header in the request body:

```json
{
  "requestUID": "unique-id",
  "requestDate": "2024-04-24T10:00:00Z",
  "userID": "user123",
  "institution": "Bank A"
}
```

### Authentication

- **POST /auth/register** - Register a new user
- **POST /auth/login** - Login with email and password

### Cards

- **POST /cards/create** - Create a new debit card for a customer
- **POST /cards/info** - Get card information
- **POST /cards/transactions** - Get transaction history (paginated)
- **POST /cards/action** - Block, activate, deactivate, or unblock a card

### Customers

- **POST /customers/create** - Create a new customer

## Development Workflow

1. **Test API endpoints** using Postman before building UI
2. **Keep commits small** with descriptive messages
3. **Use English** for all code, comments, and variables
4. **No real banking connections** — all data is simulated

## Current Status

**Week 1 - Analysis & Setup** (in progress)
- [x] Scaffold project folder structure
- [x] Initialize Git repository
- [ ] Define database schema
- [ ] Draft API contract
- [ ] Create mock data with realistic test scenarios

**Week 2 - Environment & API Definitions** (upcoming)
- [ ] Complete Express backend setup
- [ ] Implement all 4 API routes
- [ ] Seed realistic mock data
- [ ] Test endpoints in Postman
- [ ] Scaffold React frontend with Vite
- [ ] Create API service layer

## Running Tests

API endpoints can be tested using the included Postman collection (to be created in Week 2).

## License

ISC

## Notes

- This is a simulation only; no real banking data is used
- All transaction amounts and card numbers are fictional
- The API does not connect to any real financial institution
