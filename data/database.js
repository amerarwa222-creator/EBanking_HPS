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
    secondaryAddress TEXT,
    role             TEXT DEFAULT 'USER'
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
      primaryAddress, secondaryAddress, role)
    VALUES (@customerId, @clientCode, @username, @password, @firstName, @lastName, @email,
      @dateOfBirth, @phone, @nationality, @status, @createdDate, @lastLoginDate, @demographicInfo,
      @primaryAddress, @secondaryAddress, @role)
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
      customerId: 'CUST001', clientCode: 'CLI001', username: 'amine.benali@example.ma',
      password: 'hashed_password_1', firstName: 'Amine', lastName: 'Benali',
      email: 'amine.benali@example.ma', dateOfBirth: '1990-05-15', phone: '+212661234567',
      nationality: 'MA', role: 'USER', status: 'ACTIVE',
      createdDate: '2024-01-15T10:00:00Z', lastLoginDate: '2024-04-23T14:30:00Z',
      demographicInfo: JSON.stringify({
        clientCode: 'CLI001', bankCode: '30001', familyStatus: 'Single', gender: 'M',
        birthDate: '1990-05-15', birthCountry: 'MA', birthCity: 'Casablanca',
        languageCode: 'FR', titleCode: 'MR', familyName: 'Benali', firstName: 'Amine',
        phone1: '+212661234567', email: 'amine.benali@example.ma'
      }),
      primaryAddress: JSON.stringify({ street: '123 Boulevard Zerktouni', city: 'Casablanca', postalCode: '20000', country: 'MA' }),
      secondaryAddress: JSON.stringify([{ street: '456 Rue Mohammed V', city: 'Casablanca', postalCode: '20100', country: 'MA' }])
    });

    insertCustomer.run({
      customerId: 'CUST002', clientCode: 'CLI002', username: 'salma.chraibi@example.ma',
      password: 'hashed_password_2', firstName: 'Salma', lastName: 'Chraibi',
      email: 'salma.chraibi@example.ma', dateOfBirth: '1992-08-20', phone: '+212662345678',
      nationality: 'MA', role: 'USER', status: 'ACTIVE',
      createdDate: '2024-02-20T11:15:00Z', lastLoginDate: '2024-04-24T09:45:00Z',
      demographicInfo: JSON.stringify({
        clientCode: 'CLI002', bankCode: '40002', familyStatus: 'Single', gender: 'F',
        birthDate: '1992-08-20', birthCountry: 'MA', birthCity: 'Rabat',
        languageCode: 'FR', titleCode: 'MS', familyName: 'Chraibi', firstName: 'Salma',
        phone1: '+212662345678', email: 'salma.chraibi@example.ma'
      }),
      primaryAddress: JSON.stringify({ street: '789 Avenue Hassan II', city: 'Rabat', postalCode: '10000', country: 'MA' }),
      secondaryAddress: JSON.stringify([{ street: '999 Rue Patrice Lumumba', city: 'Rabat', postalCode: '10020', country: 'MA' }])
    });

    insertCustomer.run({
      customerId: 'CUST003', clientCode: 'CLI003', username: 'youssef.mansouri@example.ma',
      password: 'hashed_password_3', firstName: 'Youssef', lastName: 'Mansouri',
      email: 'youssef.mansouri@example.ma', dateOfBirth: '1988-12-10', phone: '+212663456789',
      nationality: 'MA', role: 'USER', status: 'ACTIVE',
      createdDate: '2024-03-10T15:30:00Z', lastLoginDate: '2024-04-22T16:20:00Z',
      demographicInfo: JSON.stringify({
        clientCode: 'CLI003', bankCode: '50003', familyStatus: 'Married', gender: 'M',
        birthDate: '1988-12-10', birthCountry: 'MA', birthCity: 'Marrakech',
        languageCode: 'FR', titleCode: 'MR', familyName: 'Mansouri', firstName: 'Youssef',
        phone1: '+212663456789', email: 'youssef.mansouri@example.ma'
      }),
      primaryAddress: JSON.stringify({ street: '321 Avenue Mohammed VI', city: 'Marrakech', postalCode: '40000', country: 'MA' }),
      secondaryAddress: JSON.stringify([])
    });

    // Admin user
    insertCustomer.run({
      customerId: 'ADMIN001', clientCode: 'ADM001', username: 'admin@hps.ma',
      password: 'admin123', firstName: 'Admin', lastName: 'HPS',
      email: 'admin@hps.ma', dateOfBirth: null, phone: null,
      nationality: 'MA', role: 'ADMIN', status: 'ACTIVE',
      createdDate: '2024-01-01T00:00:00Z', lastLoginDate: '2024-01-01T00:00:00Z',
      demographicInfo: JSON.stringify({ firstName: 'Admin', familyName: 'HPS', email: 'admin@hps.ma' }),
      primaryAddress: JSON.stringify({ street: 'HPS Headquarters', city: 'Casablanca', country: 'MA' }),
      secondaryAddress: JSON.stringify([])
    });

    // ── Cards ──────────────────────────────────────────────────────────────────
    insertCard.run({
      cardId: 'CARD001', customerId: 'CUST001', cardNumber: '4532123456789012',
      maskedPan: '4532-****-****-9012', cardHolderName: 'AMINE BENALI', cardType: 'PHYSICAL',
      cardProduct: 'VISA_DEBIT', status: 'ACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '12/26', activationDate: '2024-01-20T10:00:00Z', cvv: '123',
      accountNumber: 'MA64011519000001234567890', accountIban: 'MA64011519000001234567890',
      accountHolder: 'Amine Benali', bankCode: '30001', balance: 50000.00, currency: 'MAD'
    });

    insertCard.run({
      cardId: 'CARD002', customerId: 'CUST001', cardNumber: '5425234567890123',
      maskedPan: '5425-****-****-0123', cardHolderName: 'AMINE BENALI', cardType: 'VIRTUAL',
      cardProduct: 'MASTERCARD_CREDIT', status: 'ACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '08/25', activationDate: '2024-02-10T10:00:00Z', cvv: '456',
      accountNumber: 'MA64011519000001234567890', accountIban: 'MA64011519000001234567890',
      accountHolder: 'Amine Benali', bankCode: '30001', balance: 35000.00, currency: 'MAD'
    });

    insertCard.run({
      cardId: 'CARD003', customerId: 'CUST002', cardNumber: '4532987654321098',
      maskedPan: '4532-****-****-1098', cardHolderName: 'SALMA CHRAIBI', cardType: 'PHYSICAL',
      cardProduct: 'VISA_DEBIT', status: 'ACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '11/26', activationDate: '2024-02-25T10:00:00Z', cvv: '789',
      accountNumber: 'MA64011519000002345678901', accountIban: 'MA64011519000002345678901',
      accountHolder: 'Salma Chraibi', bankCode: '40002', balance: 75000.00, currency: 'MAD'
    });

    insertCard.run({
      cardId: 'CARD004', customerId: 'CUST002', cardNumber: '5425345678901234',
      maskedPan: '5425-****-****-1234', cardHolderName: 'SALMA CHRAIBI', cardType: 'PHYSICAL',
      cardProduct: 'MASTERCARD_DEBIT', status: 'BLOCKED', isBlocked: 1,
      blockType: 'TEMPORARY', blockReason: 'Customer request - lost card', isContactless: 0,
      expiryDate: '06/24', activationDate: '2023-06-15T10:00:00Z', cvv: '012',
      accountNumber: 'MA64011519000002345678901', accountIban: 'MA64011519000002345678901',
      accountHolder: 'Salma Chraibi', bankCode: '40002', balance: 0.00, currency: 'MAD'
    });

    insertCard.run({
      cardId: 'CARD005', customerId: 'CUST003', cardNumber: '4532456789012345',
      maskedPan: '4532-****-****-2345', cardHolderName: 'YOUSSEF MANSOURI', cardType: 'PHYSICAL',
      cardProduct: 'VISA_DEBIT', status: 'INACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '09/27', activationDate: '2024-03-15T10:00:00Z', cvv: '345',
      accountNumber: 'MA64011519000003456789012', accountIban: 'MA64011519000003456789012',
      accountHolder: 'Youssef Mansouri', bankCode: '50003', balance: 22000.00, currency: 'MAD'
    });

    // CARD006 — INACTIVE, 0 balance (used for delete tests)
    insertCard.run({
      cardId: 'CARD006', customerId: 'CUST001', cardNumber: '4532567891234567',
      maskedPan: '4532-****-****-4567', cardHolderName: 'AMINE BENALI', cardType: 'VIRTUAL',
      cardProduct: 'VISA_DEBIT', status: 'INACTIVE', isBlocked: 0,
      blockType: null, blockReason: null, isContactless: 1,
      expiryDate: '12/28', activationDate: null, cvv: '678',
      accountNumber: 'MA64011519000001234567890', accountIban: 'MA64011519000001234567890',
      accountHolder: 'Amine Benali', bankCode: '30001', balance: 0.00, currency: 'MAD'
    });

    // ── Transactions (all in MAD, amounts × 10) ────────────────────────────────
    const txns = [
      // ── CARD001 / CUST001 — January 2024 ──────────────────────────────────
      {
        transactionId: 'TXN001', cardId: 'CARD001', customerId: 'CUST001',
        amount: 895.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-01-05T10:30:00Z', postingDate: '2024-01-06T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240105-00001', fee: 0.00, balanceAfter: 49105.00
      },
      {
        transactionId: 'TXN002', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-01-10T08:00:00Z', postingDate: '2024-01-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20240110-00002', fee: 0.00, balanceAfter: 48945.10
      },
      {
        transactionId: 'TXN003', cardId: 'CARD001', customerId: 'CUST001',
        amount: 450.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Dinner - Café Atlas',
        merchant: JSON.stringify({ name: 'Café Atlas', country: 'MA', mcc: '5812' }),
        transactionDate: '2024-01-15T20:15:00Z', postingDate: '2024-01-16T00:00:00Z',
        category: 'DINING', reference: 'CAF-20240115-00003', fee: 0.00, balanceAfter: 48495.10
      },
      {
        transactionId: 'TXN004', cardId: 'CARD001', customerId: 'CUST001',
        amount: 276.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Tramway Monthly Pass',
        merchant: JSON.stringify({ name: 'Casa Tramway', country: 'MA', mcc: '4111' }),
        transactionDate: '2024-01-20T07:45:00Z', postingDate: '2024-01-20T00:00:00Z',
        category: 'TRANSPORT', reference: 'TRM-20240120-00004', fee: 0.00, balanceAfter: 48219.10
      },
      {
        transactionId: 'TXN005', cardId: 'CARD001', customerId: 'CUST001',
        amount: 950.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electricity Bill - ONEE',
        merchant: JSON.stringify({ name: 'ONEE Maroc', country: 'MA', mcc: '4900' }),
        transactionDate: '2024-01-25T14:00:00Z', postingDate: '2024-01-25T00:00:00Z',
        category: 'BILLS', reference: 'ONE-20240125-00005', fee: 0.00, balanceAfter: 47269.10
      },
      // ── CARD001 / CUST001 — February 2024 ─────────────────────────────────
      {
        transactionId: 'TXN006', cardId: 'CARD001', customerId: 'CUST001',
        amount: 679.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Online Purchase - Amazon',
        merchant: JSON.stringify({ name: 'Amazon', country: 'DE', mcc: '5999' }),
        transactionDate: '2024-02-03T16:20:00Z', postingDate: '2024-02-04T00:00:00Z',
        category: 'SHOPPING', reference: 'AMZ-20240203-00006', fee: 0.00, balanceAfter: 46589.20
      },
      {
        transactionId: 'TXN007', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-02-10T08:00:00Z', postingDate: '2024-02-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20240210-00007', fee: 0.00, balanceAfter: 46429.30
      },
      {
        transactionId: 'TXN008', cardId: 'CARD001', customerId: 'CUST001',
        amount: 325.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Sushi Dinner',
        merchant: JSON.stringify({ name: 'Sushi Shop', country: 'MA', mcc: '5812' }),
        transactionDate: '2024-02-14T19:30:00Z', postingDate: '2024-02-15T00:00:00Z',
        category: 'DINING', reference: 'SSH-20240214-00008', fee: 0.00, balanceAfter: 46104.30
      },
      {
        transactionId: 'TXN009', cardId: 'CARD001', customerId: 'CUST001',
        amount: 1123.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-02-18T11:45:00Z', postingDate: '2024-02-19T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240218-00009', fee: 0.00, balanceAfter: 44981.30
      },
      {
        transactionId: 'TXN010', cardId: 'CARD001', customerId: 'CUST001',
        amount: 289.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Pharmacy',
        merchant: JSON.stringify({ name: 'Pharmacie Centrale', country: 'MA', mcc: '5912' }),
        transactionDate: '2024-02-24T09:15:00Z', postingDate: '2024-02-24T00:00:00Z',
        category: 'HEALTH', reference: 'PHC-20240224-00010', fee: 0.00, balanceAfter: 44692.30
      },
      // ── CARD001 / CUST001 — March 2024 ────────────────────────────────────
      {
        transactionId: 'TXN011', cardId: 'CARD001', customerId: 'CUST001',
        amount: 782.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-03-02T10:00:00Z', postingDate: '2024-03-03T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240302-00011', fee: 0.00, balanceAfter: 43910.30
      },
      {
        transactionId: 'TXN012', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-03-10T08:00:00Z', postingDate: '2024-03-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20240310-00012', fee: 0.00, balanceAfter: 43750.40
      },
      {
        transactionId: 'TXN013', cardId: 'CARD001', customerId: 'CUST001',
        amount: 185.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Uber Ride',
        merchant: JSON.stringify({ name: 'Uber Maroc', country: 'MA', mcc: '4121' }),
        transactionDate: '2024-03-14T22:10:00Z', postingDate: '2024-03-15T00:00:00Z',
        category: 'TRANSPORT', reference: 'UBR-20240314-00013', fee: 0.00, balanceAfter: 43565.40
      },
      {
        transactionId: 'TXN014', cardId: 'CARD001', customerId: 'CUST001',
        amount: 499.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Phone & Internet - Orange Maroc',
        merchant: JSON.stringify({ name: 'Orange Maroc', country: 'MA', mcc: '4813' }),
        transactionDate: '2024-03-20T09:00:00Z', postingDate: '2024-03-20T00:00:00Z',
        category: 'BILLS', reference: 'ORG-20240320-00014', fee: 0.00, balanceAfter: 43065.50
      },
      {
        transactionId: 'TXN015', cardId: 'CARD001', customerId: 'CUST001',
        amount: 899.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Clothing - Zara',
        merchant: JSON.stringify({ name: 'Zara', country: 'MA', mcc: '5651' }),
        transactionDate: '2024-03-28T15:30:00Z', postingDate: '2024-03-29T00:00:00Z',
        category: 'SHOPPING', reference: 'ZRA-20240328-00015', fee: 0.00, balanceAfter: 42166.50
      },
      // ── CARD001 / CUST001 — April 2024 ────────────────────────────────────
      {
        transactionId: 'TXN016', cardId: 'CARD001', customerId: 'CUST001',
        amount: 954.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-04-05T10:30:00Z', postingDate: '2024-04-06T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240405-00016', fee: 0.00, balanceAfter: 41212.50
      },
      {
        transactionId: 'TXN017', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-04-10T08:00:00Z', postingDate: '2024-04-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20240410-00017', fee: 0.00, balanceAfter: 41052.60
      },
      {
        transactionId: 'TXN018', cardId: 'CARD001', customerId: 'CUST001',
        amount: 675.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Dinner - Restaurant Dar Zitoun',
        merchant: JSON.stringify({ name: 'Restaurant Dar Zitoun', country: 'MA', mcc: '5812' }),
        transactionDate: '2024-04-15T20:00:00Z', postingDate: '2024-04-16T00:00:00Z',
        category: 'DINING', reference: 'DRZ-20240415-00018', fee: 0.00, balanceAfter: 40377.60
      },
      {
        transactionId: 'TXN019', cardId: 'CARD001', customerId: 'CUST001',
        amount: 870.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electricity Bill - ONEE',
        merchant: JSON.stringify({ name: 'ONEE Maroc', country: 'MA', mcc: '4900' }),
        transactionDate: '2024-04-18T14:00:00Z', postingDate: '2024-04-18T00:00:00Z',
        category: 'BILLS', reference: 'ONE-20240418-00019', fee: 0.00, balanceAfter: 39507.60
      },
      {
        transactionId: 'TXN020', cardId: 'CARD001', customerId: 'CUST001',
        amount: 220.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Cinema Tickets - Megarama',
        merchant: JSON.stringify({ name: 'Megarama Casablanca', country: 'MA', mcc: '7832' }),
        transactionDate: '2024-04-22T19:30:00Z', postingDate: '2024-04-23T00:00:00Z',
        category: 'ENTERTAINMENT', reference: 'MGR-20240422-00020', fee: 0.00, balanceAfter: 39287.60
      },
      // ── CARD003 / CUST002 ──────────────────────────────────────────────────
      {
        transactionId: 'TXN021', cardId: 'CARD003', customerId: 'CUST002',
        amount: 999.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Online Clothing - Zara',
        merchant: JSON.stringify({ name: 'Zara Online', country: 'MA', mcc: '5651' }),
        transactionDate: '2024-04-21T20:15:00Z', postingDate: '2024-04-22T00:00:00Z',
        category: 'SHOPPING', reference: 'ZARA-20240421-00021', fee: 0.00, balanceAfter: 74000.10
      },
      {
        transactionId: 'TXN022', cardId: 'CARD003', customerId: 'CUST002',
        amount: 1200.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Gym Membership',
        merchant: JSON.stringify({ name: 'Fitness Park Maroc', country: 'MA', mcc: '7941' }),
        transactionDate: '2024-04-10T10:00:00Z', postingDate: '2024-04-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'FIT-20240410-00022', fee: 0.00, balanceAfter: 72800.10
      },
      {
        transactionId: 'TXN023', cardId: 'CARD003', customerId: 'CUST002',
        amount: 555.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Cinema Tickets',
        merchant: JSON.stringify({ name: 'Megarama Rabat', country: 'MA', mcc: '7832' }),
        transactionDate: '2024-04-08T19:00:00Z', postingDate: '2024-04-09T00:00:00Z',
        category: 'ENTERTAINMENT', reference: 'MGR-20240408-00023', fee: 0.00, balanceAfter: 72245.10
      },
      // ── CARD005 / CUST003 ──────────────────────────────────────────────────
      {
        transactionId: 'TXN024', cardId: 'CARD005', customerId: 'CUST003',
        amount: 2500.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Office Supplies',
        merchant: JSON.stringify({ name: 'Bureau Vallée Maroc', country: 'MA', mcc: '5111' }),
        transactionDate: '2024-04-20T11:45:00Z', postingDate: '2024-04-21T00:00:00Z',
        category: 'SHOPPING', reference: 'BVL-20240420-00024', fee: 0.00, balanceAfter: 19500.00
      },
      {
        transactionId: 'TXN025', cardId: 'CARD005', customerId: 'CUST003',
        amount: 650.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Fuel - Shell Maroc',
        merchant: JSON.stringify({ name: 'Shell Maroc', country: 'MA', mcc: '5541' }),
        transactionDate: '2024-04-17T16:20:00Z', postingDate: '2024-04-18T00:00:00Z',
        category: 'TRANSPORT', reference: 'SHL-20240417-00025', fee: 0.00, balanceAfter: 18850.00
      },
      // ── CARD001 / CUST001 — 2025 (Jan–Apr) ───────────────────────────────
      {
        transactionId: 'TXN026', cardId: 'CARD001', customerId: 'CUST001',
        amount: 923.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2025-01-07T10:00:00Z', postingDate: '2025-01-08T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20250107-00026', fee: 0.00, balanceAfter: 38364.60
      },
      {
        transactionId: 'TXN027', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2025-01-10T08:00:00Z', postingDate: '2025-01-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20250110-00027', fee: 0.00, balanceAfter: 38204.70
      },
      {
        transactionId: 'TXN028', cardId: 'CARD001', customerId: 'CUST001',
        amount: 550.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Dinner - Restaurant Al Baraka',
        merchant: JSON.stringify({ name: 'Restaurant Al Baraka', country: 'MA', mcc: '5812' }),
        transactionDate: '2025-02-14T20:00:00Z', postingDate: '2025-02-15T00:00:00Z',
        category: 'DINING', reference: 'ALB-20250214-00028', fee: 0.00, balanceAfter: 37654.70
      },
      {
        transactionId: 'TXN029', cardId: 'CARD001', customerId: 'CUST001',
        amount: 785.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Online Purchase - Amazon',
        merchant: JSON.stringify({ name: 'Amazon', country: 'DE', mcc: '5999' }),
        transactionDate: '2025-03-12T15:30:00Z', postingDate: '2025-03-13T00:00:00Z',
        category: 'SHOPPING', reference: 'AMZ-20250312-00029', fee: 0.00, balanceAfter: 36869.70
      },
      {
        transactionId: 'TXN030', cardId: 'CARD001', customerId: 'CUST001',
        amount: 890.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electricity Bill - ONEE',
        merchant: JSON.stringify({ name: 'ONEE Maroc', country: 'MA', mcc: '4900' }),
        transactionDate: '2025-04-18T14:00:00Z', postingDate: '2025-04-18T00:00:00Z',
        category: 'BILLS', reference: 'ONE-20250418-00030', fee: 0.00, balanceAfter: 35979.70
      },
      // ── CARD002 / CUST001 — 2024 ──────────────────────────────────────────
      {
        transactionId: 'TXN031', cardId: 'CARD002', customerId: 'CUST001',
        amount: 1990.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Apple Store - iPhone Case',
        merchant: JSON.stringify({ name: 'Apple Store', country: 'MA', mcc: '5732' }),
        transactionDate: '2024-02-15T14:00:00Z', postingDate: '2024-02-16T00:00:00Z',
        category: 'SHOPPING', reference: 'APL-20240215-00031', fee: 0.00, balanceAfter: 33010.00
      },
      {
        transactionId: 'TXN032', cardId: 'CARD002', customerId: 'CUST001',
        amount: 4500.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Royal Air Maroc Flight',
        merchant: JSON.stringify({ name: 'Royal Air Maroc', country: 'MA', mcc: '3001' }),
        transactionDate: '2024-03-22T09:00:00Z', postingDate: '2024-03-22T00:00:00Z',
        category: 'TRANSPORT', reference: 'RAM-20240322-00032', fee: 0.00, balanceAfter: 28510.00
      },
      {
        transactionId: 'TXN033', cardId: 'CARD002', customerId: 'CUST001',
        amount: 650.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Dinner - Sushi Ko',
        merchant: JSON.stringify({ name: 'Sushi Ko', country: 'MA', mcc: '5812' }),
        transactionDate: '2024-04-08T19:30:00Z', postingDate: '2024-04-09T00:00:00Z',
        category: 'DINING', reference: 'SKO-20240408-00033', fee: 0.00, balanceAfter: 27860.00
      },
      // ── CARD003 / CUST002 — 2024 (extra months) + 2025 ───────────────────
      {
        transactionId: 'TXN034', cardId: 'CARD003', customerId: 'CUST002',
        amount: 765.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-01-15T11:00:00Z', postingDate: '2024-01-16T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240115-00034', fee: 0.00, balanceAfter: 74235.00
      },
      {
        transactionId: 'TXN035', cardId: 'CARD003', customerId: 'CUST002',
        amount: 276.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Tramway Pass - Rabat Salé',
        merchant: JSON.stringify({ name: 'Tramway Rabat-Salé', country: 'MA', mcc: '4111' }),
        transactionDate: '2024-02-01T08:00:00Z', postingDate: '2024-02-01T00:00:00Z',
        category: 'TRANSPORT', reference: 'TRM-20240201-00035', fee: 0.00, balanceAfter: 73959.00
      },
      {
        transactionId: 'TXN036', cardId: 'CARD003', customerId: 'CUST002',
        amount: 450.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Pharmacy',
        merchant: JSON.stringify({ name: 'Pharmacie Centrale', country: 'MA', mcc: '5912' }),
        transactionDate: '2025-01-20T10:30:00Z', postingDate: '2025-01-21T00:00:00Z',
        category: 'HEALTH', reference: 'PHC-20250120-00036', fee: 0.00, balanceAfter: 73509.00
      },
      {
        transactionId: 'TXN037', cardId: 'CARD003', customerId: 'CUST002',
        amount: 420.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Café Maure',
        merchant: JSON.stringify({ name: 'Café Maure Rabat', country: 'MA', mcc: '5812' }),
        transactionDate: '2025-02-20T20:00:00Z', postingDate: '2025-02-21T00:00:00Z',
        category: 'DINING', reference: 'CMR-20250220-00037', fee: 0.00, balanceAfter: 73089.00
      },
      {
        transactionId: 'TXN038', cardId: 'CARD003', customerId: 'CUST002',
        amount: 899.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Clothing - H&M',
        merchant: JSON.stringify({ name: 'H&M Maroc', country: 'MA', mcc: '5651' }),
        transactionDate: '2025-03-10T14:00:00Z', postingDate: '2025-03-11T00:00:00Z',
        category: 'SHOPPING', reference: 'HNM-20250310-00038', fee: 0.00, balanceAfter: 72189.10
      },
      // ── CARD005 / CUST003 — 2024 (extra months) ───────────────────────────
      {
        transactionId: 'TXN039', cardId: 'CARD005', customerId: 'CUST003',
        amount: 650.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-01-18T10:00:00Z', postingDate: '2024-01-19T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240118-00039', fee: 0.00, balanceAfter: 21350.00
      },
      {
        transactionId: 'TXN040', cardId: 'CARD005', customerId: 'CUST003',
        amount: 499.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Phone Bill - Orange Maroc',
        merchant: JSON.stringify({ name: 'Orange Maroc', country: 'MA', mcc: '4813' }),
        transactionDate: '2024-02-20T09:00:00Z', postingDate: '2024-02-20T00:00:00Z',
        category: 'BILLS', reference: 'ORG-20240220-00040', fee: 0.00, balanceAfter: 20850.10
      },
      {
        transactionId: 'TXN041', cardId: 'CARD005', customerId: 'CUST003',
        amount: 1200.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electronics - Fnac Maroc',
        merchant: JSON.stringify({ name: 'Fnac Maroc', country: 'MA', mcc: '5732' }),
        transactionDate: '2024-03-15T16:00:00Z', postingDate: '2024-03-16T00:00:00Z',
        category: 'SHOPPING', reference: 'FNC-20240315-00041', fee: 0.00, balanceAfter: 19650.10
      },
      // ── CARD001 / CUST001 — May 2024 ──────────────────────────────────────
      {
        transactionId: 'TXN042', cardId: 'CARD001', customerId: 'CUST001',
        amount: 865.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-05-04T10:30:00Z', postingDate: '2024-05-05T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240504-00042', fee: 0.00, balanceAfter: 38422.60
      },
      {
        transactionId: 'TXN043', cardId: 'CARD001', customerId: 'CUST001',
        amount: 280.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: "McDonald's Maroc",
        merchant: JSON.stringify({ name: "McDonald's", country: 'MA', mcc: '5812' }),
        transactionDate: '2024-05-09T13:20:00Z', postingDate: '2024-05-10T00:00:00Z',
        category: 'DINING', reference: 'MCD-20240509-00043', fee: 0.00, balanceAfter: 38142.60
      },
      {
        transactionId: 'TXN044', cardId: 'CARD001', customerId: 'CUST001',
        amount: 399.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Phone Bill - Inwi',
        merchant: JSON.stringify({ name: 'Inwi', country: 'MA', mcc: '4813' }),
        transactionDate: '2024-05-15T09:00:00Z', postingDate: '2024-05-15T00:00:00Z',
        category: 'BILLS', reference: 'INW-20240515-00044', fee: 0.00, balanceAfter: 37742.70
      },
      {
        transactionId: 'TXN045', cardId: 'CARD001', customerId: 'CUST001',
        amount: 750.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Clothing - Zara',
        merchant: JSON.stringify({ name: 'Zara', country: 'MA', mcc: '5651' }),
        transactionDate: '2024-05-20T16:00:00Z', postingDate: '2024-05-21T00:00:00Z',
        category: 'SHOPPING', reference: 'ZRA-20240520-00045', fee: 0.00, balanceAfter: 36992.70
      },
      {
        transactionId: 'TXN046', cardId: 'CARD001', customerId: 'CUST001',
        amount: 600.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Fuel - Shell Maroc',
        merchant: JSON.stringify({ name: 'Shell Maroc', country: 'MA', mcc: '5541' }),
        transactionDate: '2024-05-26T17:45:00Z', postingDate: '2024-05-27T00:00:00Z',
        category: 'TRANSPORT', reference: 'SHL-20240526-00046', fee: 0.00, balanceAfter: 36392.70
      },
      // ── CARD001 / CUST001 — June 2024 ─────────────────────────────────────
      {
        transactionId: 'TXN047', cardId: 'CARD001', customerId: 'CUST001',
        amount: 934.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-06-03T11:00:00Z', postingDate: '2024-06-04T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240603-00047', fee: 0.00, balanceAfter: 35458.70
      },
      {
        transactionId: 'TXN048', cardId: 'CARD001', customerId: 'CUST001',
        amount: 920.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electricity - Nareva',
        merchant: JSON.stringify({ name: 'Nareva', country: 'MA', mcc: '4900' }),
        transactionDate: '2024-06-10T14:00:00Z', postingDate: '2024-06-10T00:00:00Z',
        category: 'BILLS', reference: 'NRV-20240610-00048', fee: 0.00, balanceAfter: 34538.70
      },
      {
        transactionId: 'TXN049', cardId: 'CARD001', customerId: 'CUST001',
        amount: 180.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Cinema - Megarama',
        merchant: JSON.stringify({ name: 'Megarama Casablanca', country: 'MA', mcc: '7832' }),
        transactionDate: '2024-06-15T20:00:00Z', postingDate: '2024-06-16T00:00:00Z',
        category: 'ENTERTAINMENT', reference: 'MGR-20240615-00049', fee: 0.00, balanceAfter: 34358.70
      },
      {
        transactionId: 'TXN050', cardId: 'CARD001', customerId: 'CUST001',
        amount: 345.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Pharmacy',
        merchant: JSON.stringify({ name: 'Pharmacie Centrale', country: 'MA', mcc: '5912' }),
        transactionDate: '2024-06-20T09:15:00Z', postingDate: '2024-06-20T00:00:00Z',
        category: 'HEALTH', reference: 'PHC-20240620-00050', fee: 0.00, balanceAfter: 34013.70
      },
      {
        transactionId: 'TXN051', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'iTunes Subscription',
        merchant: JSON.stringify({ name: 'Apple iTunes', country: 'US', mcc: '4899' }),
        transactionDate: '2024-06-25T08:00:00Z', postingDate: '2024-06-25T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'ITN-20240625-00051', fee: 0.00, balanceAfter: 33853.80
      },
      // ── CARD001 / CUST001 — July 2024 ─────────────────────────────────────
      {
        transactionId: 'TXN052', cardId: 'CARD001', customerId: 'CUST001',
        amount: 876.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-07-05T10:00:00Z', postingDate: '2024-07-06T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240705-00052', fee: 0.00, balanceAfter: 32977.80
      },
      {
        transactionId: 'TXN053', cardId: 'CARD001', customerId: 'CUST001',
        amount: 520.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Dinner - Café Atlas',
        merchant: JSON.stringify({ name: 'Café Atlas', country: 'MA', mcc: '5812' }),
        transactionDate: '2024-07-12T20:00:00Z', postingDate: '2024-07-13T00:00:00Z',
        category: 'DINING', reference: 'CAF-20240712-00053', fee: 0.00, balanceAfter: 32457.80
      },
      {
        transactionId: 'TXN054', cardId: 'CARD001', customerId: 'CUST001',
        amount: 210.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Uber Ride',
        merchant: JSON.stringify({ name: 'Uber Maroc', country: 'MA', mcc: '4121' }),
        transactionDate: '2024-07-18T22:00:00Z', postingDate: '2024-07-19T00:00:00Z',
        category: 'TRANSPORT', reference: 'UBR-20240718-00054', fee: 0.00, balanceAfter: 32247.80
      },
      {
        transactionId: 'TXN055', cardId: 'CARD001', customerId: 'CUST001',
        amount: 680.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Clothing - H&M',
        merchant: JSON.stringify({ name: 'H&M Maroc', country: 'MA', mcc: '5651' }),
        transactionDate: '2024-07-24T15:30:00Z', postingDate: '2024-07-25T00:00:00Z',
        category: 'SHOPPING', reference: 'HNM-20240724-00055', fee: 0.00, balanceAfter: 31567.80
      },
      {
        transactionId: 'TXN056', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-07-10T08:00:00Z', postingDate: '2024-07-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20240710-00056', fee: 0.00, balanceAfter: 31407.90
      },
      // ── CARD001 / CUST001 — August 2024 ───────────────────────────────────
      {
        transactionId: 'TXN057', cardId: 'CARD001', customerId: 'CUST001',
        amount: 1050.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-08-03T11:00:00Z', postingDate: '2024-08-04T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240803-00057', fee: 0.00, balanceAfter: 30357.90
      },
      {
        transactionId: 'TXN058', cardId: 'CARD001', customerId: 'CUST001',
        amount: 320.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: "McDonald's Maroc",
        merchant: JSON.stringify({ name: "McDonald's", country: 'MA', mcc: '5812' }),
        transactionDate: '2024-08-10T13:00:00Z', postingDate: '2024-08-11T00:00:00Z',
        category: 'DINING', reference: 'MCD-20240810-00058', fee: 0.00, balanceAfter: 30037.90
      },
      {
        transactionId: 'TXN059', cardId: 'CARD001', customerId: 'CUST001',
        amount: 580.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Fuel - Shell Maroc',
        merchant: JSON.stringify({ name: 'Shell Maroc', country: 'MA', mcc: '5541' }),
        transactionDate: '2024-08-17T16:00:00Z', postingDate: '2024-08-18T00:00:00Z',
        category: 'TRANSPORT', reference: 'SHL-20240817-00059', fee: 0.00, balanceAfter: 29457.90
      },
      {
        transactionId: 'TXN060', cardId: 'CARD001', customerId: 'CUST001',
        amount: 399.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Phone Bill - Inwi',
        merchant: JSON.stringify({ name: 'Inwi', country: 'MA', mcc: '4813' }),
        transactionDate: '2024-08-20T09:00:00Z', postingDate: '2024-08-20T00:00:00Z',
        category: 'BILLS', reference: 'INW-20240820-00060', fee: 0.00, balanceAfter: 29058.00
      },
      {
        transactionId: 'TXN061', cardId: 'CARD001', customerId: 'CUST001',
        amount: 1200.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electronics - Apple Store',
        merchant: JSON.stringify({ name: 'Apple Store', country: 'MA', mcc: '5732' }),
        transactionDate: '2024-08-28T15:00:00Z', postingDate: '2024-08-29T00:00:00Z',
        category: 'SHOPPING', reference: 'APL-20240828-00061', fee: 0.00, balanceAfter: 27858.00
      },
      // ── CARD001 / CUST001 — September 2024 ────────────────────────────────
      {
        transactionId: 'TXN062', cardId: 'CARD001', customerId: 'CUST001',
        amount: 790.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-09-05T10:30:00Z', postingDate: '2024-09-06T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240905-00062', fee: 0.00, balanceAfter: 27068.00
      },
      {
        transactionId: 'TXN063', cardId: 'CARD001', customerId: 'CUST001',
        amount: 650.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Dinner - Restaurant Al Fassia',
        merchant: JSON.stringify({ name: 'Restaurant Al Fassia', country: 'MA', mcc: '5812' }),
        transactionDate: '2024-09-12T20:00:00Z', postingDate: '2024-09-13T00:00:00Z',
        category: 'DINING', reference: 'ALF-20240912-00063', fee: 0.00, balanceAfter: 26418.00
      },
      {
        transactionId: 'TXN064', cardId: 'CARD001', customerId: 'CUST001',
        amount: 180.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Uber Ride',
        merchant: JSON.stringify({ name: 'Uber Maroc', country: 'MA', mcc: '4121' }),
        transactionDate: '2024-09-18T22:30:00Z', postingDate: '2024-09-19T00:00:00Z',
        category: 'TRANSPORT', reference: 'UBR-20240918-00064', fee: 0.00, balanceAfter: 26238.00
      },
      {
        transactionId: 'TXN065', cardId: 'CARD001', customerId: 'CUST001',
        amount: 290.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Pharmacy',
        merchant: JSON.stringify({ name: 'Pharmacie Centrale', country: 'MA', mcc: '5912' }),
        transactionDate: '2024-09-23T09:00:00Z', postingDate: '2024-09-23T00:00:00Z',
        category: 'HEALTH', reference: 'PHC-20240923-00065', fee: 0.00, balanceAfter: 25948.00
      },
      {
        transactionId: 'TXN066', cardId: 'CARD001', customerId: 'CUST001',
        amount: 220.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Cinema - Megarama',
        merchant: JSON.stringify({ name: 'Megarama Casablanca', country: 'MA', mcc: '7832' }),
        transactionDate: '2024-09-27T19:30:00Z', postingDate: '2024-09-28T00:00:00Z',
        category: 'ENTERTAINMENT', reference: 'MGR-20240927-00066', fee: 0.00, balanceAfter: 25728.00
      },
      // ── CARD001 / CUST001 — October 2024 ──────────────────────────────────
      {
        transactionId: 'TXN067', cardId: 'CARD001', customerId: 'CUST001',
        amount: 987.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-10-04T11:00:00Z', postingDate: '2024-10-05T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20241004-00067', fee: 0.00, balanceAfter: 24741.00
      },
      {
        transactionId: 'TXN068', cardId: 'CARD001', customerId: 'CUST001',
        amount: 875.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electricity - Nareva',
        merchant: JSON.stringify({ name: 'Nareva', country: 'MA', mcc: '4900' }),
        transactionDate: '2024-10-10T14:00:00Z', postingDate: '2024-10-10T00:00:00Z',
        category: 'BILLS', reference: 'NRV-20241010-00068', fee: 0.00, balanceAfter: 23866.00
      },
      {
        transactionId: 'TXN069', cardId: 'CARD001', customerId: 'CUST001',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-10-10T08:00:00Z', postingDate: '2024-10-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20241010-00069', fee: 0.00, balanceAfter: 23706.10
      },
      {
        transactionId: 'TXN070', cardId: 'CARD001', customerId: 'CUST001',
        amount: 850.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Clothing - Zara',
        merchant: JSON.stringify({ name: 'Zara', country: 'MA', mcc: '5651' }),
        transactionDate: '2024-10-18T15:00:00Z', postingDate: '2024-10-19T00:00:00Z',
        category: 'SHOPPING', reference: 'ZRA-20241018-00070', fee: 0.00, balanceAfter: 22856.10
      },
      {
        transactionId: 'TXN071', cardId: 'CARD001', customerId: 'CUST001',
        amount: 350.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: "McDonald's Maroc",
        merchant: JSON.stringify({ name: "McDonald's", country: 'MA', mcc: '5812' }),
        transactionDate: '2024-10-25T13:00:00Z', postingDate: '2024-10-26T00:00:00Z',
        category: 'DINING', reference: 'MCD-20241025-00071', fee: 0.00, balanceAfter: 22506.10
      },
      // ── CARD003 / CUST002 — extra months 2024 ─────────────────────────────
      {
        transactionId: 'TXN072', cardId: 'CARD003', customerId: 'CUST002',
        amount: 820.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Carrefour Maroc',
        merchant: JSON.stringify({ name: 'Carrefour Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-03-08T10:00:00Z', postingDate: '2024-03-09T00:00:00Z',
        category: 'GROCERIES', reference: 'CAR-20240308-00072', fee: 0.00, balanceAfter: 71369.00
      },
      {
        transactionId: 'TXN073', cardId: 'CARD003', customerId: 'CUST002',
        amount: 159.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Netflix Subscription',
        merchant: JSON.stringify({ name: 'Netflix', country: 'US', mcc: '4899' }),
        transactionDate: '2024-04-10T08:00:00Z', postingDate: '2024-04-10T00:00:00Z',
        category: 'SUBSCRIPTIONS', reference: 'NFX-20240410-00073', fee: 0.00, balanceAfter: 71209.10
      },
      {
        transactionId: 'TXN074', cardId: 'CARD003', customerId: 'CUST002',
        amount: 310.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: "McDonald's",
        merchant: JSON.stringify({ name: "McDonald's", country: 'MA', mcc: '5812' }),
        transactionDate: '2024-05-14T13:00:00Z', postingDate: '2024-05-15T00:00:00Z',
        category: 'DINING', reference: 'MCD-20240514-00074', fee: 0.00, balanceAfter: 70899.10
      },
      {
        transactionId: 'TXN075', cardId: 'CARD003', customerId: 'CUST002',
        amount: 550.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Fuel - Shell Maroc',
        merchant: JSON.stringify({ name: 'Shell Maroc', country: 'MA', mcc: '5541' }),
        transactionDate: '2024-06-20T17:00:00Z', postingDate: '2024-06-21T00:00:00Z',
        category: 'TRANSPORT', reference: 'SHL-20240620-00075', fee: 0.00, balanceAfter: 70349.10
      },
      {
        transactionId: 'TXN076', cardId: 'CARD003', customerId: 'CUST002',
        amount: 280.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Pharmacy',
        merchant: JSON.stringify({ name: 'Pharmacie Centrale', country: 'MA', mcc: '5912' }),
        transactionDate: '2024-07-15T09:30:00Z', postingDate: '2024-07-16T00:00:00Z',
        category: 'HEALTH', reference: 'PHC-20240715-00076', fee: 0.00, balanceAfter: 70069.10
      },
      {
        transactionId: 'TXN077', cardId: 'CARD003', customerId: 'CUST002',
        amount: 910.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-08-08T11:00:00Z', postingDate: '2024-08-09T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240808-00077', fee: 0.00, balanceAfter: 69159.10
      },
      {
        transactionId: 'TXN078', cardId: 'CARD003', customerId: 'CUST002',
        amount: 399.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Phone Bill - Inwi',
        merchant: JSON.stringify({ name: 'Inwi', country: 'MA', mcc: '4813' }),
        transactionDate: '2024-09-15T09:00:00Z', postingDate: '2024-09-15T00:00:00Z',
        category: 'BILLS', reference: 'INW-20240915-00078', fee: 0.00, balanceAfter: 68759.20
      },
      {
        transactionId: 'TXN079', cardId: 'CARD003', customerId: 'CUST002',
        amount: 720.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Clothing - Zara',
        merchant: JSON.stringify({ name: 'Zara Online', country: 'MA', mcc: '5651' }),
        transactionDate: '2024-10-22T14:00:00Z', postingDate: '2024-10-23T00:00:00Z',
        category: 'SHOPPING', reference: 'ZRA-20241022-00079', fee: 0.00, balanceAfter: 68039.20
      },
      {
        transactionId: 'TXN080', cardId: 'CARD003', customerId: 'CUST002',
        amount: 190.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Cinema - Megarama',
        merchant: JSON.stringify({ name: 'Megarama Rabat', country: 'MA', mcc: '7832' }),
        transactionDate: '2024-11-09T19:00:00Z', postingDate: '2024-11-10T00:00:00Z',
        category: 'ENTERTAINMENT', reference: 'MGR-20241109-00080', fee: 0.00, balanceAfter: 67849.20
      },
      {
        transactionId: 'TXN081', cardId: 'CARD003', customerId: 'CUST002',
        amount: 950.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Electronics - Apple Store',
        merchant: JSON.stringify({ name: 'Apple Store', country: 'MA', mcc: '5732' }),
        transactionDate: '2024-12-15T15:00:00Z', postingDate: '2024-12-16T00:00:00Z',
        category: 'SHOPPING', reference: 'APL-20241215-00081', fee: 0.00, balanceAfter: 66899.20
      },
      // ── CARD005 / CUST003 — extra months 2024 ─────────────────────────────
      {
        transactionId: 'TXN082', cardId: 'CARD005', customerId: 'CUST003',
        amount: 730.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Groceries - Marjane',
        merchant: JSON.stringify({ name: 'Marjane Maroc', country: 'MA', mcc: '5411' }),
        transactionDate: '2024-04-12T10:00:00Z', postingDate: '2024-04-13T00:00:00Z',
        category: 'GROCERIES', reference: 'MRJ-20240412-00082', fee: 0.00, balanceAfter: 18770.00
      },
      {
        transactionId: 'TXN083', cardId: 'CARD005', customerId: 'CUST003',
        amount: 499.90, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Phone Bill - Orange Maroc',
        merchant: JSON.stringify({ name: 'Orange Maroc', country: 'MA', mcc: '4813' }),
        transactionDate: '2024-05-20T09:00:00Z', postingDate: '2024-05-20T00:00:00Z',
        category: 'BILLS', reference: 'ORG-20240520-00083', fee: 0.00, balanceAfter: 18270.10
      },
      {
        transactionId: 'TXN084', cardId: 'CARD005', customerId: 'CUST003',
        amount: 290.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: "McDonald's Maroc",
        merchant: JSON.stringify({ name: "McDonald's", country: 'MA', mcc: '5812' }),
        transactionDate: '2024-06-18T13:00:00Z', postingDate: '2024-06-19T00:00:00Z',
        category: 'DINING', reference: 'MCD-20240618-00084', fee: 0.00, balanceAfter: 17980.10
      },
      {
        transactionId: 'TXN085', cardId: 'CARD005', customerId: 'CUST003',
        amount: 620.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Fuel - Shell Maroc',
        merchant: JSON.stringify({ name: 'Shell Maroc', country: 'MA', mcc: '5541' }),
        transactionDate: '2024-07-25T17:00:00Z', postingDate: '2024-07-26T00:00:00Z',
        category: 'TRANSPORT', reference: 'SHL-20240725-00085', fee: 0.00, balanceAfter: 17360.10
      },
      {
        transactionId: 'TXN086', cardId: 'CARD005', customerId: 'CUST003',
        amount: 315.00, currency: 'MAD', type: 'DEBIT', status: 'COMPLETED',
        description: 'Pharmacy',
        merchant: JSON.stringify({ name: 'Pharmacie Centrale', country: 'MA', mcc: '5912' }),
        transactionDate: '2024-08-14T10:00:00Z', postingDate: '2024-08-15T00:00:00Z',
        category: 'HEALTH', reference: 'PHC-20240814-00086', fee: 0.00, balanceAfter: 17045.10
      }
    ];

    for (const t of txns) insertTransaction.run(t);
  });

  seed();
}

module.exports = db;
