# Finance Data Processing and Access Control - Backend

A backend API built with Node.js, Express, and MongoDB for a Finance Dashboard System.
It supports user role management, financial record tracking, dashboard analytics,
and role based access control.

---

## Tech Stack

- **Runtime** - Node.js
- **Framework** - Express.js
- **Database** - MongoDB with Mongoose
- **Authentication** - JWT (JSON Web Tokens)
- **Password Hashing** - bcryptjs
- **Rate Limiting** - express-rate-limit
- **Environment Variables** - dotenv

---




## Project Structure

backend/
├── config/
│ └── db.js # MongoDB connection
├── controllers/
│ ├── authController.js # Register, Login, GetMe
│ ├── userController.js # CRUD for users
│ ├── transactionController.js # CRUD for transactions
│ └── dashboardController.js # Summary, trends, breakdown
├── middleware/
│ ├── auth.js # JWT token verification
│ └── roleCheck.js # Role based access control
├── models/
│ ├── User.js # User schema
│ └── Transaction.js # Transaction schema
├── routes/
│ ├── authRoutes.js # /api/auth
│ ├── userRoutes.js # /api/users
│ ├── transactionRoutes.js # /api/transactions
│ └── dashboardRoutes.js # /api/dashboard
├── .env # Environment variables
├── index.js # Entry point
└── package.json



---

## Setup Process

### Step 1 - Clone or create the project folder

```bash
mkdir backend
cd backend

Step 2 - Initialize the project

npm init -y

Step 3 - Install all dependencies

npm install express mongoose dotenv bcryptjs jsonwebtoken cors express-rate-limit

Step 4 - Install dev dependency

npm install --save-dev nodemon

Step 5 - Create .env file

Create a file called .env in the root of backend folder and add this

env
PORT=5000
MONGO_URI=  mongodb+srv://mithunjeet5_db_user:BXYsYT8t7PJfdy0d@cluster0.gqipcrs.mongodb.net/financeDB?retryWrites=true&w=majority
JWT_SECRET= akd83h@KJH823hdsf823hdf!23mithunkumarnananana
JWT_EXPIRE=1d


Step 7 - Add scripts to package.json
Make the type module.  // for consistency like for import only  

json
{
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
}


Step 8 - Start the server

# Development mode with auto restart
npm run dev

# Production mode
npm start



# API Explanation

## Base URL 
http://localhost:5000/api


-------------------------------    AUTH ROUTES       -----------------------------------------
POST /api/auth/register
User sends name, email, password and role. Backend checks if email already exists, if not it creates the account and sends back a token.

POST /api/auth/login
User sends email and password. Backend checks if they match and if account is active. If yes it sends back a token.

GET /api/auth/me
User sends their token. Backend reads the token and sends back the logged in user details like name, email and role.

--------------------------------------- USER ROUTES       ---------------------

Only admin can access all user routes. Anyone else gets access denied.

GET /api/users
Returns a list of all users in the system with their name, email, role and status.

POST /api/users
Admin creates a new user and can assign any role including admin, analyst or viewer.

PUT /api/users/:id
Admin updates an existing user. Can change name, role or activate and deactivate the account. Admin cannot deactivate their own account.

DELETE /api/users/:id
Admin permanently deletes a user. Admin cannot delete their own account

--------------------------- TRANSACTION ROUTES --------------------------------------------------------

GET /api/transactions
Returns list of all transactions. All roles can access this. Results can be filtered by type, category, date range, search keyword and supports pagination.

GET /api/transactions/:id
Returns details of one single transaction by its id. All roles can access this.

POST /api/transactions
Admin creates a new transaction by sending amount, type, category, date and notes.

PUT /api/transactions/:id
Admin updates an existing transaction by passing the id in the url and sending new values.

DELETE /api/transactions/:id
Admin deletes a transaction but it is not removed from the database. It is just marked as deleted so it never shows in results. This is done to never lose financial records.

-------------------------------  DASHBOARD ROUTES   ----------------------------------------------

GET /api/dashboard/summary
Returns total income, total expenses, net balance and total number of transactions. All roles can access this.

GET /api/dashboard/recent-activity
Returns the last 10 transactions. All roles can access this.

GET /api/dashboard/category-breakdown
Returns total amount spent or earned per category. Only analyst and admin can access this.

GET /api/dashboard/monthly-trends
Returns income and expense totals for each month of the year. Only analyst and admin can access this.

GET /api/dashboard/weekly-trends
Returns income and expense data for the last 7 days. Only analyst and admin can access this.



------------------------------------ Assumptions Made ---------------------------------------

1. Token Storage
The JWT token is stored in localStorage on the frontend side.
This works fine for this type of project.

In a real production system httpOnly cookies would be more secure
because localStorage is accessible by JavaScript and can be vulnerable
to XSS attacks. But for this assessment localStorage is acceptable.

2. Token Contains Role
The JWT token is signed with the user ID only. The role is fetched
fresh from the database on every protected request inside the auth
middleware. This means if an admin changes a user role the change
takes effect on the next request without needing to logout

3. No Email Verification
User accounts are activated immediately after registration
without any email verification step. This keeps the system
simple for this project. In production email verification
would be important to confirm the email belongs to the user.

4. CORS Configured for Frontend
The backend is configured to only accept requests from
http://localhost:5173 which is the default Vite development server port.
If the frontend runs on a different port the CORS origin in index.js
must be updated accordingly.

5. Rate Limiting Applied
All API routes under /api are rate limited to 100 requests per 10 minutes
per IP address. This is to prevent abuse and brute force attacks.
If a client sends more than 100 requests in 10 minutes they get a
429 Too Many Requests response automatically.