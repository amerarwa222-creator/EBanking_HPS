// Mock data for e-banking simulation
// In-memory storage (no database yet)
// All data is fictional for testing purposes

let customers = [
  {
    customerId: "CUST001",
    clientCode: "CLI001",
    username: "john.doe@example.com",
    password: "hashed_password_1", // In production: use bcrypt
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    dateOfBirth: "1990-05-15",
    phone: "+33612345678",
    nationality: "FR",
    status: "ACTIVE",
    createdDate: "2024-01-15T10:00:00Z",
    lastLoginDate: "2024-04-23T14:30:00Z",
    demographicInfo: {
      clientCode: "CLI001",
      bankCode: "30001",
      familyStatus: "Single",
      gender: "M",
      birthDate: "1990-05-15",
      birthCountry: "FR",
      birthCity: "Paris",
      languageCode: "FR",
      titleCode: "MR",
      familyName: "Doe",
      firstName: "John",
      phone1: "+33612345678",
      email: "john.doe@example.com"
    },
    primaryAddress: {
      street: "123 Rue de Paris",
      city: "Paris",
      postalCode: "75001",
      country: "FR"
    },
    secondaryAddress: [
      {
        street: "456 Rue de Lyon",
        city: "Lyon",
        postalCode: "69001",
        country: "FR"
      }
    ]
  },
  {
    customerId: "CUST002",
    clientCode: "CLI002",
    username: "jane.smith@example.com",
    password: "hashed_password_2",
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    dateOfBirth: "1992-08-20",
    phone: "+33687654321",
    nationality: "FR",
    status: "ACTIVE",
    createdDate: "2024-02-20T11:15:00Z",
    lastLoginDate: "2024-04-24T09:45:00Z",
    demographicInfo: {
      clientCode: "CLI002",
      bankCode: "40002",
      familyStatus: "Single",
      gender: "F",
      birthDate: "1992-08-20",
      birthCountry: "FR",
      birthCity: "Lyon",
      languageCode: "FR",
      titleCode: "MS",
      familyName: "Smith",
      firstName: "Jane",
      phone1: "+33687654321",
      email: "jane.smith@example.com"
    },
    primaryAddress: {
      street: "789 Boulevard Saint-Germain",
      city: "Paris",
      postalCode: "75005",
      country: "FR"
    },
    secondaryAddress: [
      {
        street: "999 Rue de Rivoli",
        city: "Paris",
        postalCode: "75001",
        country: "FR"
      }
    ]
  },
  {
    customerId: "CUST003",
    clientCode: "CLI003",
    username: "pierre.martin@example.com",
    password: "hashed_password_3",
    firstName: "Pierre",
    lastName: "Martin",
    email: "pierre.martin@example.com",
    dateOfBirth: "1988-12-10",
    phone: "+33698765432",
    nationality: "FR",
    status: "ACTIVE",
    createdDate: "2024-03-10T15:30:00Z",
    lastLoginDate: "2024-04-22T16:20:00Z",
    demographicInfo: {
      clientCode: "CLI003",
      bankCode: "50003",
      familyStatus: "Married",
      gender: "M",
      birthDate: "1988-12-10",
      birthCountry: "FR",
      birthCity: "Marseille",
      languageCode: "FR",
      titleCode: "MR",
      familyName: "Martin",
      firstName: "Pierre",
      phone1: "+33698765432",
      email: "pierre.martin@example.com"
    },
    primaryAddress: {
      street: "321 Avenue des Champs",
      city: "Paris",
      postalCode: "75008",
      country: "FR"
    },
    secondaryAddress: []
  }
];

let cards = [
  // John Doe's cards
  {
    cardId: "CARD001",
    customerId: "CUST001",
    cardNumber: "4532123456789012",
    maskedPan: "4532-****-****-9012",
    cardHolderName: "JOHN DOE",
    cardProduct: "VISA_DEBIT",
    status: "ACTIVE",
    isBlocked: false,
    blockType: null,
    blockReason: null,
    isContactless: true,
    expiryDate: "12/26",
    activationDate: "2024-01-20T10:00:00Z",
    cvv: "123",
    account: {
      accountNumber: "FR7630001234567890123456789",
      iban: "FR7630001234567890123456789",
      accountHolder: "John Doe",
      bankCode: "30001",
      balance: 5000.00,
      currency: "EUR"
    }
  },
  {
    cardId: "CARD002",
    customerId: "CUST001",
    cardNumber: "5425234567890123",
    maskedPan: "5425-****-****-0123",
    cardHolderName: "JOHN DOE",
    cardProduct: "MASTERCARD_CREDIT",
    status: "ACTIVE",
    isBlocked: false,
    blockType: null,
    blockReason: null,
    isContactless: true,
    expiryDate: "08/25",
    activationDate: "2024-02-10T10:00:00Z",
    cvv: "456",
    account: {
      accountNumber: "FR7630001234567890123456789",
      iban: "FR7630001234567890123456789",
      accountHolder: "John Doe",
      bankCode: "30001",
      balance: 3500.00,
      currency: "EUR"
    }
  },
  // Jane Smith's cards
  {
    cardId: "CARD003",
    customerId: "CUST002",
    cardNumber: "4532987654321098",
    maskedPan: "4532-****-****-1098",
    cardHolderName: "JANE SMITH",
    cardProduct: "VISA_DEBIT",
    status: "ACTIVE",
    isBlocked: false,
    blockType: null,
    blockReason: null,
    isContactless: true,
    expiryDate: "11/26",
    activationDate: "2024-02-25T10:00:00Z",
    cvv: "789",
    account: {
      accountNumber: "FR7640002345678901234567890",
      iban: "FR7640002345678901234567890",
      accountHolder: "Jane Smith",
      bankCode: "40002",
      balance: 7500.00,
      currency: "EUR"
    }
  },
  {
    cardId: "CARD004",
    customerId: "CUST002",
    cardNumber: "5425345678901234",
    maskedPan: "5425-****-****-1234",
    cardHolderName: "JANE SMITH",
    cardProduct: "MASTERCARD_DEBIT",
    status: "BLOCKED",
    isBlocked: true,
    blockType: "TEMPORARY",
    blockReason: "Customer request - lost card",
    isContactless: false,
    expiryDate: "06/24",
    activationDate: "2023-06-15T10:00:00Z",
    cvv: "012",
    account: {
      accountNumber: "FR7640002345678901234567890",
      iban: "FR7640002345678901234567890",
      accountHolder: "Jane Smith",
      bankCode: "40002",
      balance: 0.00,
      currency: "EUR"
    }
  },
  // Pierre Martin's cards
  {
    cardId: "CARD005",
    customerId: "CUST003",
    cardNumber: "4532456789012345",
    maskedPan: "4532-****-****-2345",
    cardHolderName: "PIERRE MARTIN",
    cardProduct: "VISA_DEBIT",
    status: "INACTIVE",
    isBlocked: false,
    blockType: null,
    blockReason: null,
    isContactless: true,
    expiryDate: "09/27",
    activationDate: "2024-03-15T10:00:00Z",
    cvv: "345",
    account: {
      accountNumber: "FR7650003456789012345678901",
      iban: "FR7650003456789012345678901",
      accountHolder: "Pierre Martin",
      bankCode: "50003",
      balance: 2200.00,
      currency: "EUR"
    }
  }
];

let transactions = [
  // Transactions for CARD001 (John Doe - Visa Debit)
  {
    transactionId: "TXN001",
    cardId: "CARD001",
    customerId: "CUST001",
    amount: 125.50,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Online purchase - Amazon",
    merchant: {
      name: "Amazon",
      country: "DE",
      mcc: "5411"
    },
    transactionDate: "2024-04-22T18:45:00Z",
    postingDate: "2024-04-23T00:00:00Z",
    category: "SHOPPING",
    reference: "AMZ-20240422-12345",
    fee: 0.00,
    balanceAfter: 4874.50
  },
  {
    transactionId: "TXN002",
    cardId: "CARD001",
    customerId: "CUST001",
    amount: 45.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Restaurant - La Belle Vie",
    merchant: {
      name: "La Belle Vie",
      country: "FR",
      mcc: "5814"
    },
    transactionDate: "2024-04-20T19:30:00Z",
    postingDate: "2024-04-21T00:00:00Z",
    category: "DINING",
    reference: "RES-20240420-54321",
    fee: 0.00,
    balanceAfter: 4919.50
  },
  {
    transactionId: "TXN003",
    cardId: "CARD001",
    customerId: "CUST001",
    amount: 50.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Metro Ticket",
    merchant: {
      name: "RATP Paris",
      country: "FR",
      mcc: "4112"
    },
    transactionDate: "2024-04-19T08:15:00Z",
    postingDate: "2024-04-19T00:00:00Z",
    category: "TRANSPORT",
    reference: "RATP-20240419-11111",
    fee: 0.00,
    balanceAfter: 4969.50
  },
  {
    transactionId: "TXN004",
    cardId: "CARD001",
    customerId: "CUST001",
    amount: 200.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Electricity Bill",
    merchant: {
      name: "EDF France",
      country: "FR",
      mcc: "4900"
    },
    transactionDate: "2024-04-18T14:00:00Z",
    postingDate: "2024-04-18T00:00:00Z",
    category: "UTILITIES",
    reference: "EDF-20240418-22222",
    fee: 0.00,
    balanceAfter: 5169.50
  },
  {
    transactionId: "TXN005",
    cardId: "CARD001",
    customerId: "CUST001",
    amount: 75.00,
    currency: "EUR",
    type: "CREDIT",
    status: "COMPLETED",
    description: "Salary Transfer",
    merchant: {
      name: "Employer Company",
      country: "FR",
      mcc: "6211"
    },
    transactionDate: "2024-04-15T09:00:00Z",
    postingDate: "2024-04-15T00:00:00Z",
    category: "OTHER",
    reference: "SAL-20240415-33333",
    fee: 0.00,
    balanceAfter: 5094.50
  },
  {
    transactionId: "TXN006",
    cardId: "CARD001",
    customerId: "CUST001",
    amount: 30.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Supermarket - Carrefour",
    merchant: {
      name: "Carrefour",
      country: "FR",
      mcc: "5411"
    },
    transactionDate: "2024-04-12T17:30:00Z",
    postingDate: "2024-04-13T00:00:00Z",
    category: "SHOPPING",
    reference: "CAR-20240412-44444",
    fee: 0.00,
    balanceAfter: 5124.50
  },
  // Transactions for CARD003 (Jane Smith - Visa Debit)
  {
    transactionId: "TXN007",
    cardId: "CARD003",
    customerId: "CUST002",
    amount: 99.99,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Online clothing - Zara",
    merchant: {
      name: "Zara Online",
      country: "ES",
      mcc: "5651"
    },
    transactionDate: "2024-04-21T20:15:00Z",
    postingDate: "2024-04-22T00:00:00Z",
    category: "SHOPPING",
    reference: "ZARA-20240421-55555",
    fee: 0.00,
    balanceAfter: 7400.01
  },
  {
    transactionId: "TXN008",
    cardId: "CARD003",
    customerId: "CUST002",
    amount: 120.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Gym Membership",
    merchant: {
      name: "FitMax Gym",
      country: "FR",
      mcc: "7911"
    },
    transactionDate: "2024-04-10T10:00:00Z",
    postingDate: "2024-04-10T00:00:00Z",
    category: "OTHER",
    reference: "GYM-20240410-66666",
    fee: 0.00,
    balanceAfter: 7520.01
  },
  {
    transactionId: "TXN009",
    cardId: "CARD003",
    customerId: "CUST002",
    amount: 55.50,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Cinema Tickets",
    merchant: {
      name: "UGC Cinema",
      country: "FR",
      mcc: "7832"
    },
    transactionDate: "2024-04-08T19:00:00Z",
    postingDate: "2024-04-08T00:00:00Z",
    category: "OTHER",
    reference: "UGC-20240408-77777",
    fee: 0.00,
    balanceAfter: 7575.51
  },
  // Transactions for CARD005 (Pierre Martin - Visa Debit)
  {
    transactionId: "TXN010",
    cardId: "CARD005",
    customerId: "CUST003",
    amount: 250.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Office Supplies",
    merchant: {
      name: "Office Depot",
      country: "FR",
      mcc: "5200"
    },
    transactionDate: "2024-04-20T11:45:00Z",
    postingDate: "2024-04-20T00:00:00Z",
    category: "SHOPPING",
    reference: "OFD-20240420-88888",
    fee: 0.00,
    balanceAfter: 1950.00
  },
  {
    transactionId: "TXN011",
    cardId: "CARD005",
    customerId: "CUST003",
    amount: 65.00,
    currency: "EUR",
    type: "DEBIT",
    status: "COMPLETED",
    description: "Fuel - Shell Station",
    merchant: {
      name: "Shell Gas Station",
      country: "FR",
      mcc: "5541"
    },
    transactionDate: "2024-04-17T16:20:00Z",
    postingDate: "2024-04-17T00:00:00Z",
    category: "TRANSPORT",
    reference: "SHELL-20240417-99999",
    fee: 0.00,
    balanceAfter: 2015.00
  }
];

module.exports = {
  customers,
  cards,
  transactions
};