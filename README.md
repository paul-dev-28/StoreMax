# StoreMax

![StoreMax CI](https://github.com/paul-dev-28/StoreMax/actions/workflows/ci.yml/badge.svg)

### Inventory, Billing & Sales Management Platform

StoreMax is a full-stack inventory, POS billing, and sales analytics platform built with the MERN stack for retail shops, wholesalers, and growing businesses. It provides a centralized system to manage products, customers, stock levels, and multi-item billing while turning daily transactions into clear business insights.

The platform combines a public product landing experience, JWT authentication, OTP email verification, pooled SMTP delivery, ACID-transactional inventory synchronization, idempotent checkout processing, digital invoice generation, Redis-cached analytics, and automated concurrency testing into a modular web application.

---

## Overview

Managing inventory and sales in paper registers or disconnected spreadsheets leads to inaccurate stock counts, race conditions during simultaneous orders, repetitive bill calculations, and poor visibility into what is actually selling.

StoreMax solves this by providing a unified workspace where users can:

- Explore product capabilities, interactive workflow previews, and industry use cases before signing up
- Manage product catalogs, purchase vs. selling prices, and real-time stock quantities
- Maintain structured customer records and purchase histories
- Create multi-product bills with MongoDB ACID transactions and idempotency protection
- Automatically deduct stock on sale without overselling
- Generate sequentially numbered digital invoices with historical price snapshots
- Monitor revenue trends, category performance, and low-stock alerts
- Secure store data with OTP email verification and per-user data isolation

---

## Live Application

**Live Demo:**  
https://store-max.vercel.app

**GitHub:**  
https://github.com/paul-dev-28/StoreMax

---

# Features

## Public Landing Experience & Navigation

- Dedicated public landing page (`/`) explaining core capabilities, setup workflow, and business use cases before authentication
- Interactive workspace preview switching between Daily Numbers, Quick Billing, and Low-Stock Watch views
- Automatic redirect to `/dashboard` for authenticated sessions and clean return to `/` upon logout

---

## Authentication & Account Management

- User registration and login with show/hide password visibility toggles
- JWT-based authentication and protected route guards
- OTP email verification and password recovery with spam/junk folder delivery guidance
- Pooled SSL SMTP transport (`smtp.gmail.com:465`) for reliable OTP email dispatch
- Password strength validation, secure password hashing, and user-specific data isolation

---

## Product & Inventory Management

- Add, edit, delete, search, and categorize products
- Track purchase cost alongside selling price for margin visibility
- Monitor live available stock quantities
- Automatic low-stock watchlist flagging products below threshold

---

## Customer Management

- Add, edit, delete, and search customer profiles
- Link customers directly to bills and invoices
- View repeat buyer history, order frequency, and lifetime spend

---

## Sales & Checkout Processing

During every bill creation, StoreMax:

1. Deduplicates retried requests using an `Idempotency-Key` header
2. Selects the customer and merges duplicate product rows
3. Orders product locks deterministically inside a MongoDB ACID transaction
4. Atomically validates and deducts available inventory (`$inc` with `$gte` stock guards)
5. Snapshots `priceAtSale` and `categorySnapshot` so future price edits never alter past invoices
6. Generates a collision-free invoice number via an atomic counter sequence
7. Records the sale and invalidates cached analytics

This prevents overselling under concurrent checkouts, eliminates duplicate charges on network retries, and keeps historical invoices immutable.

---

## Analytics Dashboard

StoreMax converts operational data into business insights using multi-stage MongoDB `$facet` aggregation pipelines cached with Upstash Redis:

### Sales & Revenue
- Total sales, total revenue, monthly revenue trends, average order value, and recent bills

### Product & Inventory
- Total active products, low-stock alerts, inventory valuation, top-selling products, highest-revenue SKUs, slow-moving stock, and category distribution

### Customer & Category Insights
- Total customers, customer growth, top repeat buyers, purchase activity, and revenue by category

---

# Screenshots

## Landing Page

<p align="center">
  <img src="screenshots/Landing_page.png" width="90%">
</p>

Public landing screen introducing StoreMax's core value proposition, featuring an interactive workspace preview (Daily Numbers, Quick Billing, and Low-Stock Watch), a 4-column capability matrix, a 3-step setup flow, and tailored industry use cases before sign-in or registration.

---

## Dashboard

<p align="center">
  <img src="screenshots/dashboard.png" width="90%">
</p>

Centralized view of sales, revenue, inventory, customers, and low-stock alerts.

---

## Authentication

<p align="center">
  <img src="screenshots/login.png" width="45%">
  <img src="screenshots/register.png" width="45%">
</p>

Registration and login with password visibility toggles and JWT session handling.

---

## Email Verification & Recovery

<p align="center">
  <img src="screenshots/verify-email.png" width="45%">
  <img src="screenshots/forgot-password.png" width="45%">
</p>

OTP-based email verification and password reset flow.

---

## Product Management

<p align="center">
  <img src="screenshots/products.png" width="90%">
</p>

Manage products, buying/selling prices, categories, and stock quantities.

---

## Customer Management

<p align="center">
  <img src="screenshots/customers.png" width="90%">
</p>

Maintain customer records and view buyer order histories.

---

## Sales Management

<p align="center">
  <img src="screenshots/create-sale.png" width="90%">
</p>

Create multi-product bills while automatically calculating totals, generating invoices, and updating stock.

---

# Architecture

StoreMax separates client presentation, stateless API orchestration, transactional persistence, and cache-aside analytics into distinct layers.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (React SPA)                              │
│                                                                              │
│  Public Routes:  / (Landing) · /login · /register · /verify-email · /forgot  │
│  Protected App:  /dashboard · /products · /customers · /create-sale · /inv   │
│                                                                              │
│  State & HTTP:   React Router v6 ──▶ ProtectedRoute Guard ──▶ Axios Client   │
│                  (Attaches JWT Bearer Token + UUID Idempotency-Key Headers)  │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │ HTTPS / JSON REST API
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                         API GATEWAY & MIDDLEWARE LAYER                       │
│                                                                              │
│   Express.js ──▶ CORS & Helmet ──▶ Rate Limiter ──▶ JWT Auth & Tenant Scope  │
│                                                         (req.userId)         │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        ▼                              ▼                              ▼
┌───────────────────┐      ┌───────────────────────┐      ┌────────────────────┐
│   Auth & OTP      │      │  Transactional POS    │      │  Analytics Engine  │
│   Controller      │      │  & Inventory Service  │      │  (Cache-Aside)     │
│                   │      │                       │      │                    │
│ • Bcrypt Hashing  │      │ • Idempotency Check   │      │ 1. Check Redis Key │
│ • 6-Digit OTP Gen │      │ • Deterministic Lock  │      │ 2. Hit ──▶ Return  │
│ • Pooled SSL SMTP │      │ • ACID Session ($inc) │      │ 3. Miss ──▶ Mongo  │
│   (Nodemailer)    │      │ • Price Snapshotting  │      │    $facet Pipeline │
│                   │      │ • Atomic Invoice Seq  │      │ 4. Set TTL & Serve │
└────────┬──────────┘      └──────────┬────────────┘      └───────┬──────┬─────┘
         │                            │                           │      │
         │                            │   Cache Invalidation      │      │
         │                            └───────────┬───────────────┘      │
         │                                        ▼                      ▼
         │                 ┌───────────────────────────────────────────────────┐
         │                 │               UPSTASH REDIS (Cache)               │
         │                 │   Per-Tenant Analytics Snapshots · TTL Eviction   │
         │                 └───────────────────────────────────────────────────┘
         │                                        ▲
         ▼                                        │
┌──────────────────────────────────────────────────────────────────────────────┐
│                        MONGODB ATLAS (Primary Data Store)                    │
│                                                                              │
│  Collections:  Users · Products · Customers · Sales · Counters · Idempotency │
│  Guarantees:   Multi-Document ACID Replica-Set Transactions · Tenant Indexes │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Request & Data Flows

- **Checkout & Inventory Flow:** The React POS client generates a unique `Idempotency-Key` per bill submission. Express validates the JWT, opens a MongoDB replica-set session, sorts target product IDs deterministically to prevent deadlocks, deducts stock via atomic `$inc` guards (`quantity >= requested`), increments the invoice sequence counter, commits the sale with immutable price snapshots, and evicts stale Redis analytics keys.
- **Analytics Flow (Cache-Aside):** Dashboard requests first query Upstash Redis using a user-scoped cache key. On a cache miss, MongoDB executes a single multi-branch `$facet` aggregation across sales, products, customers, and categories, writes the payload back to Redis with a TTL, and returns the response.
- **Authentication & OTP Flow:** Registration and password-reset endpoints generate time-bound OTPs stored hashed in MongoDB and dispatch verification emails over a persistent, pooled SSL SMTP connection.

---

## Tech Stack

- **Frontend:** React, React Router, Tailwind CSS, Axios
- **Backend:** Node.js, Express.js, Mongoose, Nodemailer (Pooled SMTP)
- **Database & Cache:** MongoDB (ACID Transactions & `$facet` Aggregations), Upstash Redis
- **Testing & CI:** Jest, Supertest, MongoMemoryReplSet, GitHub Actions

## I developed this as a full stack project for learning purposes.
