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

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) `v18+`
- A Firebase project with Auth, Firestore, and Storage enabled.

### Installation

1. **Clone & Install**
   ```bash
   git clone https://github.com/nidhi808/Centralized-Alumni-Management-System.git
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file with your Firebase config:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

3. **Run Dev**
   ```bash
   npm run dev
   ```

---

## 📁 Project Structure

```
src/
├── components/          # Layouts, Sidebar, Map, Modals
├── context/             # AuthContext, ThemeProvider
├── data/                # Mock data & global constants
├── services/            # Firestore listeners, API calls
├── pages/
│   ├── admin/           # Admin Control Panel
│   ├── alumni/          # Portal & Networking
│   ├── faculty/         # Directory & Events
│   └── student/         # Mentorship & Jobs
```

---

<div align="center">
  Made with ❤️ for the Xavier Institute of Engineering Community.
</div>
