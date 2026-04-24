// Auth Controller
// Handles user authentication logic

const { customers } = require('../data/mockData');

// Register a new user
const register = (req, res) => {
  const { requestInfo, email, password, firstName, lastName, dateOfBirth, phone, nationality, primaryAddress, secondaryAddress } = req.body;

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

  // Simple validation
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "Email, password, firstName, and lastName are required",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Check if user already exists
  const existingCustomer = customers.find(customer => customer.email === email);
  if (existingCustomer) {
    return res.status(409).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "DUPLICATE_EMAIL",
        errorDescription: "Email already registered",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Create new customer
  const newCustomer = {
    customerId: `CUST${String(customers.length + 100).slice(-3)}`,
    username: email,
    password, // In production: use bcrypt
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

  res.status(201).json({
    responseInfo: {
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
      timestamp: new Date().toISOString()
    },
    customerId: newCustomer.customerId,
    username: newCustomer.username,
    message: "User registered successfully"
  });
};

// Login user
const login = (req, res) => {
  const { requestInfo, email, password } = req.body;

  // Validate requestInfo
  if (!requestInfo || !requestInfo.requestUID || !requestInfo.requestDate) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "Missing or invalid requestInfo",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Find customer
  const customer = customers.find(c => c.email === email && c.password === password);

  if (!customer) {
    return res.status(401).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_CREDENTIALS",
        errorDescription: "Invalid email or password",
        timestamp: new Date().toISOString()
      }
    });
  }

  // Update last login date
  customer.lastLoginDate = new Date().toISOString();

  // Return fake token (in production, use JWT)
  const token = `bearer-token-${customer.customerId}-${Date.now()}`;

  res.json({
    responseInfo: {
      resultID: "SUCCESS",
      errorCode: null,
      errorDescription: null,
      timestamp: new Date().toISOString()
    },
    customerId: customer.customerId,
    token,
    username: customer.username,
    firstName: customer.firstName,
    lastName: customer.lastName
  });
};

module.exports = {
  register,
  login
};