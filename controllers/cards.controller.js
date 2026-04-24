// Cards Controller
// Handles card management logic (info, transactions, actions)

const { cards, transactions } = require('../data/mockData');

// GET /cards/info - Get card information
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

  res.json({
    responseInfo: {
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
      timestamp: new Date().toISOString()
    },
    cardId: card.cardId,
    customerId: card.customerId,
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
    account: card.account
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
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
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
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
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
    resultID: "CARD_ACTION_SUCCESS",
    message: `Card ${action.toLowerCase()}ed successfully`
  });
};

module.exports = {
  getCardInfo,
  getCardTransactions,
  performCardAction
};