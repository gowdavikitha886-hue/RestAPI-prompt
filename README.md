<<<<<<< HEAD
# User Management API (REST + Dashboard)

A complete, beginner-friendly **User Management System** built with **Node.js** and **Express.js**.  
It provides a RESTful API for CRUD operations (Create, Read, Update, Delete) and includes a modern, responsive frontend dashboard that connects directly to the API.

---

## Features

### Backend (REST API)
- Create, read, update, and delete users
- JSON-based request/response format
- Input validation (name, email, age)
- Duplicate email prevention
- Proper HTTP status codes (`200`, `201`, `400`, `404`, `500`)
- Clear JSON error messages
- Persistent file-based storage (`data/users.json`)
- CORS enabled for API access
- Centralized error handling

### Frontend Dashboard
- Modern, responsive UI (HTML, CSS, JavaScript)
- Add user form with validation feedback
- View all users in a table
- Edit existing users
- Delete users with confirmation modal
- Search users by name or email
- Total registered users count
- Success/error notifications
- API connection status indicator

---

## Tech Stack

- **Node.js** – JavaScript runtime
- **Express.js** – Backend framework
- **JavaScript** – Programming language
- **JSON** – Data exchange and storage format
- **Postman** – API testing
- **HTML/CSS/Vanilla JS** – Frontend dashboard

---

## Project Structure

```text
user-management-api/
├── server.js                 # Express app entry point
├── package.json              # Project metadata and scripts
├── .gitignore                # Ignored files/folders
├── README.md                 # Project documentation
├── data/
│   └── users.json            # Persistent user data storage
├── routes/
│   └── userRoutes.js         # API route definitions
├── controllers/
│   └── userController.js     # CRUD logic and validation
├── middleware/
│   └── errorHandler.js       # Centralized error handling
└── public/
    ├── index.html            # Dashboard UI
    ├── style.css             # Dashboard styles
    └── script.js             # Frontend API integration
```

> Note: If your folder is named differently (for example, `restAPI task 4`), the app will still work the same as long as the files inside match this structure.

---

## Prerequisites

Before running this project, make sure you have:

- **Node.js** (v18 or later recommended; includes npm)
- **VS Code** (recommended)
- **Postman** (for API testing)

### Check your installation (Windows PowerShell / Command Prompt)

```bash
node -v
npm -v
```

If these commands are not recognized, install Node.js from: https://nodejs.org/

---

## Installation & Setup (Windows + VS Code)

1. **Open the project folder in VS Code**
   - Open VS Code
   - Click `File > Open Folder...`
   - Select the project folder

2. **Open a terminal in VS Code**
   - Press `` Ctrl + ` `` (backtick) or go to `Terminal > New Terminal`

3. **Install dependencies**

```bash
npm install
```

4. **Start the server**

```bash
npm start
```

5. **Open the app in your browser**

```text
http://localhost:3000
```

You should see the **User Management Dashboard**.

---

## Environment Variables (Optional)

The server supports a `PORT` environment variable.

- Default: `3000`
- Example (PowerShell):

```powershell
$env:PORT=5000; npm start
```

Then open:

```text
http://localhost:5000
```

---

## API Base URL

```text
http://localhost:3000/api/users
```

Health check endpoint:

```text
GET http://localhost:3000/api/health
```

---

## API Endpoints

| Method | Endpoint | Description | Success Status |
|--------|----------|-------------|----------------|
| POST   | `/api/users` | Create a new user | `201` |
| GET    | `/api/users` | Get all users | `200` |
| GET    | `/api/users/:id` | Get a user by ID | `200` |
| PUT    | `/api/users/:id` | Update a user by ID | `200` |
| DELETE | `/api/users/:id` | Delete a user by ID | `200` |

---

## Data Model (User)

Each user record contains:

```json
{
  "id": 1,
  "name": "Jane Doe",
  "email": "jane@example.com",
  "age": 28,
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

- `id` is generated automatically by the server
- `createdAt` and `updatedAt` are managed by the server

---

## Validation Rules

- `name` is required and must not be empty
- `email` is required and must be a valid email format
- `age` is required and must be a positive whole number
- Duplicate email addresses are not allowed (case-insensitive)
- Invalid IDs return a `400` error
- Non-existent users return a `404` error

---

## Postman Testing Guide

### 1) Start the server
Run:

```bash
npm start
```

Make sure the API is running at `http://localhost:3000`.

### 2) Create a Postman collection (recommended)
Create a collection named **User Management API** and add the requests below.

---

## Sample Requests & Responses

## 1. Create User (POST)

**Request**
- Method: `POST`
- URL: `http://localhost:3000/api/users`
- Headers: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "age": 28
}
```

**Success Response (201)**

```json
{
  "success": true,
  "message": "User created successfully.",
  "data": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "age": 28,
    "createdAt": "2026-12-12T10:00:00.000Z",
    "updatedAt": "2026-12-12T10:00:00.000Z"
  }
}
```

**Validation Error Example (400)**

Request body:

```json
{
  "name": "",
  "email": "invalid-email",
  "age": -5
}
```

Response:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    "Name is required and must be a non-empty string.",
    "Email must be a valid email address.",
    "Age must be a positive whole number."
  ]
}
```

---

## 2. Get All Users (GET)

**Request**
- Method: `GET`
- URL: `http://localhost:3000/api/users`

**Success Response (200)**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "age": 28,
      "createdAt": "2026-12-12T10:00:00.000Z",
      "updatedAt": "2026-12-12T10:00:00.000Z"
    },
    {
      "id": 2,
      "name": "John Smith",
      "email": "john.smith@example.com",
      "age": 34,
      "createdAt": "2026-12-12T10:05:00.000Z",
      "updatedAt": "2026-12-12T10:05:00.000Z"
    }
  ]
}
```

---

## 3. Get User by ID (GET)

**Request**
- Method: `GET`
- URL: `http://localhost:3000/api/users/1`

**Success Response (200)**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "age": 28,
    "createdAt": "2026-12-12T10:00:00.000Z",
    "updatedAt": "2026-12-12T10:00:00.000Z"
  }
}
```

**Not Found Example (404)**

Request:
- `GET http://localhost:3000/api/users/999`

Response:

```json
{
  "success": false,
  "message": "User with ID 999 not found."
}
```

**Invalid ID Example (400)**

Request:
- `GET http://localhost:3000/api/users/abc`

Response:

```json
{
  "success": false,
  "message": "Invalid user ID. ID must be a positive integer."
}
```

---

## 4. Update User (PUT)

**Request**
- Method: `PUT`
- URL: `http://localhost:3000/api/users/1`
- Headers: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "name": "Jane A. Doe",
  "email": "jane.doe@example.com",
  "age": 29
}
```

**Success Response (200)**

```json
{
  "success": true,
  "message": "User updated successfully.",
  "data": {
    "id": 1,
    "name": "Jane A. Doe",
    "email": "jane.doe@example.com",
    "age": 29,
    "createdAt": "2026-12-12T10:00:00.000Z",
    "updatedAt": "2026-12-12T10:15:00.000Z"
  }
}
```

**Duplicate Email Example (400)**

If another user already uses the email:

```json
{
  "success": false,
  "message": "A user with this email already exists."
}
```

---

## 5. Delete User (DELETE)

**Request**
- Method: `DELETE`
- URL: `http://localhost:3000/api/users/1`

**Success Response (200)**

```json
{
  "success": true,
  "message": "User 'Jane A. Doe' deleted successfully.",
  "data": {
    "id": 1,
    "name": "Jane A. Doe",
    "email": "jane.doe@example.com",
    "age": 29,
    "createdAt": "2026-12-12T10:00:00.000Z",
    "updatedAt": "2026-12-12T10:15:00.000Z"
  }
}
```

**Not Found Example (404)**

```json
{
  "success": false,
  "message": "User with ID 1 not found."
}
```

---

## Postman Test Checklist (Required)

Test the following cases:

- [ ] `POST /api/users` with valid JSON body
- [ ] `GET /api/users` returns all users
- [ ] `GET /api/users/:id` returns a specific user
- [ ] `PUT /api/users/:id` updates a user
- [ ] `DELETE /api/users/:id` deletes a user
- [ ] Invalid input (empty name / invalid email / invalid age) returns `400`
- [ ] Duplicate email returns `400`
- [ ] Non-existent ID returns `404`
- [ ] Invalid ID (e.g., `abc`) returns `400`

---

## How the Frontend Connects to the Backend

The dashboard (in `public/`) uses the browser `fetch()` API to call the Express endpoints:

- `GET /api/users` to load and display users
- `POST /api/users` to create a user
- `PUT /api/users/:id` to update a user
- `DELETE /api/users/:id` to delete a user

Because the frontend is served by the same Express app, no extra frontend build step is required.

---

## Troubleshooting

### 1. `npm` or `node` is not recognized
**Cause:** Node.js is not installed or not added to PATH.  
**Fix:**
- Install Node.js from https://nodejs.org/
- Restart VS Code/terminal after installation
- Run `node -v` and `npm -v` to confirm

### 2. `npm install` fails
**Cause:** Network issue, permission issue, or corrupted npm cache.  
**Fix:**
- Check your internet connection
- Try running the terminal as a normal user (or Administrator if needed)
- Run:
  ```bash
  npm cache clean --force
  npm install
  ```

### 3. Port `3000` is already in use
**Cause:** Another app is using port 3000.  
**Fix (PowerShell):**
```powershell
$env:PORT=5001; npm start
```
Then open `http://localhost:5001`.

You can also stop the other process using port 3000.

### 4. Dashboard loads but users do not load / API shows offline
**Cause:** Server is not running or crashed.  
**Fix:**
- Make sure `npm start` is running in the terminal
- Check terminal logs for errors
- Confirm `http://localhost:3000/api/health` returns a success response

### 5. `Cannot POST/GET/PUT/DELETE /api/...` or 404 errors
**Cause:** Wrong endpoint URL or wrong HTTP method.  
**Fix:**
- Double-check the endpoint path and method
- Use the exact endpoints listed in this README

### 6. Changes not showing in browser
**Cause:** Browser cache or old page state.  
**Fix:**
- Hard refresh the page (`Ctrl + F5`)
- Restart the server and refresh

### 7. `Invalid JSON format in request body` (400)
**Cause:** Malformed JSON in Postman request body.  
**Fix:**
- In Postman, select `Body` -> `raw` -> `JSON`
- Ensure valid JSON syntax (double quotes, commas in correct places)

### 8. Data not saving
**Cause:** The app may not have write permission to `data/users.json`, or the file was deleted/corrupted.  
**Fix:**
- Make sure the `data/` folder exists
- Make sure `data/users.json` contains valid JSON (e.g. `[]`)
- Restart the server

### 9. PowerShell script execution issues (if using custom scripts)
This project does not require PowerShell scripts, but if your environment blocks scripts, run commands directly in the terminal (e.g. `npm start`) instead of executing `.ps1` files.

---

## Notes for Beginners

- The backend stores data in a local JSON file (`data/users.json`) so records persist after server restart.
- This is great for learning and small demos. For production apps, use a database (like MongoDB, PostgreSQL, or MySQL).
- The code is intentionally modular and commented to make it easy to understand.

---

## Scripts

```bash
npm start   # Start the server
npm run dev # Start with Node watch mode (auto-restart on file changes, Node 18+)
```

---

## License

This project is licensed under the MIT License.
=======
# RestAPI-prompt
Developed a REST API using Node.js and Express.js to perform CRUD operations (Create, Read, Update, Delete) for user management, with JSON handling and Postman testing.
>>>>>>> 71256e89349e6df723a74fee8447e28f0ad85734
