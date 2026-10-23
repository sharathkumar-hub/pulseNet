# PulseNet: Smart Emergency Healthcare Assistance System

> **Final-Year Computer Science & Engineering (CSE) Capstone Project**  
> **Production-Ready Full-Stack Integration Release**

PulseNet is an emergency healthcare platform uniting **real-time medicine discovery**, **authorized blood bank inventory**, **verified voluntary blood donor discovery**, and **emergency SOS logistics** into a single cohesive system.

Built on the core emergency principle: **During a medical emergency, every friction point and unnecessary click matters.**

---

## 🌟 Key Functional Pillars & Real Integrations

### 1. Dual-Stack Architecture (React 19 + Node.js Express + MongoDB)
* **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, and Context API.
* **Backend**: Node.js, Express, TypeScript, Mongoose, and Server-Sent Events (SSE).
* **Zero-Config Database Resilience**: Automatically connects to MongoDB Atlas or local MongoDB; if unreachable, smoothly boots an embedded `mongodb-memory-server` so the application runs out-of-the-box with zero setup hurdles.

### 2. Geographic Focus: Gadag & Hulkoti, Karnataka, India
* **Real-World Geolocation**: Built-in coordinates for **Gadag** (15.4298° N, 75.6329° E) and **Hulkoti** (15.3944° N, 75.5244° E), with exact Haversine distance calculations (~12.28 km apart).
* **Participating Local Facilities**:
  * *Gadag Institute of Medical Sciences (GIMS) District Hospital & Blood Bank*
  * *Indian Red Cross Society Blood Centre, Gadag*
  * *Hulkoti Community Blood Storage Center*
  * *Gadag Cooperative Medicals, Apollo 24/7 Gadag, Sanjeevani Medicals Gadag, Hulkoti Lifecare, and K.H. Patil Cooperative Pharmacy*
* **Dynamic Search Radiuses**: 1 km, 5 km, 10 km, and 25 km filters with manual town selection fallback.

### 3. Genuine Razorpay Standard Checkout Integration
* **Backend Order Creation**: Server initiates payment orders with Razorpay API (`POST /api/payments/create-order`).
* **Client-Side Standard Checkout**: Dynamic injection of official `checkout.js` with order reference, amount, and customer information.
* **Cryptographic Signature Verification**: Validated strictly on the backend using `HMAC-SHA256(order_id + "|" + payment_id, secret)` (`POST /api/payments/verify`).
* **Signed Webhooks**: Validates `X-Razorpay-Signature` with duplicate prevention and automatic stock release on cancellation/failure.
* **Honest Gateway Safety**: **Zero fake payment simulation.** If API credentials are not provided in `backend/.env`, PulseNet explicitly informs the user that the gateway is in setup mode and saves the order as *Pay-on-Pickup*.

### 4. Real-time Live Updates via Server-Sent Events (SSE)
* **Endpoint**: `GET /api/realtime/stream`
* **Features**: Automatic browser reconnection, missed-event replay via `Last-Event-ID`, and periodic 25-second heartbeats.
* **Broadcast Channels**:
  * `INVENTORY_UPDATED`: Instant stock updates across chemist desks and patient searches.
  * `BLOOD_INVENTORY_UPDATED`: Hospital blood reserve updates.
  * `ORDER_STATUS_UPDATED`: Patient order progression notifications.
  * `EMERGENCY_STATUS_UPDATED`: SOS matching updates.

### 5. Medicine Reservation & Order Lifecycle
* **Prescription Adherence**: Complies with Indian Drugs & Cosmetics Act (Schedule H / X) with patient prescription acknowledgment and counter verification by registered pharmacists.
* **Order Stages**: `PENDING_CONFIRMATION` → `CONFIRMED` → `PREPARING` → `READY_FOR_PICKUP` → `COMPLETED` / `CANCELLED`.
* **Pharmacist Desk**: Accessible in `PharmacyPortal.tsx` to inspect orders, verify prescriptions, and advance fulfilment.
* **Patient Tracking**: Accessible in `PatientOrders.tsx` with live status badges and Razorpay checkout triggers.

### 6. Authorized Blood Banks & NBTC Compliance
* **Facility Discovery**: Search blood reserves across licensed blood centres alongside voluntary blood donors.
* **Blood Groups Supported**: `A+`, `A-`, `B+`, `B-`, `O+`, `O-`, `AB+`, `AB-`.
* **National Blood Transfusion Council (NBTC) Standards**: Displays official licensing badges (`LIC-BB-88102`), operating hours, emergency lines, and clinical notes that cross-matching and issuance requires medical practitioner authorization.
* **e-RaktKosh Readiness**: Architecture designed for authorized e-RaktKosh API synchronization when central government portal credentials are provisioned.

### 7. Identity & Healthcare Privacy
* **Multi-Provider SSO**: Google, GitHub, LinkedIn, and Evaluation Demo accounts.
* **UIDAI Aadhaar e-KYC & ABHA Health ID**: Interactive demonstration with Verhoeff checksum validation and 14-digit ABHA creation (`XX-XXXX-XXXX-XXXX@abdm`), honestly presented as demonstration workflows.
* **Donor Anonymity**: Donor coordinates are restricted to regional zones to safeguard donor privacy.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Leaflet Maps |
| **Backend** | Node.js, Express, TypeScript, Mongoose |
| **Database** | MongoDB (with automatic `mongodb-memory-server` fallback) |
| **Payments** | Razorpay Standard Checkout SDK (`razorpay` npm package) |
| **Realtime** | Server-Sent Events (SSE) with automatic reconnection |
| **Security** | JWT session tokens, HMAC-SHA256 signature verification, CORS origin isolation |

---

## 🚀 Getting Started

### 1. Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher

### 2. Quick Start (Frontend + Backend)

Clone or open the project directory:

```bash
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Running in Development

In terminal 1 (start the Backend Server):
```bash
npm run backend:dev
```
*The backend boots on `http://localhost:5000` and automatically connects to MongoDB or launches an in-memory database instance with seeded Gadag/Hulkoti data.*

In terminal 2 (start the Frontend Client):
```bash
npm run dev
```
*The frontend client runs on `http://localhost:5173`.*

---

## ⚙️ Environment Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# MongoDB Connection (leave empty for automatic embedded database)
MONGODB_URI=

# JWT Secret
JWT_SECRET=pulsenet_secure_emergency_response_jwt_secret_2026_cse

# Razorpay Test Credentials (https://dashboard.razorpay.com/app/keys)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Client Origin
CLIENT_ORIGIN=http://localhost:5173
```

> **Razorpay Note**: To enable real online checkout, paste your `RAZORPAY_KEY_ID` (e.g. `rzp_test_...`) and `RAZORPAY_KEY_SECRET`. If left empty, PulseNet operates in *Pay-on-Pickup* mode without faking transactions.

### Frontend (`.env`)

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_REALTIME_STREAM_URL=http://localhost:5000/api/realtime/stream
```

---

## 🧪 Verification & Automated Tests

Run the integration verification suite to validate distance calculations, Razorpay HMAC-SHA256 signature verification, and SSE streaming:

```bash
# Run integration verification suite
node backend/dist/testIntegration.js
```

### Production Build Validation

```bash
# Verify frontend compilation
npm run build

# Verify backend compilation
npm --prefix backend run build
```

---

## 📡 API Reference Overview

| Method | Endpoint | Description | Role / Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/medicines` | Query medicines by name/generic with stock status | Public |
| `GET` | `/api/pharmacies` | List pharmacies with operating hours and coordinates | Public |
| `PUT` | `/api/pharmacies/:id/inventory` | Update stock quantity and status with audit log | Pharmacist |
| `GET` | `/api/blood-banks` | Discover nearby blood banks and blood group availability | Public |
| `PUT` | `/api/blood-banks/:id/inventory` | Update blood bank reserves with audit logging | Hospital Staff |
| `GET` | `/api/donors` | List anonymized voluntary blood donors by proximity | Public |
| `POST` | `/api/orders` | Create medicine order & reserve inventory | Authenticated / Guest |
| `GET` | `/api/orders/my-orders` | Fetch patient orders by user ID or phone | Authenticated / Guest |
| `PATCH` | `/api/orders/:id/status` | Advance order status (`CONFIRMED`, `PREPARING`, etc.) | Pharmacist |
| `POST` | `/api/payments/create-order` | Create Razorpay payment order on backend | Authenticated / Guest |
| `POST` | `/api/payments/verify` | Verify Razorpay HMAC-SHA256 payment signature | Authenticated / Guest |
| `POST` | `/api/payments/webhook` | Handle Razorpay webhook events | Razorpay Server |
| `GET` | `/api/realtime/stream` | Server-Sent Events (SSE) live updates stream | Public |

---

## 🎓 CSE Capstone Project Information

* **Project Title**: PulseNet — Smart Emergency Healthcare Assistance System
* **Department**: Computer Science & Engineering
* **Specialization**: Full-Stack Distributed Systems, Emergency Logistics & Health Informatics
* **Key Innovations**: Zero-friction emergency search, Dual-source blood discovery (Banks + Donors), Cryptographically verified payments, Real-time event propagation via SSE, and NBTC/Drugs & Cosmetics Act regulatory compliance.
