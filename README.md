# 🎓 AlumniConneXIE: Centralized Alumni Management System

<div align="center">

![Alumni Management System](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)

**A high-fidelity, hackathon-winning platform bridging students, faculty, alumni, and administrators for Xavier Institute of Engineering.**

[Features](#-key-features) · [Tech Stack](#️-tech-stack) · [Getting Started](#-getting-started) · [Project Structure](#-project-structure) · [Architecture](#-architecture)

</div>

---

## 📌 Overview

**AlumniConneXIE** is a premium, full-stack ecosystem designed to eliminate silos within the Xavier Institute of Engineering community. Built with a "Mobile-First & High-Fidelity" philosophy, it provides a seamless 4-way integration between Students, Faculty, Alumni, and Administrators.

From real-time mentorship chat to global location tracking, every feature is wrapped in a modern **Glassmorphic UI** that feels premium and responsive.

---

## ✨ Key Features

### 🌍 Global Alumni Map
- **Live Tracking** — Visualize the global footprint of XIE alumni.
- **Interactive Clusters** — Deep-dive into specific cities to see where graduates are working (Google, Microsoft, Amazon, etc.).
- **Synchronized Data** — Map locations are tied directly to the live alumni directory.

### 💬 Real-Time Mentorship Hub
- **1-to-1 Chat** — Secure, real-time messaging between Students/Faculty and Alumni.
- **Connection Workflow** — Request-and-Accept system to maintain professional boundaries.
- **Optimistic UI** — Instant message updates with smooth animations via Framer Motion.

### 🛡️ Verified Alumni Directory
- **Advanced Filtering** — Search by batch, department, company, or skills.
- **Direct Connect** — Instant mentorship request system from within the directory cards.
- **Admin Verification** — Ensuring only authentic alumni can post jobs and success stories.

### 🔐 Multi-Provider Auth
- **LinkedIn Social Login** — Professional onboarding via LinkedIn OIDC.
- **Role-Based Access (RBAC)** — Distinct dashboards for Student, Alumni, Faculty, and Admin.
- **Document Verification** — Secure ID card upload for student registration.

### 💰 Giving & Events
- **Transparent Donations** — Secure payment tracking with automated PDF receipts.
- **Success Feed** — A LinkedIn-style vertical feed of alumni career milestones.
- **Faculty Events** — RSVP system with QR code generation for campus entry.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 (Vite), Tailwind CSS |
| **Animations** | Framer Motion |
| **Auth** | Firebase Auth (Google, Facebook, LinkedIn OIDC) |
| **Database** | Firebase Firestore (Real-time listeners) |
| **Maps** | Leaflet.js + React-Leaflet |
| **Storage** | Firebase Storage |
| **Utilities** | Lucide Icons, React Icons, Canvas-Confetti |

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
   ```
4. **Launch dev server with Hot-Reload**:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000/api`.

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
    │   ├── routes/            # Modular endpoint routing (alumni, stats)
    │   └── server.js          # Express server startup
    └── package.json           # Backend configurations
```

---

## 🌟 Our Best Features

What sets **AlumniConneXIE** apart? Here are our top-tier highlights:

### 1. **Premium Glassmorphic UI/UX**
A futuristic, clean, and responsive design that uses semi-transparent layers and vibrant gradients. It’s not just an app; it’s an experience.

### 2. **Real-Time Global Networking Map**
A live, interactive map that tracks where XIE alumni are located across the world. It provides instant visual proof of the institute's global reach and impact.

### 3. **Smart Mentorship Chat System**
A secure, request-based messaging platform. Students and Faculty can browse the directory and request mentorship with a single click, unlocking a real-time chat room once connected.

### 4. **One-Click Professional Onboarding**
Integration with LinkedIn Social Auth ensures that alumni can join the platform in seconds, pulling their professional profile details automatically.

### 5. **Automated Donation & Receipting**
Alumni can support the institute via secure donation portals and instantly download professional PDF receipts generated on the fly.

---

<div align="center">
  Made with ❤️ for the Xavier Institute of Engineering Community.
</div>
