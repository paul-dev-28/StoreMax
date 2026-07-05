# StoreMax

A full-stack Inventory & Sales Management System built with the MERN stack that enables businesses to manage products, customers, inventory, and sales through a modern analytics dashboard.

StoreMax emphasizes secure authentication, modular backend architecture, automated inventory management, and real-time business insights.

---

# Features

## Authentication

- JWT-based authentication
- Email verification using OTP
- Forgot password with OTP verification
- Password strength validation
- Protected routes
- Multi-user data isolation

---

## Product Management

- Add, edit and delete products
- Search products
- Category management
- Purchase & selling price tracking
- Inventory quantity management
- Automatic stock updates

---

## Customer Management

- Add, edit and delete customers
- Customer information management
- Customer analytics

---

## Sales Management

- Multi-product invoice creation
- Automatic inventory deduction
- Stock validation before checkout
- Revenue calculation
- Sales history

---

## Analytics Dashboard

Interactive dashboard featuring:

- Total Products
- Total Customers
- Total Sales
- Total Revenue
- Low Stock Alerts
- Revenue Trends
- Monthly Revenue
- Average Order Value
- Average Items per Order
- Top Selling Products
- Highest Revenue Products
- Slow Moving Products
- Inventory by Category
- Revenue by Category
- Top Customers
- Customer Growth
- Recent Sales
- Recent Customers
- Inventory Value
- Low Stock Monitoring

---

# Tech Stack

## Frontend

- React
- Vite
- React Router
- Axios
- Recharts
- React Icons
- CSS

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Nodemailer

---

# Project Structure

```text
StoreMax
│
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── services
│   ├── utils
│   ├── package.json
│   └── server.js
│
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── services
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/paul-dev-28/StoreMax.git
cd StoreMax
```

---

## Backend

```bash
cd backend
npm install
```

Create a `.env` file.

```env
PORT=5001

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=your_email@gmail.com
```

Start the backend:

```bash
npm run dev
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

Application:

```
http://localhost:5173
```

---

# Technologies Used

| Category | Technologies |
|----------|--------------|
| Frontend | React, Vite, React Router, Axios, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, Nodemailer |
| Styling | CSS |
| Development | Vite, Nodemon |

---

# Architecture

- Layered REST API architecture
- Modular controllers
- Reusable services
- Utility modules
- JWT middleware
- MongoDB aggregation pipelines
- Component-based React frontend

---

# Current Functionality

- Secure JWT authentication
- Email verification via OTP
- Forgot password with OTP
- Password validation
- Product management
- Customer management
- Inventory automation
- Sales management
- Interactive analytics dashboard
- Revenue analytics
- Category insights
- Customer analytics
- Responsive UI
- Multi-user data isolation

---

# Planned Features

- Pagination
- Database transactions
- Centralized error handling
- Request validation middleware
- Logging
- Docker support
- Swagger/OpenAPI documentation
- Unit & Integration tests
- PDF invoice generation
- Advanced reporting

---

## License

This project is developed for educational and portfolio purposes.