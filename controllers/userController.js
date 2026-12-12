/**
 * User Controller
 *
 * Contains the business logic for user CRUD operations.
 * User data is stored in a JSON file for simple persistence.
 */

const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'users.json');

/**
 * Read users from the JSON data file.
 * If the file does not exist or is invalid, return an empty array.
 */
async function readUsers() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    const users = JSON.parse(data);
    return Array.isArray(users) ? users : [];
  } catch (error) {
    // If the file is missing, create it with an empty array.
    if (error.code === 'ENOENT') {
      await fs.writeFile(DATA_FILE, '[]', 'utf8');
      return [];
    }

    // If JSON is corrupted, treat as a server-side data issue.
    if (error instanceof SyntaxError) {
      const dataError = new Error('User data file is corrupted. Please fix data/users.json.');
      dataError.statusCode = 500;
      throw dataError;
    }

    throw error;
  }
}

/**
 * Write the users array back to the JSON data file.
 */
async function writeUsers(users) {
  await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), 'utf8');
}

/**
 * Validate user input for create/update operations.
 * Returns an object with sanitized values and a list of validation errors.
 */
function validateUserInput({ name, email, age }, { partial = false } = {}) {
  const errors = [];
  const sanitized = {};

  // Name validation
  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      errors.push('Name is required and must be a non-empty string.');
    } else {
      sanitized.name = name.trim();
    }
  }

  // Email validation
  if (!partial || email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof email !== 'string' || email.trim() === '') {
      errors.push('Email is required.');
    } else if (!emailRegex.test(email.trim())) {
      errors.push('Email must be a valid email address.');
    } else {
      sanitized.email = email.trim().toLowerCase();
    }
  }

  // Age validation
  if (!partial || age !== undefined) {
    const numericAge = Number(age);
    if (age === undefined || age === null || age === '' || Number.isNaN(numericAge)) {
      errors.push('Age is required and must be a number.');
    } else if (!Number.isInteger(numericAge) || numericAge <= 0) {
      errors.push('Age must be a positive whole number.');
    } else {
      sanitized.age = numericAge;
    }
  }

  return { sanitized, errors };
}

/**
 * Helper to parse and validate an ID parameter.
 */
function parseId(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

/**
 * Generate a new unique numeric ID.
 */
function generateId(users) {
  const maxId = users.reduce((max, user) => Math.max(max, Number(user.id) || 0), 0);
  return maxId + 1;
}

/**
 * GET /api/users
 * Retrieve all users.
 */
async function getAllUsers(req, res, next) {
  try {
    const users = await readUsers();
    return res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/users/:id
 * Retrieve a single user by ID.
 */
async function getUserById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID. ID must be a positive integer.'
      });
    }

    const users = await readUsers();
    const user = users.find((u) => u.id === id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with ID ${id} not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/users
 * Create a new user.
 */
async function createUser(req, res, next) {
  try {
    const { sanitized, errors } = validateUserInput(req.body || {});

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors
      });
    }

    const users = await readUsers();

    // Prevent duplicate email addresses (case-insensitive).
    const emailExists = users.some((user) => user.email.toLowerCase() === sanitized.email);
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists.'
      });
    }

    const newUser = {
      id: generateId(users),
      name: sanitized.name,
      email: sanitized.email,
      age: sanitized.age,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    users.push(newUser);
    await writeUsers(users);

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: newUser
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/users/:id
 * Update an existing user.
 */
async function updateUser(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID. ID must be a positive integer.'
      });
    }

    const { sanitized, errors } = validateUserInput(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors
      });
    }

    const users = await readUsers();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: `User with ID ${id} not found.`
      });
    }

    // Prevent duplicate email addresses (excluding the current user).
    const emailExists = users.some(
      (user) => user.id !== id && user.email.toLowerCase() === sanitized.email
    );
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists.'
      });
    }

    const updatedUser = {
      ...users[index],
      name: sanitized.name,
      email: sanitized.email,
      age: sanitized.age,
      updatedAt: new Date().toISOString()
    };

    users[index] = updatedUser;
    await writeUsers(users);

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/users/:id
 * Delete a user by ID.
 */
async function deleteUser(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID. ID must be a positive integer.'
      });
    }

    const users = await readUsers();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: `User with ID ${id} not found.`
      });
    }

    const deletedUser = users[index];
    users.splice(index, 1);
    await writeUsers(users);

    return res.status(200).json({
      success: true,
      message: `User '${deletedUser.name}' deleted successfully.`,
      data: deletedUser
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
