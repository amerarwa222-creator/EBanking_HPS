// Auth Controller
// Handles user authentication logic

const { customers } = require('../data/mockData');

// Register a new user
const register = (req, res) => {
  const { requestInfo, customerDetails, primaryAddress, secondaryAddress } = req.body;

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

  // Extract demographic info and basic details
  const demographicInfo = customerDetails?.demographicInfo || {};
  const firstName = demographicInfo.firstName || customerDetails?.firstName || null;
  const lastName = demographicInfo.familyName || customerDetails?.lastName || null;
  const email = demographicInfo.email || customerDetails?.email || null;
  const phone = demographicInfo.phone1 || customerDetails?.phone || null;

  // Simple validation
  if (!email || !firstName || !lastName) {
    return res.status(400).json({
      responseInfo: {
        resultID: "FAILED",
        errorCode: "INVALID_REQUEST",
        errorDescription: "Email, firstName, and lastName are required",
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
    clientCode: demographicInfo.clientCode || `CLI${String(customers.length + 100).slice(-3)}`,
    username: email,
    password: customerDetails?.password || null,
    firstName,
    lastName,
    email,
    dateOfBirth: customerDetails?.dateOfBirth || null,
    phone: phone || null,
    nationality: customerDetails?.nationality || "FR",
    status: "ACTIVE",
    createdDate: new Date().toISOString(),
    lastLoginDate: new Date().toISOString(),
    demographicInfo: {
      clientCode: demographicInfo.clientCode || `CLI${String(customers.length + 100).slice(-3)}`,
      bankCode: demographicInfo.bankCode || "30001",
      familyStatus: demographicInfo.familyStatus || "Single",
      gender: demographicInfo.gender || "M",
      birthDate: demographicInfo.birthDate || customerDetails?.dateOfBirth || null,
      birthCountry: demographicInfo.birthCountry || "FR",
      birthCity: demographicInfo.birthCity || null,
      languageCode: demographicInfo.languageCode || "FR",
      titleCode: demographicInfo.titleCode || "MR",
      familyName: demographicInfo.familyName || lastName,
      firstName,
      phone1: phone,
      email
    },
    primaryAddress: primaryAddress || customerDetails?.primaryAddress || {},
    secondaryAddress: secondaryAddress || customerDetails?.secondaryAddress || []
  };

  customers.push(newCustomer);

  res.status(201).json({
    responseInfo: {
      resultID: "ProceedWithSuccess",
      errorCode: "00000",
      errorDescription: "PROCESSED WITH SUCCESS",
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
      resultID: "ProceedWithSuccess",
      errorCode: "00000",
      errorDescription: "PROCESSED WITH SUCCESS",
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