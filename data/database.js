const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'ebanking.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    customerId       TEXT PRIMARY KEY,
    clientCode       TEXT,
    username         TEXT,
    password         TEXT,
    firstName        TEXT,
    lastName         TEXT,
    email            TEXT UNIQUE,
    dateOfBirth      TEXT,
    phone            TEXT,
    nationality      TEXT,
    status           TEXT,
    createdDate      TEXT,
    lastLoginDate    TEXT,
    demographicInfo  TEXT,
    primaryAddress   TEXT,
    secondaryAddress TEXT
  );

  CREATE TABLE IF NOT EXISTS cards (
    cardId         TEXT PRIMARY KEY,
    customerId     TEXT,
    cardNumber     TEXT UNIQUE,
    maskedPan      TEXT,
    cardHolderName TEXT,
    cardType       TEXT,
    cardProduct    TEXT,
    status         TEXT,
    isBlocked      INTEGER DEFAULT 0,
    blockType      TEXT,
    blockReason    TEXT,
    isContactless  INTEGER DEFAULT 1,
    expiryDate     TEXT,
    activationDate TEXT,
    cvv            TEXT,
    accountNumber  TEXT,
    accountIban    TEXT,
    accountHolder  TEXT,
    bankCode       TEXT,
    balance        REAL DEFAULT 0,
    currency       TEXT,
    FOREIGN KEY (customerId) REFERENCES customers(customerId)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    transactionId   TEXT PRIMARY KEY,
    cardId          TEXT,
    customerId      TEXT,
    amount          REAL,
    currency        TEXT,
    type            TEXT,
    status          TEXT,
    description     TEXT,
    merchant        TEXT,
    transactionDate TEXT,
    postingDate     TEXT,
    category        TEXT,
    reference       TEXT,
    fee             REAL DEFAULT 0,
    balanceAfter    REAL,
    FOREIGN KEY (cardId) REFERENCES cards(cardId)
  );
`);

const { count: customerCount } = db.prepare('SELECT COUNT(*) as count FROM customers').get();

if (customerCount === 0) {
  const insertCustomer = db.prepare(`
    INSERT INTO customers (customerId, clientCode, username, password, firstName, lastName, email,
      dateOfBirth, phone, nationality, status, createdDate, lastLoginDate, demographicInfo,
      primaryAddress, secondaryAddress)
    VALUES (@customerId, @clientCode, @username, @password, @firstName, @lastName, @email,
      @dateOfBirth, @phone, @nationality, @status, @createdDate, @lastLoginDate, @demographicInfo,
      @primaryAddress, @secondaryAddress)
  `);

  const insertCard = db.prepare(`
    INSERT INTO cards (cardId, customerId, cardNumber, maskedPan, cardHolderName, cardType,
      cardProduct, status, isBlocked, blockType, blockReason, isContactless, expiryDate,
      activationDate, cvv, accountNumber, accountIban, accountHolder, bankCode, balance, currency)
    VALUES (@cardId, @customerId, @cardNumber, @maskedPan, @cardHolderName, @cardType,
      @cardProduct, @status, @isBlocked, @blockType, @blockReason, @isContactless, @expiryDate,
      @activationDate, @cvv, @accountNumber, @accountIban, @accountHolder, @bankCode, @balance, @currency)
  `);

  const insertTransaction = db.prepare(`
    INSERT INTO transactions (transactionId, cardId, customerId, amount, currency, type, status,
      description, merchant, transactionDate, postingDate, category, reference, fee, balanceAfter)
    VALUES (@transactionId, @cardId, @customerId, @amount, @currency, @type, @status,
      @description, @merchant, @transactionDate, @postingDate, @category, @reference, @fee, @balanceAfter)
  `);

  const seed = db.transaction(() => {
    // ── Customers ──────────────────────────────────────────────────────────────
    insertCustomer.run({
      customerId: 'CUST001', clientCode: 'CLI001', username: 'john.doe@example.com',
      password: 'hashed_password_1', firstName: 'John', lastName: 'Doe',
      email: 'john.doe@example.com', dateOfBirth: '1990-05-15', phone: '+33612345678',
      nationality: 'FR', status: 'ACTIVE',
      createdDate: '2024-01-15T10:00:00Z', lastLoginDate: '2024-04-23T14:30:00Z',
      demographicInfo: JSON.stringify({
        clientCode: 'CLI001', bankCode: '30001', familyStatus: 'Single', gender: 'M',
        birthDate: '1990-05-15', birthCountry: 'FR', birthCity: 'Paris',
        languageCode: 'FR', titleCode: 'MR', familyName: 'Doe', firstName: 'John',
        phone1: '+33612345678', email: 'john.doe@example.com'
      }),
      primaryAddress: JSON.stringify({ street: '123 Rue de Paris', city: 'Paris', postalCode: '75001', country: 'FR' }),
      secondaryAddress: JSON.stringify([{ street: '456 Rue de Lyon', city: 'Lyon', postalCode: '69001', country: 'FR' }])
    });

    insertCustomer.run({
      customerId: 'CUST002', clientCode: 'CLI002', username: 'jane.smith@example.com',
      password: 'hashed_password_2', firstName: 'Jane', lastName: 'Smith',
      email: 'jane.smith@example.com', dateOfBirth: '1992-08-20', phone: '+33687654321',
      nationality: 'FR', status: 'ACTIVE',
      createdDate: '2024-02-20T11:15:00Z', lastLoginDate: '2024-04-24T09:45:00Z',
      demographicInfo: JSON.stringify({
        clientCode: 'CLI002', bankCode: '40002', familyStatus: 'Single', gender: 'F',
        birthDate: '1992-08-20', birthCountry: 'FR', birthCity: 'Lyon',
        languageCode: 'FR', titleCode: 'MS', familyName: 'Smith', firstName: 'Jane',
        phone1: '+33687654321', email: 'jane.smith@example.com'
      }),
      primaryAddress: JSON.stringify({ street: '789 Boulevard Saint-Germain', city: 'Paris', postalCode: '75005', country: 'FR' }),
      secondaryAddress: JSON.stringify([{ street: '999 Rue de Rivoli', city: 'Paris', postalCode: '75001', country: 'FR' }])
    });

    insertCustomer.run({
      customerId: 'CUST003', clientCode: 'CLI003', username: 'pierre.martin@example.com',
      password: 'hashed_password_3', firstName: 'Pierre', lastName: 'Martin',
      email: 'pierre.martin@example.com', dateOfBirth: '1988-12-10', phone: '+33698765432',
      nationality: 'FR', status: 'ACTIVE',
      createdDate: '2024-03-10T15:30:00Z', lastLoginDate: '2024-04-22T16:20:00Z',
      demographicInfo: JSON.stringify({
        clientCode: 'CLI003', bankCode: '50003', familyStatus: 'Married', gender: 'M',
        birthDate: '1988-12-10', birthCountry: 'FR', birthCity: 'Marseille',
        languageCode: 'FR', titleCode: 'MR', familyName: 'Martin', firstName: 'Pierre',
        phone1: '+33698765432', email: 'pierre.martin@example.com'
      }),
      primaryAddress: JSON.stringify({ street: '321 Avenue des Champs', city: 'Paris', postalCode: '75008', country: 'FR' }),
      secondaryAddress: JSON.stringify([])
    });

    // ── Cards ──────────────────────────────────────────────────────────────────
    insertCard.run({
      cardId: 'CARD001', customerId: 'CUST001', cardNumber: '4532123456789012',
      maskedPan: '4532-****-****-9012', cardHolderName: 'JOHN DOE', cardType: null,
      cardProduct: 'VISA_DEBIT', status: 'ACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '12/26', activationDate: '2024-01-20T10:00:00Z', cvv: '123',
      accountNumber: 'FR7630001234567890123456789', accountIban: 'FR7630001234567890123456789',
      accountHolder: 'John Doe', bankCode: '30001', balance: 5000.00, currency: 'EUR'
    });

    insertCard.run({
      cardId: 'CARD002', customerId: 'CUST001', cardNumber: '5425234567890123',
      maskedPan: '5425-****-****-0123', cardHolderName: 'JOHN DOE', cardType: null,
      cardProduct: 'MASTERCARD_CREDIT', status: 'ACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '08/25', activationDate: '2024-02-10T10:00:00Z', cvv: '456',
      accountNumber: 'FR7630001234567890123456789', accountIban: 'FR7630001234567890123456789',
      accountHolder: 'John Doe', bankCode: '30001', balance: 3500.00, currency: 'EUR'
    });

    insertCard.run({
      cardId: 'CARD003', customerId: 'CUST002', cardNumber: '4532987654321098',
      maskedPan: '4532-****-****-1098', cardHolderName: 'JANE SMITH', cardType: null,
      cardProduct: 'VISA_DEBIT', status: 'ACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '11/26', activationDate: '2024-02-25T10:00:00Z', cvv: '789',
      accountNumber: 'FR7640002345678901234567890', accountIban: 'FR7640002345678901234567890',
      accountHolder: 'Jane Smith', bankCode: '40002', balance: 7500.00, currency: 'EUR'
    });

    insertCard.run({
      cardId: 'CARD004', customerId: 'CUST002', cardNumber: '5425345678901234',
      maskedPan: '5425-****-****-1234', cardHolderName: 'JANE SMITH', cardType: null,
      cardProduct: 'MASTERCARD_DEBIT', status: 'BLOCKED', isBlocked: 1,
      blockType: 'TEMPORARY', blockReason: 'Customer request - lost card', isContactless: 0,
      expiryDate: '06/24', activationDate: '2023-06-15T10:00:00Z', cvv: '012',
      accountNumber: 'FR7640002345678901234567890', accountIban: 'FR7640002345678901234567890',
      accountHolder: 'Jane Smith', bankCode: '40002', balance: 0.00, currency: 'EUR'
    });

    insertCard.run({
      cardId: 'CARD005', customerId: 'CUST003', cardNumber: '4532456789012345',
      maskedPan: '4532-****-****-2345', cardHolderName: 'PIERRE MARTIN', cardType: null,
      cardProduct: 'VISA_DEBIT', status: 'INACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '09/27', activationDate: '2024-03-15T10:00:00Z', cvv: '345',
      accountNumber: 'FR7650003456789012345678901', accountIban: 'FR7650003456789012345678901',
      accountHolder: 'Pierre Martin', bankCode: '50003', balance: 2200.00, currency: 'EUR'
    });

    // ── Transactions ───────────────────────────────────────────────────────────
    const txns = [
      {
        transactionId: 'TXN001', cardId: 'CARD001', customerId: 'CUST001',
        amount: 125.50, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Online purchase - Amazon',
        merchant: JSON.stringify({ name: 'Amazon', country: 'DE', mcc: '5411' }),
        transactionDate: '2024-04-22T18:45:00Z', postingDate: '2024-04-23T00:00:00Z',
        category: 'SHOPPING', reference: 'AMZ-20240422-12345', fee: 0.00, balanceAfter: 4874.50
      },
      {
        transactionId: 'TXN002', cardId: 'CARD001', customerId: 'CUST001',
        amount: 45.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Restaurant - La Belle Vie',
        merchant: JSON.stringify({ name: 'La Belle Vie', country: 'FR', mcc: '5814' }),
        transactionDate: '2024-04-20T19:30:00Z', postingDate: '2024-04-21T00:00:00Z',
        category: 'DINING', reference: 'RES-20240420-54321', fee: 0.00, balanceAfter: 4919.50
      },
      {
        transactionId: 'TXN003', cardId: 'CARD001', customerId: 'CUST001',
        amount: 50.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Metro Ticket',
        merchant: JSON.stringify({ name: 'RATP Paris', country: 'FR', mcc: '4112' }),
        transactionDate: '2024-04-19T08:15:00Z', postingDate: '2024-04-19T00:00:00Z',
        category: 'TRANSPORT', reference: 'RATP-20240419-11111', fee: 0.00, balanceAfter: 4969.50
      },
      {
        transactionId: 'TXN004', cardId: 'CARD001', customerId: 'CUST001',
        amount: 200.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electricity Bill',
        merchant: JSON.stringify({ name: 'EDF France', country: 'FR', mcc: '4900' }),
        transactionDate: '2024-04-18T14:00:00Z', postingDate: '2024-04-18T00:00:00Z',
        category: 'UTILITIES', reference: 'EDF-20240418-22222', fee: 0.00, balanceAfter: 5169.50
      },
      {
        transactionId: 'TXN005', cardId: 'CARD001', customerId: 'CUST001',
        amount: 75.00, currency: 'EUR', type: 'CREDIT', status: 'COMPLETED',
        description: 'Salary Transfer',
        merchant: JSON.stringify({ name: 'Employer Company', country: 'FR', mcc: '6211' }),
        transactionDate: '2024-04-15T09:00:00Z', postingDate: '2024-04-15T00:00:00Z',
        category: 'OTHER', reference: 'SAL-20240415-33333', fee: 0.00, balanceAfter: 5094.50
      },
      {
        transactionId: 'TXN006', cardId: 'CARD001', customerId: 'CUST001',
        amount: 30.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Supermarket - Carrefour',
        merchant: JSON.stringify({ name: 'Carrefour', country: 'FR', mcc: '5411' }),
        transactionDate: '2024-04-12T17:30:00Z', postingDate: '2024-04-13T00:00:00Z',
        category: 'SHOPPING', reference: 'CAR-20240412-44444', fee: 0.00, balanceAfter: 5124.50
      },
      {
        transactionId: 'TXN007', cardId: 'CARD003', customerId: 'CUST002',
        amount: 99.99, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Online clothing - Zara',
        merchant: JSON.stringify({ name: 'Zara Online', country: 'ES', mcc: '5651' }),
        transactionDate: '2024-04-21T20:15:00Z', postingDate: '2024-04-22T00:00:00Z',
        category: 'SHOPPING', reference: 'ZARA-20240421-55555', fee: 0.00, balanceAfter: 7400.01
      },
      {
        transactionId: 'TXN008', cardId: 'CARD003', customerId: 'CUST002',
        amount: 120.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Gym Membership',
        merchant: JSON.stringify({ name: 'FitMax Gym', country: 'FR', mcc: '7911' }),
        transactionDate: '2024-04-10T10:00:00Z', postingDate: '2024-04-10T00:00:00Z',
        category: 'OTHER', reference: 'GYM-20240410-66666', fee: 0.00, balanceAfter: 7520.01
      },
      {
        transactionId: 'TXN009', cardId: 'CARD003', customerId: 'CUST002',
        amount: 55.50, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Cinema Tickets',
        merchant: JSON.stringify({ name: 'UGC Cinema', country: 'FR', mcc: '7832' }),
        transactionDate: '2024-04-08T19:00:00Z', postingDate: '2024-04-08T00:00:00Z',
        category: 'OTHER', reference: 'UGC-20240408-77777', fee: 0.00, balanceAfter: 7575.51
      },
      {
        transactionId: 'TXN010', cardId: 'CARD005', customerId: 'CUST003',
        amount: 250.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Office Supplies',
        merchant: JSON.stringify({ name: 'Office Depot', country: 'FR', mcc: '5200' }),
        transactionDate: '2024-04-20T11:45:00Z', postingDate: '2024-04-20T00:00:00Z',
        category: 'SHOPPING', reference: 'OFD-20240420-88888', fee: 0.00, balanceAfter: 1950.00
      },
      {
        transactionId: 'TXN011', cardId: 'CARD005', customerId: 'CUST003',
        amount: 65.00, currency: 'EUR', type: 'DEBIT', status: 'COMPLETED',
        description: 'Fuel - Shell Station',
        merchant: JSON.stringify({ name: 'Shell Gas Station', country: 'FR', mcc: '5541' }),
        transactionDate: '2024-04-17T16:20:00Z', postingDate: '2024-04-17T00:00:00Z',
        category: 'TRANSPORT', reference: 'SHELL-20240417-99999', fee: 0.00, balanceAfter: 2015.00
      }
    ];

    for (const t of txns) insertTransaction.run(t);
  });

  seed();
}

module.exports = db;
