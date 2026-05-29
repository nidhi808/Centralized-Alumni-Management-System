# 🎓 AlumniConneXIE: Centralized Alumni Management System

<div align="center">

![Alumni Management System](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![NodeJS](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

**A high-fidelity, hackathon-winning platform bridging students, faculty, alumni, and administrators for Xavier Institute of Engineering.**

[Features](#-key-features) · [Tech Stack](#️-tech-stack) · [Getting Started](#-getting-started) · [Project Structure](#-project-structure) · [Core Stability](#-robustness--core-stability)

</div>

---

## 📌 Overview

**AlumniConneXIE** is a premium, full-stack ecosystem designed to eliminate silos within the Xavier Institute of Engineering community. Built with a "Mobile-First & High-Fidelity" philosophy, it provides a seamless 4-way integration between Students, Faculty, Alumni, and Administrators.

Every dashboard is wrapped in a modern **Glassmorphic UI** that feels premium, interactive, and alive.

---

## ✨ Key Features

### 🌍 Global Alumni Map
- **Live Tracking** — Visualize the global footprint of XIE alumni.
- **Interactive Clusters** — Deep-dive into specific cities to see where graduates are working (Google, Microsoft, Amazon, etc.).
- **Synchronized Data** — Map locations are tied directly to the live alumni directory.

### 💬 Real-Time Mentorship Hub
- **1-to-1 Chat** — Secure, real-time messaging between Students/Faculty and Alumni.
- **Connection Workflow** — Request-and-Accept system to maintain professional boundaries.
- **Multi-Directional Lookups** — Connection states resolve robustly regardless of which user initiated the mentorship invite.
- **Search Optimization** — Search filters match display names (`otherName`) instead of raw hashed user IDs.

### 🛡️ Verified Alumni Directory
- **Advanced Filtering** — Search by batch, department, company, or skills.
- **Direct Connect** — Instant mentorship request system from within the directory cards.
- **Admin Verification** — Ensuring only authentic alumni can post jobs and success stories.

### 🔐 Multi-Provider Auth
- **LinkedIn Social Login** — Onboard professionals instantly via LinkedIn OIDC.
- **Role-Based Access (RBAC)** — Distinct dashboards for Student, Alumni, Faculty, and Admin.
- **Document Verification** — Secure ID card upload for student registration.

### 📧 Free Automated Email Welcome System
- **100% Free Automation** — Integrated Express REST APIs and Nodemailer with Gmail SMTP. Bypasses the need for paid cloud functions or expensive Firebase Blaze plans.
- **Role-Based Branding** — Beautiful, custom-designed premium HTML email templates sent automatically upon approval:
  - **Students**: Unlocks dashboards, events, jobs, and chat rooms.
  - **Alumni**: Highlights guest lectures, donation drives, and job postings.
  - **Faculty**: Outlines privileges to publish departmental news and coordinate directories.
- **Self-Healing Fallback** — In case the Express server is offline, the frontend dashboard automatically falls back to direct Firestore updates, ensuring administrators are never blocked.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 (Vite), Tailwind CSS |
| **Animations** | Framer Motion |
| **Backend API** | Node.js + Express REST API |
| **Auth** | Firebase Auth (Google, Facebook, LinkedIn OIDC) |
| **Database** | Firebase Firestore (Real-time listeners) |
| **Mail Delivery**| Nodemailer + Gmail SMTP |
| **Maps** | Leaflet.js + React-Leaflet |
| **Storage** | Firebase Storage |

---

## 🚀 How to Run the Project

AlumniConneXIE is structured into two separate modules, allowing independent deployment of frontend and backend.

### 💻 Frontend (React + Vite)
1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment**:
   Ensure you have a `.env` file in the `frontend` folder with your Firebase credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_FIREBASE_AUTH_DOMAIN=your_domain
   VITE_FIREBASE_PROJECT_ID=your_id
   VITE_FIREBASE_STORAGE_BUCKET=your_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
4. **Launch development server**:
   ```bash
   npm run dev
   ```
   The frontend will run at `http://localhost:5173`.

### 🎛️ Backend (Node.js + Express)
1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment**:
   Create a `.env` file in the `backend` folder:
   ```env
   PORT=5000
   NODE_ENV=development
   FIREBASE_PROJECT_ID=your-firebase-project-id
   
   # Free Email Configurations (Gmail SMTP)
   ADMIN_EMAIL=alumniconnect28@gmail.com
   ADMIN_EMAIL_PASS=your_16_character_google_app_password
   ```
4. **Launch dev server with Hot-Reload**:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000/api`.

---

## ⚡ Robustness & Core Stability

### Fail-Safe Date Parsing (`safeToDate` / `safeToMillis`)
To prevent random blank white-screen crashes caused by raw `.toDate()` and `.toMillis()` calls on non-standard date objects, ISO strings, offline-cached records, or mock data, the system routes all timestamps through a robust, central utility:
- `safeToDate(timestamp)`: Safely resolves Firestore Timestamps, standard JS Dates, numbers, and strings, returning a standard Javascript `Date` object or `null` gracefully.
- `safeToMillis(timestamp)`: Instantly translates varying timestamp formats to epoch milliseconds for bulletproof sorting.

This utility protects all core real-time subscriptions, including Job Postings, Success Milestones, public Announcements, and RSVP Events.

---

## 📁 Directory Structure

```text
Home_panal/
├── frontend/                  # React Frontend App
│   ├── public/                # Static assets
│   ├── src/                   # React components, pages & services
│   ├── package.json           # Frontend configurations
│   └── vite.config.js         # Vite configuration
│
└── backend/                   # Node/Express REST API
    ├── src/
    │   ├── config/            # Services configuration (Firebase Admin)
    │   ├── middlewares/       # Auth tokens & global error boundary
    │   ├── routes/            # Modular endpoint routing (admin, alumni)
    │   └── server.js          # Express server startup
    └── package.json           # Backend configurations
```

---

<div align="center">
  Made with ❤️ for the Xavier Institute of Engineering Community.
</div>
