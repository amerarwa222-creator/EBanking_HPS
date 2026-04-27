// Cards Controller
// Handles card management logic (info, transactions, actions)

const { cards, transactions, customers } = require('../data/mockData');

// Helper function to generate a random 16-digit card number (Visa format starts with 4532)
function generateCardNumber() {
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

// POST /cards/create - Create a new card for a customer
const createCard = (req, res) => {
  const { requestInfo, customerId, cardType, cardProduct, currency } = req.body;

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
  if (!customerId || !cardType || !cardProduct) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "customerId, cardType, and cardProduct are required",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Check if customer exists
  const customer = customers.find(c => c.customerId === customerId);
  if (!customer) {
    return res.status(404).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "CUSTOMER_NOT_FOUND",
        errorDescription: "Customer not found",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Generate card number
  const cardNumber = generateCardNumber();
  const maskedPan = maskCardNumber(cardNumber);
  const cardId = `CARD${String(cards.length + 100).slice(-3)}`;

  // Create new card
  const newCard = {
    cardId: cardId,
    customerId: customerId,
    cardNumber: cardNumber,
    maskedPan: maskedPan,
    cardHolderName: `${customer.firstName.toUpperCase()} ${customer.lastName.toUpperCase()}`,
    cardProduct: cardProduct,
    status: "INACTIVE",
    isBlocked: false,
    blockType: null,
    blockReason: null,
    isContactless: true,
    expiryDate: getExpiryDate(),
    activationDate: null,
    cvv: generateCVV(),
    account: {
      accountNumber: customer.primaryAddress ? `FR76${Math.random().toString().slice(2, 32)}` : null,
      accountHolder: `${customer.firstName} ${customer.lastName}`,
      bankCode: "30001",
      balance: 0.00,
      currency: currency || "EUR"
    }
  };

  // Add card to cards array
  cards.push(newCard);

  // Return success response with 201 status
  res.status(201).json({
    responseInfo: {
      resultID: "ProceedWithSuccess",
      errorCode: "00000",
      errorDescription: "PROCESSED WITH SUCCESS",
      timestamp: new Date().toISOString()
    },
    cardNumber: newCard.cardNumber,
    maskedPan: newCard.maskedPan,
    cardHolderName: newCard.cardHolderName,
    status: newCard.status,
    cardProduct: newCard.cardProduct,
    expiryDate: newCard.expiryDate,
    currency: newCard.account.currency,
    customerId: customerId,
    cardId: cardId,
    message: "Card created successfully"
  });
};

// POST /cards/info - Get card information
const getCardInfo = (req, res) => {
  const { requestInfo, cardNumber } = req.body;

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

  if (!cardNumber) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "cardNumber is required",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Find card
  const card = cards.find(c => c.cardNumber === cardNumber);

  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "CARD_NOT_FOUND",
        errorDescription: "Card not found",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Find customer to get clientCode
  const customer = customers.find(c => c.customerId === card.customerId);
  const clientCode = customer?.clientCode || null;

  res.json({
    responseInfo: {
      resultID: "ProceedWithSuccess",
      errorCode: "00000",
      errorDescription: "PROCESSED WITH SUCCESS",
      timestamp: new Date().toISOString()
    },
    cardId: card.cardId,
    customerId: card.customerId,
    clientcode: clientCode,
    cardNumber: card.cardNumber,
    maskedPan: card.maskedPan,
    cardHolderName: card.cardHolderName,
    status: card.status,
    isBlocked: card.isBlocked,
    blockType: card.blockType,
    blockReason: card.blockReason,
    isContactless: card.isContactless,
    cardProduct: card.cardProduct,
    expiryDate: card.expiryDate,
    activationDate: card.activationDate,
    account: {
      accountNumber: card.account.accountNumber,
      iban: card.account.iban,
      accountHolder: card.account.accountHolder,
      bankCode: card.account.bankCode,
      balance: card.account.balance,
      currency: card.account.currency
    }
  });
};

// GET /cards/transactions - Get transaction history with pagination and date filtering
const getCardTransactions = (req, res) => {
  const { requestInfo, cardNumber, startDate, endDate, page, pageSize } = req.body;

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

  if (!cardNumber) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "cardNumber is required",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Find card
  const card = cards.find(c => c.cardNumber === cardNumber);
  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "CARD_NOT_FOUND",
        errorDescription: "Card not found",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Get transactions for this card
  let cardTransactions = transactions.filter(t => t.cardId === card.cardId);

  // Filter by date range if provided
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    cardTransactions = cardTransactions.filter(t => {
      const txnDate = new Date(t.transactionDate);
      return txnDate >= start && txnDate <= end;
    });
  }

  // Sort by date descending (newest first)
  cardTransactions.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));

  // Pagination
  const currentPage = parseInt(page) || 1;
  const size = parseInt(pageSize) || 10;
  const totalTransactions = cardTransactions.length;
  const totalPages = Math.ceil(totalTransactions / size);

  const startIndex = (currentPage - 1) * size;
  const endIndex = startIndex + size;
  const paginatedTransactions = cardTransactions.slice(startIndex, endIndex);

  res.json({
    responseInfo: {
      resultID: "ProceedWithSuccess",
      errorCode: "00000",
      errorDescription: "PROCESSED WITH SUCCESS",
      timestamp: new Date().toISOString()
    },
    cardNumber: cardNumber,
    page: currentPage,
    pageSize: size,
    totalTransactions: totalTransactions,
    totalPages: totalPages,
    status: "COMPLETED",
    transactions: paginatedTransactions
  });
};

// POST /cards/action - Perform card actions (BLOCK, ACTIVATE, DEACTIVATE, UNBLOCK)
const performCardAction = (req, res) => {
  const { requestInfo, cardNumber, action, blockType, reason, description } = req.body;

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

  // Validate institution field in requestInfo (optional but if provided, should not be empty)
  if (requestInfo.institution !== undefined && !requestInfo.institution) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "institution field in requestInfo cannot be empty",
        timestamp: new Date().toISOString()
      }
    });
  }

  if (!cardNumber || !action) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "cardNumber and action are required",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Validate action
  const validActions = ["ACTIVATE", "DEACTIVATE", "BLOCK", "UNBLOCK"];
  if (!validActions.includes(action)) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: `Invalid action. Must be one of: ${validActions.join(", ")}`,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Find card
  const card = cards.find(c => c.cardNumber === cardNumber);
  if (!card) {
    return res.status(404).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "CARD_NOT_FOUND",
        errorDescription: "Card not found",
        timestamp: new Date().toISOString()
      }
    });
  }

  const previousStatus = card.status;
  let newStatus = card.status;
  let errorResponse = null;

  // Process action
  switch (action) {
    case "ACTIVATE":
      if (card.status === "ACTIVE") {
        errorResponse = {
          resultID: "FAILED",
          errorCode: "INVALID_ACTION",
          errorDescription: "Card is already active",
          timestamp: new Date().toISOString()
        };
      } else {
        newStatus = "ACTIVE";
        card.status = "ACTIVE";
        card.isBlocked = false;
        card.blockType = null;
        card.blockReason = null;
        card.activationDate = new Date().toISOString();
      }
      break;

    case "DEACTIVATE":
      if (card.status === "INACTIVE") {
        errorResponse = {
          resultID: "FAILED",
          errorCode: "INVALID_ACTION",
          errorDescription: "Card is already inactive",
          timestamp: new Date().toISOString()
        };
      } else {
        newStatus = "INACTIVE";
        card.status = "INACTIVE";
      }
      break;

    case "BLOCK":
      if (!blockType || !["TEMPORARY", "PERMANENT"].includes(blockType)) {
        errorResponse = {
          resultID: "FAILED",
          errorCode: "INVALID_REQUEST",
          errorDescription: "blockType is required and must be TEMPORARY or PERMANENT",
          timestamp: new Date().toISOString()
        };
      } else if (card.isBlocked) {
        errorResponse = {
          resultID: "FAILED",
          errorCode: "INVALID_ACTION",
          errorDescription: "Card is already blocked",
          timestamp: new Date().toISOString()
        };
      } else {
        newStatus = "BLOCKED";
        card.status = "BLOCKED";
        card.isBlocked = true;
        card.blockType = blockType;
        card.blockReason = reason || "No reason provided";
      }
      break;

    case "UNBLOCK":
      if (!card.isBlocked) {
        errorResponse = {
          resultID: "FAILED",
          errorCode: "INVALID_ACTION",
          errorDescription: "Card is not blocked",
          timestamp: new Date().toISOString()
        };
      } else {
        newStatus = "ACTIVE";
        card.status = "ACTIVE";
        card.isBlocked = false;
        card.blockType = null;
        card.blockReason = null;
      }
      break;
  }

  // Return error if any occurred
  if (errorResponse) {
    return res.status(400).json({ responseInfo: errorResponse });
  }

  res.json({
    responseInfo: {
      resultID: "ProceedWithSuccess",
      errorCode: "00000",
      errorDescription: "PROCESSED WITH SUCCESS",
      timestamp: new Date().toISOString()
    },
    cardNumber: cardNumber,
    maskedPan: card.maskedPan,
    action: action,
    blockType: blockType || null,
    blockReason: reason || null,
    newStatus: newStatus,
    previousStatus: previousStatus,
    timestamp: new Date().toISOString(),
    message: `Card ${action.toLowerCase()}ed successfully`
  });
};

module.exports = {
  createCard,
  getCardInfo,
  getCardTransactions,
  performCardAction
};