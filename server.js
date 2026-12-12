/**
 * User Management API - Main Server File
 *
 * This file sets up the Express application, middleware, routes,
 * and starts the server.
 */

const express = require('express');
const path = require('path');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Use the PORT from environment variables if provided, otherwise default to 3000.
const PORT = process.env.PORT || 3000;

// -----------------------------
// Middleware
// -----------------------------

// Enable CORS so the API can be accessed from different origins if needed.
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests sent by browsers.
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

// Parse incoming JSON request bodies.
app.use(express.json());

// Serve the frontend dashboard files from the "public" folder.
app.use(express.static(path.join(__dirname, 'public')));

// -----------------------------
// Routes
// -----------------------------

// Health check route (helpful for quick testing).
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User Management API is running.'
  });
});

// User-related API routes.
app.use('/api/users', userRoutes);

// Handle unknown API routes with a clear 404 response.
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.'
  });
});

// Serve the dashboard for the root URL.
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Centralized error-handling middleware (must be last).
app.use(errorHandler);

// -----------------------------
// Start Server
// -----------------------------
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

module.exports = app;
