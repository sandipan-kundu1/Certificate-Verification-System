# CertVerify – Certificate Verification System

A MERN stack web application for issuing and verifying internship certificates.

## Features
- Admin can upload bulk student data via Excel (`.xlsx`)
- Students search certificates by unique Certificate ID
- Certificate displayed with all details pre-filled
- Download certificate as PDF
- JWT-based authentication with Admin / User roles

---

## Project Structure

```
Certificate_verify/
├── backend/          # Express + Node.js API
│   ├── config/       # MongoDB connection
│   ├── middleware/   # JWT auth middleware
│   ├── models/       # Mongoose models (User, Certificate)
│   ├── routes/       # API routes (auth, certificates)
│   ├── .env          # Environment variables
│   ├── server.js     # Entry point
│   └── generate-sample.js  # Generates sample Excel for testing
└── frontend/         # React + Vite
    └── src/
        ├── components/   # Navbar, CertificateCard, PrivateRoute
        ├── context/      # AuthContext
        ├── pages/        # Home, Login, Register, AdminDashboard
        └── utils/        # Axios instance
```

---

## Prerequisites
- Node.js >= 18
- MongoDB Atlas cluster (connection string in `backend/.env`)

---

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
# Edit .env if needed (MONGO_URI, JWT_SECRET)
npm run dev
```
Server runs on **http://localhost:5000**

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs on **http://localhost:5173**

---

## Excel Upload Format

The Excel file must have these exact column headers in the first row:

| certificateId  | studentName  | domain           | startDate  | endDate    |
|----------------|--------------|------------------|------------|------------|
| CERT-2024-001  | Alice Johnson| Web Development  | 2024-01-15 | 2024-04-15 |

A sample file is available at `backend/sample_certificates.xlsx`.  
Regenerate it anytime with:
```bash
cd backend && node generate-sample.js
```

---

## API Endpoints

| Method | Endpoint                        | Auth         | Description                  |
|--------|---------------------------------|--------------|------------------------------|
| POST   | `/api/auth/register`            | Public       | Register user/admin          |
| POST   | `/api/auth/login`               | Public       | Login                        |
| GET    | `/api/auth/me`                  | Bearer token | Get current user             |
| POST   | `/api/certificates/upload`      | Admin only   | Upload Excel file            |
| GET    | `/api/certificates/search?id=`  | Public       | Search certificate by ID     |
| GET    | `/api/certificates`             | Admin only   | List all (paginated, search) |
| DELETE | `/api/certificates/:id`         | Admin only   | Delete a certificate         |

---

## Environment Variables (`backend/.env`)

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.vl3mz9h.mongodb.net/certificate_verify?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
```
