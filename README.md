# StoreMax

### Inventory & Sales Management Platform

StoreMax is a full-stack inventory and sales management platform built with the MERN stack. It provides businesses with a centralized system to manage products, customers, inventory, and sales while transforming operational data into actionable business insights through an interactive analytics dashboard.

The platform combines JWT-based authentication, email verification, automated inventory synchronization, sales management, customer records, invoice generation, and MongoDB-powered analytics into a modular web application.

---

## Overview

Managing inventory and sales manually can lead to inaccurate stock records, repetitive calculations, and limited visibility into business performance.

StoreMax addresses these problems by providing a centralized platform where users can:

- Manage products and inventory
- Maintain customer records
- Create multi-product sales
- Automatically synchronize inventory after sales
- Generate invoices
- Monitor revenue and sales performance
- Analyze customer and product performance
- Identify low-stock products
- Secure business data through user-specific access control

The application is designed around a modular backend architecture and a component-based React frontend.

---

## Live Application

**Live Demo:**  
https://store-max.vercel.app

**GitHub:**  
https://github.com/paul-dev-28/StoreMax

---

# Features

## Authentication & Account Management

StoreMax provides a complete authentication flow rather than a basic login system.

- User registration
- JWT-based authentication
- Email verification using OTP
- Password strength validation
- Protected routes
- Forgot-password workflow
- Password reset using OTP
- Secure password hashing
- User-specific data isolation

New users must verify their email address before accessing the application.

---

## Product & Inventory Management

The product module provides centralized inventory management.

Users can:

- Add products
- Edit products
- Delete products
- Search products
- Categorize products
- Track purchase prices
- Track selling prices
- Monitor available quantities
- Identify low-stock products

Inventory quantities are automatically updated when sales are completed.

---

## Customer Management

StoreMax maintains structured customer records.

Users can:

- Add customers
- Edit customer information
- Delete customers
- Search customer records
- Associate customers with sales

Customer data also contributes to the analytics dashboard.

---

## Sales Management

The sales module allows users to create transactions containing multiple products.

During a sale, StoreMax:

1. Selects the customer
2. Selects one or more products
3. Accepts the required quantities
4. Validates available inventory
5. Calculates the invoice total
6. Records the sale
7. Automatically deducts the sold quantity from inventory

This prevents sales from exceeding available stock and eliminates manual inventory calculations.

---

## Analytics Dashboard

StoreMax converts operational data into business insights using MongoDB aggregation pipelines.

The dashboard provides insights across:

### Sales & Revenue

- Total sales
- Total revenue
- Revenue trends
- Monthly revenue
- Average order value
- Recent sales

### Product & Inventory

- Total products
- Low-stock products
- Inventory value
- Top-selling products
- Highest-revenue products
- Slow-moving products
- Inventory by category

### Customer Analytics

- Total customers
- Customer growth
- Top customers
- Customer purchase activity
- Recent customers

### Category Analytics

- Revenue by category
- Product distribution by category
- Category performance

The dashboard uses interactive visualizations to make large amounts of business data easier to understand.

---

# Screenshots

## Dashboard

<p align="center">
  <img src="screenshots/dashboard.png" width="90%">
</p>

The dashboard provides a centralized view of sales, revenue, inventory, customers, and business performance.

---

## Authentication

<p align="center">
  <img src="screenshots/login.png" width="45%">
  <img src="screenshots/register.png" width="45%">
</p>

Secure authentication with registration, login, and email verification.

---

## Email Verification

<p align="center">
  <img src="screenshots/verify-email.png" width="45%">
  <img src="screenshots/forgot-password.png" width="45%">
</p>

OTP-based email verification and password recovery.

---

## Product Management

<p align="center">
  <img src="screenshots/products.png" width="90%">
</p>

Manage products, prices, categories, and inventory quantities from a centralized interface.

---

## Customer Management

<p align="center">
  <img src="screenshots/customers.png" width="90%">
</p>

Maintain customer records and associate them with sales activity.

---

## Sales Management

<p align="center">
  <img src="screenshots/create-sale.png" width="90%">
</p>

Create multi-product sales while automatically calculating totals and updating inventory.

---

# Architecture

StoreMax follows a modular full-stack architecture.

```text
                         StoreMax
                            │
              ┌─────────────┴─────────────┐
              │                           │
        React Frontend               Express Backend
              │                           │
       React Router                   REST API
              │                           │
            Axios                 ┌────────┴────────┐
              │                   │                 │
         Components          Middleware        Controllers
              │                   │                 │
           Pages             Authentication      Services
                                  │                 │
                              Validation          Utilities
                                  │                 │
                                  └────────┬────────┘
                                           │
                                      Mongoose ODM
                                           │
                                       MongoDB
```

### Backend Architecture

The backend follows a modular, layered structure:

```text
Routes
  ↓
Middleware
  ↓
Controllers
  ↓
Services / Utilities
  ↓
Mongoose Models
  ↓
MongoDB
```

This separation keeps authentication, validation, business logic, database operations, and reusable utilities independent from each other.

---

# Project Structure

```text
StoreMax/
│
├── backend/
│   ├── config/
│   │
│   ├── controllers/
│   │
│   ├── middleware/
│   │
│   ├── models/
│   │
│   ├── routes/
│   │
│   ├── services/
│   │
│   ├── utils/
│   │
│   ├── validators/
│   │
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│
└── README.md
```

---

# Database Design

StoreMax uses MongoDB with Mongoose for data modeling.

```text
┌──────────────┐
│     User     │
├──────────────┤
│ _id          │
│ name         │
│ email        │
│ password     │
│ isVerified   │
└──────┬───────┘
       │
       │ owner
       │
 ┌─────┴──────────────┐
 │                    │
 ▼                    ▼
Product            Customer
 │                    │
 │                    │
 └─────────┬──────────┘
           │
           ▼
          Sale
```

### User

Stores authentication and account information.

### Product

Stores:

- Product name
- Category
- Purchase price
- Selling price
- Quantity
- Owner

### Customer

Stores:

- Customer name
- Phone
- Address
- Owner

### Sale

Stores:

- Customer reference
- Products sold
- Quantities
- Total amount
- Timestamp
- Owner

---

# API

StoreMax exposes RESTful APIs through the Express backend.

## Authentication

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/verify-email
POST /api/auth/resend-verification
POST /api/auth/forgot-password
POST /api/auth/verify-reset-otp
POST /api/auth/reset-password
```

## Products

```text
GET    /api/products
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
```

## Customers

```text
GET    /api/customers
POST   /api/customers
PUT    /api/customers/:id
DELETE /api/customers/:id
```

## Sales

```text
GET  /api/sales
POST /api/sales
```

## Analytics

```text
GET /api/analytics
```

All protected business endpoints require authenticated access.

---

# Tech Stack

## Frontend

- React
- Vite
- JavaScript
- React Router
- Axios
- Recharts
- React Icons
- CSS3

## Backend

- Node.js
- Express.js
- REST APIs

## Database

- MongoDB
- Mongoose
- MongoDB Aggregation Framework

## Authentication

- JSON Web Tokens
- bcrypt
- Nodemailer
- Node.js Crypto
- OTP-based email verification

## Development

- Git
- GitHub
- npm
- Nodemon

## Security & Reliability

- Helmet
- Express Validator
- Express Rate Limit
- Express Slow Down
- HPP
- Centralized Error Handling
- Winston
- Morgan
- CORS
- Compression

---

# Engineering Highlights

### Modular Backend

Authentication, business logic, database models, services, validators, and middleware are separated into dedicated modules.

### Multi-User Data Isolation

Business data is associated with the authenticated user, preventing users from accessing another user's products, customers, and sales.

### Automated Inventory Synchronization

Sales automatically update inventory quantities after validating available stock.

### MongoDB Aggregation

Analytics are generated using MongoDB aggregation pipelines rather than transferring large datasets to the frontend for processing.

### Parallel Data Retrieval

Independent dashboard queries can be executed in parallel to reduce unnecessary waiting between database operations.

### OTP Security

OTP values are not stored directly. The application stores hashed OTP values and uses expiry controls for verification and password recovery.

### Centralized Error Handling

Backend errors are handled through reusable error-handling middleware instead of duplicating error logic throughout the application.

### Request Protection

Authentication endpoints are protected against excessive requests through rate limiting and progressive request slow-down.

---

# Security

StoreMax incorporates several production-oriented security practices:

- JWT authentication
- Password hashing with bcrypt
- Email verification
- OTP expiration
- OTP attempt limits
- Password reset protection
- Request rate limiting
- Progressive request slow-down
- Input validation
- CORS restrictions
- HTTP security headers
- HTTP Parameter Pollution protection
- Centralized error handling
- Sensitive information excluded from logs
- Environment-based secrets

Sensitive credentials such as database connection strings, JWT secrets, and email credentials are stored through environment variables and are not committed to the repository.

---

# Installation

## 1. Clone the repository

```bash
git clone https://github.com/paul-dev-28/StoreMax.git

cd StoreMax
```

---

## 2. Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=your_email@gmail.com

FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

---

## 3. Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

# Environment Variables

| Variable | Purpose |
|----------|---------|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `EMAIL_USER` | SMTP email account |
| `EMAIL_PASS` | Gmail App Password |
| `EMAIL_FROM` | Sender address |
| `FRONTEND_URL` | Allowed frontend origin |
| `NODE_ENV` | Runtime environment |

Never commit `.env` files or credentials to GitHub.

---

# Development Workflow

```text
User
 │
 ▼
React Application
 │
 │ Axios
 ▼
Express REST API
 │
 ├── Authentication
 ├── Validation
 ├── Rate Limiting
 ├── Controllers
 └── Services
 │
 ▼
Mongoose
 │
 ▼
MongoDB
 │
 ▼
Analytics / Business Insights
 │
 ▼
React Dashboard
```

---

# Future Improvements

Planned improvements include:

- Pagination for large datasets
- Database transactions for atomic sales operations
- Swagger / OpenAPI documentation
- Unit and integration testing
- Docker containerization
- Advanced reporting
- Customer order history
- Payment tracking
- Balance-due management
- Advanced filtering
- Low-stock notifications
- Expanded sales reporting

---

# Project Goals

StoreMax was built to go beyond a basic CRUD application by combining:

- Full-stack development
- Backend architecture
- Database modeling
- Authentication
- Security engineering
- Business analytics
- Automated inventory operations
- REST API design
- Production-oriented engineering practices

The goal is to provide a realistic example of how a business management system can be designed, implemented, and deployed using modern web technologies.

---

## License

This project is developed for educational and portfolio purposes.