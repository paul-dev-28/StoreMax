# StoreMax

![StoreMax CI](https://github.com/paul-dev-28/StoreMax/actions/workflows/ci.yml/badge.svg)

### Inventory & Sales Management Platform

StoreMax is a full-stack inventory and sales management platform built with the MERN stack. It provides businesses with a centralized system to manage products, customers, inventory, and sales while transforming operational data into actionable business insights through an interactive analytics dashboard.

The platform combines JWT-based authentication, email verification, ACID-transactional inventory synchronization, idempotent checkout processing, customer records, invoice generation, Redis-cached analytics, and automated concurrency testing into a modular web application.

---

## Overview

Managing inventory and sales manually can lead to inaccurate stock records, race conditions during simultaneous orders, repetitive calculations, and limited visibility into business performance.

StoreMax addresses these problems by providing a centralized platform where users can:

- Manage products and inventory
- Maintain customer records
- Create multi-product sales with ACID transactions and idempotency protection
- Automatically synchronize inventory after sales without overselling
- Generate sequentially numbered invoices with historical price snapshots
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

Inventory quantities are atomically updated when sales are completed.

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

1. Deduplicates retried requests using an `Idempotency-Key` header
2. Selects the customer and merges duplicate product rows
3. Orders product locks deterministically inside a MongoDB ACID transaction
4. Atomically validates and deducts available inventory (`$inc` with `$gte` stock guards)
5. Snapshots `priceAtSale` and `categorySnapshot` so future price edits never alter historical invoices
6. Generates a collision-free invoice number via an atomic counter sequence
7. Records the sale and invalidates cached analytics

This prevents overselling under concurrent checkouts, eliminates duplicate charges on network retries, and keeps historical invoices immutable.

---

## Analytics Dashboard

StoreMax converts operational data into business insights using multi-stage MongoDB `$facet` aggregation pipelines cached with Upstash Redis.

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
                              Rate Limit        Utilities
                                  │                 │
                                  └────────┬────────┘
                                           │
                              ┌────────────┴────────────┐
                              │                         │
                        Mongoose ODM              Upstash Redis
                              │                   (Cache-Aside)
                           MongoDB