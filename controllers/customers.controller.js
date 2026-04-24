// Customers Controller
// Handles customer creation and management

const { customers, cards } = require('../data/mockData');

// Create a new customer with their first card
const createCustomer = (req, res) => {
  const { requestInfo, firstName, lastName, email, dateOfBirth, phone, nationality, demographicInfo, primaryAddress, secondaryAddress, cardProduct } = req.body;

  // Validate requestInfo
  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate || !requestInfo.userID) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "Missing or invalid requestInfo",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Validate required fields
  if (!firstName || !lastName || !email) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "firstName, lastName, and email are required",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Check if customer already exists
  const existingCustomer = customers.find(c => c.email === email);
  if (existingCustomer) {
    return res.status(409).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "DUPLICATE_EMAIL",
        errorDescription: "Email already exists",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Create new customer
  const customerId = `CUST${String(customers.length + 100).slice(-3)}`;
  
  const newCustomer = {
    customerId,
    username: email,
    password: "password123", // In production: generate secure password
    firstName,
    lastName,
    email,
    dateOfBirth: dateOfBirth || null,
    phone: phone || null,
    nationality: nationality || "FR",
    status: "ACTIVE",
    createdDate: new Date().toISOString(),
    lastLoginDate: new Date().toISOString(),
    primaryAddress: primaryAddress || {},
    secondaryAddress: secondaryAddress || null
  };

  customers.push(newCustomer);

  // Create first card for the customer
  const cardId = `CARD${String(cards.length + 100).slice(-3)}`;
  const cardNumber = generateTestCardNumber(); // Visa test card
  const maskedPan = maskCardNumber(cardNumber);

  const newCard = {
    cardId,
    customerId,
    cardNumber,
    maskedPan,
    cardHolderName: `${firstName.toUpperCase()} ${lastName.toUpperCase()}`,
    cardProduct: cardProduct || "VISA_DEBIT",
    status: "INACTIVE",
    isBlocked: false,
    blockType: null,
    blockReason: null,
    isContactless: true,
    expiryDate: getExpiryDate(),
    activationDate: null,
    cvv: generateCVV(),
    account: {
      accountNumber: generateIBAN(),
      accountHolder: `${firstName} ${lastName}`,
      bankCode: "30001",
      balance: 0.00,
      currency: "EUR"
    }
  };

  cards.push(newCard);

  res.status(201).json({
    responseInfo: {
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
      timestamp: new Date().toISOString()
    },
    customerId,
    cardNumber,
    maskedPan,
    message: "Customer created successfully with card"
  });
};

// Helper function to generate a test Visa card number
function generateTestCardNumber() {
  // Visa test cards start with 4532
  let cardNumber = "4532";
  for (let i = 0; i < 12; i++) {
    cardNumber += Math.floor(Math.random() * 10);
  }
  return cardNumber;
}

// Helper function to mask card number
function maskCardNumber(cardNumber) {
  return `${cardNumber.slice(0, 4)}-****-****-${cardNumber.slice(-4)}`;
}

// Helper function to generate CVV
function generateCVV() {
  return Math.floor(100 + Math.random() * 900).toString();
}

// Helper function to generate expiry date (current date + 3 years)
function getExpiryDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String((date.getFullYear() + 3) % 100).padStart(2, '0');
  return `${month}/${year}`;
}

// Helper function to generate IBAN
function generateIBAN() {
  const checkDigits = "76";
  const bankCode = "30001";
  let accountNumber = "";
  for (let i = 0; i < 18; i++) {
    accountNumber += Math.floor(Math.random() * 10);
  }
  return `FR${checkDigits}${bankCode}${accountNumber}`;
}

module.exports = {
  createCustomer
};
