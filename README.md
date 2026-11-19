# 🎓 AlumniConneXIE: Centralized Alumni Management System

<div align="center">

![React 19](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![NodeJS](https://img.shields.io/badge/Node.js-v20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.0-FF0055?style=for-the-badge&logo=framer&logoColor=white)

**An enterprise-grade, full-stack institutional ecosystem connecting Students, Faculty, Alumni, and Administrators for Xavier Institute of Engineering (XIE).**

[Features](#-key-features) • [System Architecture](#-system-architecture) • [User Flow](#-user-flow-diagram) • [Tech Stack](#-tech-stack--libraries) • [Setup Guide](#-how-to-setup--run-the-project) • [API Docs](#-api-documentation) • [Future Scope](#-future-scope)

</div>

---

## 📑 Table of Contents
- [📌 The Real Problem & Why This Solution Matters](#-the-real-problem--why-this-solution-matters)
- [💡 Our Approach to Solving the Problem](#-our-approach-to-solving-the-problem)
- [🏛️ System Architecture](#-system-architecture)
- [🔄 User Flow Diagram](#-user-flow-diagram)
- [📡 How Communication Works](#-how-communication-works)
- [✨ Key Features Across Panels](#-key-features-across-panels)
- [🛠️ Tech Stack & Libraries](#-tech-stack--libraries)
- [🎨 Visual Showcase](#-visual-showcase)
- [📁 Project Structure](#-project-structure)
- [🔌 API Documentation](#-api-documentation)
- [🚀 How to Setup & Run the Project](#-how-to-setup--run-the-project)
- [🔮 Future Scope](#-future-scope)
- [⚖️ Copyright & License](#️-copyright--license)

---

## 📌 The Real Problem & Why This Solution Matters

### The Challenge
Higher education institutions like engineering colleges face significant challenges in managing and engaging their alumni networks:
1. **Fragmented & Stale Communication**: Alumni contact lists are dispersed across outdated Excel sheets, ad-hoc WhatsApp groups, and unstructured LinkedIn connections. College administrations lose track of graduates within 1–2 years of passing out.
2. **Student-Industry Disconnect**: Current engineering students lack a direct, verified channel to seek guidance, career advice, and industry referrals from alumni working in top companies (Google, Microsoft, Amazon, etc.).
3. **Verification & Credibility Deficit**: Impersonation and lack of roll-number/batch validation prevent trust. Anyone can claim alumni affiliation without authentic institutional vetting.
4. **Opaque Donations & No 80G Tax Receipts**: Alumni who wish to donate for campus labs, scholarships, or hackathons face friction, manual bank transfers, and no immediate Section 80G tax exemption receipts.
5. **No Centralized Career & Referral Hub**: Job vacancies and internship opportunities shared by alumni get buried in chat threads rather than listed in a dedicated college portal.

### Why AlumniConneXIE is the Solution
**AlumniConneXIE** bridges these institutional silos through a **unified, verified, and real-time platform**:
- **Strict Role-Based Access Control (RBAC)** across 4 distinct portals: **Admin**, **Alumni**, **Student**, and **Faculty**.
- **Automated Verification Pipeline**: College ID/PRN cards and graduation records are audited by college administrators before full access is unlocked.
- **Instant Zero-Cost Email Automation**: Nodemailer transactional emails deliver immediate welcome and activation links when accounts are verified.
- **Section 80G University Donation Portal**: Instant digital contribution processing with client-rendered, high-fidelity PDF tax exemption receipts.
- **Zero Fake Data Standard**: Live Firestore queries guarantee that every metric, chart, mentor card, and job posting represents authentic institutional data.

---

## 💡 Our Approach to Solving the Problem

```
┌────────────────────────────────────────────────────────────────────────┐
│                        OUR GUIDING ARCHITECTURE                       │
├─────────────────┬──────────────────┬─────────────────┬────────────────┤
│ 1. Zero Dummy   │ 2. Real-Time     │ 3. Bento-Grid   │ 4. Fallback    │
│    Data Policy  │    Reactivity    │    Design       │    Resilience  │
│ Live Firestore  │ Instant update   │ Clean, responsive│ Multi-provider │
│ sync for all    │ via onSnapshot   │ layout without   │ OAuth + direct │
│ stats & profiles│ without refresh  │ visual overlap   │ DB failovers   │
└─────────────────┴──────────────────┴─────────────────┴────────────────┘
```

1. **Enterprise Role Segregation**:
   - **Administrators** have complete oversight: approving users, curating job posts, managing events, reviewing donations, and publishing institution-wide announcements.
   - **Alumni** access networking tools, offer mentorship, post hiring opportunities, and track their alma mater's growth.
   - **Students** browse verified mentors, request 1-on-1 guidance, search jobs, and RSVP to college events.
   - **Faculty** coordinate academic departments, publish research opportunities, and interact with alumni.
2. **Event-Driven Reactive Data Layer**:
   - Leveraged Firebase Firestore's `onSnapshot` listeners to eliminate the need to poll servers or manually refresh pages. Changes made by admins or peers reflect instantly.
3. **Institutional Trust & Security**:
   - Firestore security rules protect collections against unauthorized writes, with helper functions (`isAdmin()`) enforcing strict administrative authority.
4. **Modern Bento-Grid UI**:
   - Clean, modular card layout with isolated negative margins for avatars, eliminating text overlapping and rendering seamless desktop and mobile experiences.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    %% Styling Definitions
    classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:2px,color:#0369A1;
    classDef gateway fill:#F3E8FF,stroke:#9333EA,stroke-width:2px,color:#6B21A8;
    classDef service fill:#FEF3C7,stroke:#D97706,stroke-width:2px,color:#92400E;
    classDef data fill:#DCFCE7,stroke:#16A34A,stroke-width:2px,color:#15803D;
    classDef ext fill:#FFE4E6,stroke:#E11D48,stroke-width:2px,color:#9F1239;

    subgraph CLIENT_LAYER["🖥️ Client Presentation Layer (React 19 + Vite)"]
        UI_ADMIN["Admin Portal<br/>(Approvals, Analytics, Logs)"]:::client
        UI_ALUMNI["Alumni Portal<br/>(Mentorship, Jobs, Profile)"]:::client
        UI_STUDENT["Student Portal<br/>(Network, Mentors, Events)"]:::client
        UI_FACULTY["Faculty Portal<br/>(Directory, Research, News)"]:::client
        STATE_CTX["AuthContext & UI State<br/>(React Hooks & Framer Motion)"]:::client
    end

    subgraph BACKEND_GATEWAY["⚙️ Backend API Gateway (Node.js + Express)"]
        AUTH_MW["Auth Middleware<br/>(Token Extraction & Dev Bypass)"]:::gateway
        ADMIN_ROUTE["Admin Router<br/>(/api/admin/approve-*)"]:::gateway
        AUTH_ROUTE["Auth Router<br/>(/api/auth/send-otp)"]:::gateway
        ALUMNI_ROUTE["Alumni Router<br/>(/api/alumni/*)"]:::gateway
    end

    subgraph FIREBASE_LAYER["☁️ Firebase Cloud Infrastructure"]
        FIRE_AUTH["Firebase Auth<br/>(Email/Pass, Google, LinkedIn OIDC)"]:::data
        FIRESTORE[("Cloud Firestore<br/>(Real-Time NoSQL Database)")]:::data
        STORAGE_BASE64["Storage & Image Engine<br/>(Lightweight Base64 Compression)"]:::data
        SEC_RULES["Firestore Security Rules<br/>(RBAC & Admin Privilege Checks)"]:::data
    end

    subgraph NOTIFICATION_ENGINE["📬 Notification & Output Services"]
        NODEMAILER["Nodemailer Engine<br/>(Gmail SMTP Relay)"]:::service
        PDF_ENGINE["Client PDF Generator<br/>(jsPDF + html2canvas)"]:::service
        MAP_ENGINE["MapLibre GL / Leaflet<br/>(GeoJSON Clustering)"]:::service
    end

    %% Client Interactions
    UI_ADMIN --> STATE_CTX
    UI_ALUMNI --> STATE_CTX
    UI_STUDENT --> STATE_CTX
    UI_FACULTY --> STATE_CTX

    %% Direct Firebase Subscriptions
    STATE_CTX <-->|"Real-Time Data Sync (onSnapshot)"| FIRESTORE
    STATE_CTX <-->|"Session & Credentials"| FIRE_AUTH
    STATE_CTX -->|"Photo / Cover Compression"| STORAGE_BASE64
    STATE_CTX -->|"Receipt Generation"| PDF_ENGINE
    STATE_CTX -->|"Geo Tracking"| MAP_ENGINE

    %% Backend API Invocations
    UI_ADMIN -->|"Admin Actions (HTTP POST)"| AUTH_MW
    AUTH_MW --> ADMIN_ROUTE
    AUTH_MW --> AUTH_ROUTE
    AUTH_MW --> ALUMNI_ROUTE

    %% Backend to Firebase & External Services
    ADMIN_ROUTE -->|"Verify & Unlock Status"| FIRESTORE
    ADMIN_ROUTE -->|"Trigger Access Granted Email"| NODEMAILER
    FIRESTORE --- SEC_RULES

    %% Outgoing Services
    NODEMAILER -->|"Automated HTML Mails"| EXT_USER["User Inbox (Gmail/College Email)"]:::ext
```

---

## 🔄 User Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as 🎓 New User (Student/Alumni/Faculty)
    participant UI as 💻 Frontend (React 19)
    participant Auth as 🔐 Firebase Auth
    participant DB as 🗄️ Cloud Firestore
    participant API as ⚙️ Express Backend
    participant Mail as 📧 Nodemailer (Gmail SMTP)
    actor Admin as 🛡️ College Administrator

    %% 1. Registration Phase
    Note over User, UI: Phase 1: Onboarding & Identity Capture
    User->>UI: Fills Registration Form (Batch, Roll No, Department, Photo)
    UI->>Auth: createUserWithEmailAndPassword() / Google OAuth
    Auth-->>UI: Returns User UID
    UI->>DB: setDoc(users/UID) with status: "pending"
    UI->>User: Redirects to /verification (Waiting Room)

    %% 2. Admin Verification Phase
    Note over Admin, API: Phase 2: Institutional Audit & Approval
    Admin->>UI: Accesses /admin/users (Directory & Verification)
    UI->>DB: onSnapshot(users where status == "pending")
    DB-->>UI: Real-Time Pending User List
    Admin->>UI: Clicks "Approve Access" Checkmark
    UI->>DB: updateDoc(users/UID, { status: "approved" })
    UI->>API: POST /api/admin/approve-alumni { alumniId, email, name }
    API->>Mail: sendMail() with branded "Access Granted" HTML template
    Mail-->>User: Delivers "🎓 Access Granted: Dashboard Unlocked" Email

    %% 3. Post-Approval Interaction Phase
    Note over User, DB: Phase 3: Active Networking & Mentorship
    User->>UI: Logs in to Dashboard (Status is now "approved")
    UI->>DB: Loads Live Real-Time Dashboard (Stats, Stories, Connections)
    User->>UI: Browses Mentorship Hub and clicks "Request Mentorship"
    UI->>DB: addDoc(connections, { requesterId, mentorId, status: "pending" })
    DB-->>UI: Instant reactive status update on Mentor's screen
    User->>UI: Contributes to College Fund and downloads 80G Tax Receipt (PDF)
```

---

## 📡 How Communication Works

AlumniConneXIE implements a **multi-channel, synchronized communication architecture**:

### 1. Real-Time 1-on-1 Mentorship Chat
- **Handshake Protocol**: Mentorship begins with a `connections` document. Once the mentor accepts, a private peer room is established.
- **WebSocket-like Reactivity**: Utilizes Firestore snapshot listeners (`onSnapshot`) to listen for new messages instantly without polling.
- **Bidirectional Lookup**: Connections query both `requesterId == uid` and `mentorId == uid` so either party can view their chat history seamlessly.

### 2. Free Automated Transactional Email Dispatcher
- **Zero-Cloud-Cost Design**: Built using Node.js and Nodemailer with an authenticated Gmail App Password relay, avoiding expensive serverless plan upgrades.
- **Dynamic HTML Templates**: Custom responsive email layouts dispatched automatically for:
  - **Account Verification Approved**: Sends direct dashboard login credentials.
  - **Job Referral Alerts**: Informs applicants of employer interest.
  - **Mentorship Request Updates**: Alerts mentors to incoming student requests.
- **Self-Healing Fallback**: If the Express backend server is undergoing maintenance, frontend transactions update Firestore directly, ensuring admins are never blocked.

### 3. College-Wide Announcements & Feed
- **Live Broadcast Feed**: Administrators publish official campus updates, alumni meets, and guest lecture invitations to the `announcements` collection.
- **Priority Badging**: Important updates are pinned to the top of Student and Alumni dashboards with timestamp badges.

---

## ✨ Key Features Across Panels

### 🛡️ Administrator Panel
- **User Directory & Verification Queue**: Approve or reject pending student, faculty, and alumni registrations with a single click.
- **Job Approval Workflow**: Vet alumni-submitted job openings before they appear on the student job board.
- **Executive Analytics**: Real-time aggregation of registered users by engineering department (Computer, IT, Electronics, Mechanical).
- **Event & Announcement Management**: Schedule campus reunions, webinars, and hackathons.
- **Donation Audit**: Real-time accounting of university contributions and alumni donors.

### 🎓 Alumni Panel
- **Interactive Alumni Geolocation Map**: Real-time visual tracking of alumni global distribution with city clusters.
- **Mentorship Management**: Accept or decline mentorship invites from students; toggle "Available for Mentoring" status.
- **Job & Internship Posting**: Post openings directly from their companies (Google, Stripe, etc.) to help current students.
- **80G University Donation Gateway**: Donate towards college labs, scholarships, and infrastructure with auto-generated tax exemption certificates.
- **Bento Profile Page**: Display current designation, company, passout batch, roll number, technical skills, and honors without visual overlaps.

### 🎒 Student Panel
- **Mentorship Discovery Hub**: Filter verified alumni mentors by technical domains (AI/ML, Web Dev, Cloud, System Design).
- **Verified Job Board**: Apply for jobs and internships posted directly by college alumni.
- **Direct Real-Time Chat**: Message approved mentors for resume reviews and interview preparation.
- **Institutional Identity Credentials**: Display official college PRN, academic year, and verified student status.

### 👩‍🏫 Faculty Panel
- **Departmental Directory**: Coordinate with alumni from specific engineering branches for guest sessions and curriculum feedback.
- **Research Collaboration**: Publish research papers, textbook publications, and invite alumni as industry co-investigators.
- **Student Mentorship Tracking**: Monitor student-alumni interactions to guide career development.

---

## 🛠️ Tech Stack & Libraries

### 💻 Frontend Architecture
| Category | Technology / Package | Purpose |
|:---|:---|:---|
| **Core Framework** | `React 19.0.0` | High-performance reactive UI rendering |
| **Build Tool** | `Vite 7.3.2` | Lightning-fast HMR and optimized production bundling |
| **Styling** | `Tailwind CSS 3.4.17` | Utility-first, responsive Glassmorphic design system |
| **Animations** | `Framer Motion 12.0.0` | Fluid page transitions, modal dialogs, and smooth micro-interactions |
| **Icons** | `React Icons 5.4.0` | Feather, FontAwesome, and Heroicons library |
| **Charts & Analytics**| `Chart.js 4.4.7` & `React-Chartjs-2` | Interactive departmental contribution and user growth charts |
| **Maps & Geo** | `MapLibre GL 6.19.0` & `Leaflet 1.9.4` | Interactive vector maps and alumni geolocation clustering |
| **PDF Generation** | `jsPDF 3.0.0` & `html2canvas 1.4.1` | Client-side 80G tax-compliant donation receipt rendering |
| **Security / Sanitization** | `DOMPurify 3.2.4` | XSS protection for rendered user bios and announcements |

### ⚙️ Backend & Cloud Services
| Category | Technology / Package | Purpose |
|:---|:---|:---|
| **Runtime** | `Node.js v20+` | Asynchronous server-side JavaScript environment |
| **Server Framework**| `Express 4.21.2` | RESTful API routing, middleware, and request handling |
| **Database** | `Google Cloud Firestore` | NoSQL real-time document database with live synchronization |
| **Authentication** | `Firebase Authentication` | Secure user auth via Email/Password, Google OAuth, and LinkedIn |
| **Email Relay** | `Nodemailer 6.10.0` | High-reliability Gmail SMTP transactional email engine |
| **Environment** | `dotenv 16.4.7` | Secure environment variable configuration |
| **CORS** | `cors 2.8.5` | Cross-Origin Resource Sharing security between frontend and backend |

---

## 🎨 Visual Showcase

| Screen / Feature | Description | Key Elements |
|:---|:---|:---|
| **Executive Hero Profile** | Redesigned Bento layout for Alumni, Students, and Faculty. | Isolated `-mt-20` avatar margin, zero cover text overlap, verified badges. |
| **Admin Verification Hub** | Centralized panel to review pending signups. | Roll number verification, one-click approve/reject, instant mail trigger. |
| **Interactive Mentorship Hub**| Real-time connection request cards. | Domain tags (AI/ML, Cloud), availability toggles, 1-to-1 live messaging. |
| **Global Alumni Map** | Interactive geospatial distribution of graduates. | City clusters, company indicators (Google, Microsoft, Amazon). |
| **80G University Donation Receipt** | Official Section 80G compliant PDF. | Unique receipt number, donor PAN, timestamp, college seal, signature. |

---

## 📁 Project Structure

```text
Home_panal/
├── backend/                               # Node.js + Express API Backend
│   ├── src/
│   │   ├── config/
│   │   │   └── firebase.js                # Firebase Admin SDK initialization
│   │   ├── middlewares/
│   │   │   └── auth.js                    # Bearer token verification & admin guards
│   │   ├── routes/
│   │   │   ├── admin.js                   # Student, faculty & alumni approval endpoints
│   │   │   ├── alumni.js                  # Alumni profile & statistics queries
│   │   │   ├── auth.js                    # OTP & authentication services
│   │   │   └── index.js                   # Unified route index & health check
│   │   └── server.js                      # Express application entry point
│   ├── .env                               # Backend environment secrets (SMTP, ports)
│   └── package.json                       # Backend dependencies & scripts
│
├── frontend/                              # React 19 + Vite Frontend Application
│   ├── public/                            # Static logos, favicon, and college assets
│   ├── src/
│   │   ├── components/                    # Reusable modular UI components
│   │   │   ├── alumni/                    # Alumni charts & impact statistics widgets
│   │   │   ├── ui/                        # Toast alerts, modals, dialogs, theme toggle
│   │   │   ├── AlumniMap.jsx              # Global interactive Leaflet / MapLibre map
│   │   │   └── DashboardLayout.jsx        # Glassmorphic sidebar navigation layout
│   │   ├── context/
│   │   │   └── AuthContext.jsx            # Global Firebase Auth state & user listeners
│   │   ├── pages/                         # Core role-based views
│   │   │   ├── admin/                     # Admin dashboard, user verification, job approvals
│   │   │   ├── alumni/                    # Alumni dashboard, mentorship hub, Bento profile
│   │   │   ├── faculty/                   # Faculty dashboard, research, profile
│   │   │   ├── student/                   # Student dashboard, mentorship network, profile
│   │   │   ├── Home.jsx                   # Public institutional landing page
│   │   │   ├── Register.jsx               # Multi-role verified onboarding form
│   │   │   └── RoleLogin.jsx              # Role-specific secure authentication
│   │   ├── services/                      # API client services (adminService, alumniService)
│   │   ├── firebase.js                    # Client-side Firebase SDK configuration
│   │   ├── App.jsx                        # Route switchers & protected route guards
│   │   └── main.jsx                       # React DOM entry point
│   ├── .env                               # Frontend environment secrets (Firebase config)
│   ├── tailwind.config.js                 # Tailwind design theme, colors & font styles
│   ├── vite.config.js                     # Vite build optimization & chunking settings
│   └── package.json                       # Frontend dependencies & build scripts
│
├── firestore.rules                        # Deployed Firestore database security rules
├── firestore.indexes.json                 # Composite Firestore index specifications
└── README.md                              # Comprehensive institutional documentation
```

---

## 🔌 API Documentation

Base URL: `http://localhost:5000/api`

### 1. Health Check
- **Endpoint**: `GET /health`
- **Description**: Verify backend server status and uptime.
- **Response**:
  ```json
  {
    "status": "healthy",
    "timestamp": "2026-11-20T03:30:00.000Z",
    "uptime": 124.5
  }
  ```

### 2. Approve Alumni Registration
- **Endpoint**: `POST /admin/approve-alumni`
- **Headers**: `Authorization: Bearer <ID_TOKEN>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "alumniId": "UID_1234567890",
    "email": "alumni.graduate@example.com",
    "name": "Miss Nidhi Vekhande"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "message": "Alumni approved and notification email sent successfully",
    "alumniId": "UID_1234567890"
  }
  ```

### 3. Approve Student Registration
- **Endpoint**: `POST /admin/approve-student`
- **Headers**: `Authorization: Bearer <ID_TOKEN>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "studentId": "UID_0987654321",
    "email": "student@student.xavier.ac.in",
    "name": "Student Name"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "message": "Student approved and notification email sent successfully",
    "studentId": "UID_0987654321"
  }
  ```

### 4. Approve Faculty Registration
- **Endpoint**: `POST /admin/approve-faculty`
- **Headers**: `Authorization: Bearer <ID_TOKEN>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "facultyId": "UID_5432167890",
    "email": "professor@xavier.ac.in",
    "name": "Dr. Professor"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "message": "Faculty approved and notification email sent successfully",
    "facultyId": "UID_5432167890"
  }
  ```

### 5. Send Email OTP Verification
- **Endpoint**: `POST /auth/send-otp`
- **Request Body**:
  ```json
  {
    "email": "applicant@student.xavier.ac.in",
    "role": "student"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "message": "Verification code dispatched to your email."
  }
  ```

---

## 🚀 How to Setup & Run the Project

### 📋 Prerequisites
- **Node.js**: `v18.x` or `v20.x` installed ([Download Node.js](https://nodejs.org/))
- **npm**: `v9.x` or `v10.x`
- **Firebase Account**: Free Spark or Blaze plan project ([Firebase Console](https://console.firebase.google.com/))
- **Gmail Account**: With a 16-character **App Password** for automated Nodemailer notifications.

---

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/nidhi808/Centralized-Alumni-Management-System.git
cd Centralized-Alumni-Management-System
```

---

### 2️⃣ Configure the Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in `backend/`:
   ```env
   PORT=5000
   NODE_ENV=development
   FIREBASE_PROJECT_ID=alumni-management-system-xie

   # Automated Free Email Configuration (Gmail SMTP)
   ADMIN_EMAIL=alumniconnect28@gmail.com
   ADMIN_EMAIL_PASS=your_16_char_google_app_password
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The backend will boot up at `http://localhost:5000`.*

---

### 3️⃣ Configure the Frontend

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in `frontend/`:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=alumni-management-system-xie.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=alumni-management-system-xie
   VITE_FIREBASE_STORAGE_BUCKET=alumni-management-system-xie.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```
4. Start the frontend application:
   ```bash
   npm run dev
   ```
   *Open `http://localhost:5173` in your browser.*

---

### 4️⃣ Deploy Firestore Security Rules (Optional / Production)
To deploy the included database protection rules:
```bash
firebase deploy --only firestore:rules
```

---

## 🔮 Future Scope

1. **🤖 AI-Driven Mentorship Matching**:
   - Utilize Large Language Model (LLM) embeddings to automatically match students with alumni mentors based on skill compatibility, target career paths, and past project interests.
2. **⛓️ Blockchain-Backed Credential Verification**:
   - Issue tamper-proof, cryptographically signed degree certificates and verified alumni badges to eliminate fraud.
3. **📱 Native Mobile Application (React Native)**:
   - Provide iOS and Android mobile apps with native push notifications for incoming mentor chats, event RSVPs, and job alerts.
4. **🏢 Corporate CSR & Endowment Portal**:
   - Expand donation modules into a corporate CSR matching gateway, enabling institutional alumni to secure matching gifts from employers like Google, Microsoft, and Tata Consultancy Services.

---

## ⚖️ Copyright & License

```
Copyright (c) 2026 Miss Nidhi Vekhande. All rights reserved.
Xavier Institute of Engineering (XIE), Mumbai.
```

This project was architected, designed, and developed for the **Xavier Institute of Engineering Community**. Unauthorized reproduction, redistribution, or modification of this software without explicit permission is strictly prohibited.

<div align="center">
  <sub>Engineered with precision for Xavier Institute of Engineering.</sub>
</div>
