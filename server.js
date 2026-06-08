const express = require("express");
const cors = require("cors");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth.routes');
app.use('/auth', authRoutes);

const customersRoutes = require('./routes/customers.routes');
app.use('/customers', customersRoutes);

const cardsRoutes = require('./routes/cards.routes');
app.use('/cards', cardsRoutes);

const transactionsRoutes = require('./routes/transactions.routes');
app.use('/transactions', transactionsRoutes);

const adminRoutes = require('./routes/admin.routes');
app.use('/admin', adminRoutes);

// Health check route
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "e-Banking API is running" });
});

// Root route
app.get("/", (req, res) => {
  res.json({ message: "e-Banking API is operational", version: "1.0.0" });
});

// 404 handler — must be after all routes; returns JSON not HTML
app.use((req, res) => {
  res.status(404).json({ status: 'ERROR', message: `Route ${req.method} ${req.path} not found` });
});

// Global error handler — catches any unhandled error thrown in a route handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  const status = err.status || err.statusCode || 500;
  const message = (err.expose && err.message) ? err.message : 'Internal server error';
  res.status(status).json({ status: 'ERROR', message });
});

// Error handling
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Health check: http://localhost:${PORT}/health`);
});

// Handle server errors
server.on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});