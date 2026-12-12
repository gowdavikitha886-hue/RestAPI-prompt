/**
 * User Routes
 *
 * Defines the REST API endpoints for user CRUD operations.
 */

const express = require('express');
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const router = express.Router();

// GET /api/users - Retrieve all users
router.get('/', getAllUsers);

// GET /api/users/:id - Retrieve a single user by ID
router.get('/:id', getUserById);

// POST /api/users - Create a new user
router.post('/', createUser);

// PUT /api/users/:id - Update an existing user
router.put('/:id', updateUser);

// DELETE /api/users/:id - Delete a user
router.delete('/:id', deleteUser);

module.exports = router;
