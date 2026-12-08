# 🎓 AlumniConneXIE — Comprehensive Project Documentation

> **Master Technical & Functional Reference**  
> **Project Title:** AlumniConneXIE: Centralized Alumni Management System  
> **Institution:** Xavier Institute of Engineering (XIE), Mahim (W), Mumbai  
> **Architecture:** React 19 (Vite) + Node.js/Express + Firebase Cloud Platform (Auth, Firestore, Admin SDK) + Nodemailer SMTP  
> **Repository:** `Centralized-Alumni-Management-System` (`main` branch)

---

## 📑 Table of Contents

1. [Executive Overview & Problem Statement](#1-executive-overview--problem-statement)
2. [Core Architectural Principles](#2-core-architectural-principles)
3. [Complete Technology Stack & Dependencies](#3-complete-technology-stack--dependencies)
4. [High-Level System Architecture & Data Flow](#4-high-level-system-architecture--data-flow)
5. [Server, Proxy, DNS & Hosting Infrastructure](#5-server-proxy-dns--hosting-infrastructure)
6. [Role-Based Access Control (RBAC) & Verification Lifecycle](#6-role-based-access-control-rbac--verification-lifecycle)
7. [Complete Application Route Map](#7-complete-application-route-map)
8. [Module-by-Module Deep Dive](#8-module-by-module-deep-dive)
9. [Cloud Firestore Data Model & Collections](#9-cloud-firestore-data-model--collections)
10. [Backend REST API Reference](#10-backend-rest-api-reference)
11. [Environment Setup, Commands & Deployment](#11-environment-setup-commands--deployment)
12. [Project Directory Tree](#12-project-directory-tree)
13. [Known Architectural Boundaries & Future Engineering Backlog](#13-known-architectural-boundaries--future-engineering-backlog)

---

## 1. Executive Overview & Problem Statement

**AlumniConneXIE** is a centralized, real-time institutional web platform built for **Xavier Institute of Engineering (XIE)** to connect **Students**, **Alumni**, **Faculty**, and **Administrators** inside one verified digital ecosystem.

### Institutional Challenges Addressed
1. **Fragmented Alumni Records:** Alumni contact details historically live across disconnected spreadsheets, informal messaging groups, and external social networks, causing loss of institutional contact within 1–2 years of graduation.
2. **Unverified Identity Claims:** Open portals without institutional vetting allow impersonation by users outside the college community.
3. **Structured Mentorship & Placement Friction:** Current engineering students need an authenticated channel to find verified graduates in target domains, request mentorship, and access alumni-referred job openings.
4. **Manual Donation & Receipt Handling:** Alumni contributions for scholarships, campus infrastructure, and research lack immediate digital record-keeping and structured tax exemption receipt generation.
5. **Departmental Silos:** Faculty need streamlined tools to coordinate departmental alumni speakers, events, announcements, and academic project guidance.

---

## 2. Core Architectural Principles

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ALUMNICONNEXIE DESIGN PILLARS                           │
├──────────────────┬──────────────────┬──────────────────┬────────────────────┤
│ 1. Real-Time     │ 2. Dual-Stage    │ 3. Graceful      │ 4. Zero-Cost       │
│    Reactivity    │    Verification  │    Resilience    │    Cloud Footprint │
│                  │                  │                  │                    │
│ Firestore        │ Email OTP +      │ Frontend writes  │ Gmail SMTP App     │
│ onSnapshot()     │ Admin Document   │ + RAM/Firestore  │ Password relay &   │
│ live listeners   │ approval gate    │ dual OTP tiers   │ OSM/Leaflet tiles  │
└──────────────────┴──────────────────┴──────────────────┴────────────────────┘
```

- **Real-Time Synchronization (`onSnapshot`):** Rather than polling REST APIs for feed updates, messages, job approvals, or user settings, client dashboards subscribe directly to Firestore query listeners (`onSnapshot`), propagating mutations instantaneously across active browsers.
- **Dual-Stage Identity Trust:** New registrants first prove email ownership via a 6-digit OTP (`POST /api/auth/send-otp` & `POST /api/auth/verify-otp`) and then wait in a locked verification room (`pending` / `pending_admin_approval`) until an Administrator approves their profile.
- **Self-Healing Backend Fallback:** When approving accounts in the Admin Panel, the frontend writes the `status: 'approved'` state to Cloud Firestore and dispatches an email trigger to the Express backend (`/api/admin/approve-*`). If the backend server is offline or Firebase Admin credentials are unconfigured locally, email notifications gracefully skip without corrupting the user approval state.
- **Zero-Cost Media & Tile Rendering:** Profile avatars are resized and compressed client-side using HTML5 `<canvas>` (`Register.jsx`: `maxWidth = 350`, JPEG `quality = 0.8`) into lightweight Base64 data URLs to eliminate expensive cloud storage egress, while the Global Alumni Map uses Leaflet + `react-leaflet-cluster` with Google Maps and OpenStreetMap tile endpoints requiring no billing key.

---

## 3. Complete Technology Stack & Dependencies

### 3.1 Frontend (`frontend/package.json`)
| Package / Technology | Version | Purpose in AlumniConneXIE |
|:---|:---|:---|
| **React** (`react`, `react-dom`) | `^19.2.0` | Component-based SPA UI with `lazy()` route code-splitting and `Suspense` |
| **Vite** (`vite`, `@vitejs/plugin-react`) | `^7.3.1` / `^5.1.1` | Fast ES module dev server (HMR on port `5173`) and Rollup production bundler |
| **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`) | `^4.1.18` | Utility-first styling, responsive grid cards, and class-based dark mode |
| **React Router DOM** (`react-router-dom`) | `^7.13.0` | Client-side routing and `<ProtectedRoute>` role/status enforcement |
| **Firebase Web SDK** (`firebase`) | `^12.9.0` | Client Authentication, Cloud Firestore `onSnapshot` sync, Cloud Storage refs |
| **Framer Motion** (`framer-motion`) | `^12.37.0` | Spring animations, modal transitions, and tab switching (`AnimatePresence`) |
| **Leaflet & React-Leaflet** (`leaflet`, `react-leaflet`, `react-leaflet-cluster`) | `^1.9.4` / `^5.0.0` / `^4.1.3` | Interactive global alumni geolocation map with animated pulse markers & dynamic clustering |
| **Recharts** (`recharts`) | `^3.8.0` | Interactive analytics bar/pie visualizations in Admin, Faculty, and Alumni dashboards |
| **jsPDF & html2canvas** (`jspdf`, `html2canvas`, `html-to-image`) | `^4.2.1` / `^1.4.1` / `^1.11.13` | Client-side A4 Section 80G Donation Tax Receipt PDF synthesis |
| **QRCode.React** (`qrcode.react`) | `^4.2.0` | QR code generation for receipts, credentials, and event passes |
| **React Icons** (`react-icons`) | `^5.5.0` | Consistent FontAwesome (`fa`) and Feather (`fi`) iconography |
| **ESLint** (`eslint`, `eslint-plugin-react-hooks`) | `^9.39.1` | Static code quality and React Hook dependency verification |

### 3.2 Backend (`backend/package.json`)
| Package / Technology | Version | Purpose in AlumniConneXIE |
|:---|:---|:---|
| **Node.js (ESM)** | ES Modules (`"type": "module"`) | Asynchronous API gateway runtime on port `5000` |
| **Express.js** (`express`) | `^4.21.2` | REST API routing, JSON body parsing, middleware pipeline |
| **Firebase Admin SDK** (`firebase-admin`) | `^13.0.2` | Privileged Firestore read/write (`otps`, `users`) and server-side JWT ID token verification |
| **Nodemailer** (`nodemailer`) | `^8.0.10` | Transactional HTML email delivery over Gmail SMTP (`service: 'gmail'`) |
| **Helmet** (`helmet`) | `^8.0.0` | Automatic HTTP security response headers (`nosniff`, frameguard, HSTS, etc.) |
| **CORS** (`cors`) | `^2.8.5` | Strict dynamic origin whitelisting across localhost and Firebase Hosting domains |
| **Express Rate Limit** (`express-rate-limit`) | `^8.7.5` | Multi-tier sliding-window request throttling per client IP |
| **Morgan** (`morgan`) | `^1.10.0` | HTTP request/status logging (`dev` format) |
| **Dotenv** (`dotenv`) | `^16.4.7` | Environment variable loading from `backend/.env` |
| **Nodemon** (`nodemon`) | `^3.1.9` | Live reload during backend local development |

---

## 4. High-Level System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer (React 19 + Vite SPA - Port 5173)"]
        PublicUI["Public Portal<br>(Home, Map, Register, RoleLogin)"]
        StudentUI["Student Portal<br>(Dashboard, Network, Chat, Settings)"]
        AlumniUI["Alumni Portal<br>(Mentorship, Jobs, Donations, Settings)"]
        FacultyUI["Faculty Portal<br>(Events, Research/Jobs, Chat, Settings)"]
        AdminUI["Admin Portal<br>(Approvals, Analytics, Helpdesk, Settings)"]
        AuthCtx["AuthContext + ProtectedRoute"]
    end

    subgraph BackendLayer["Backend API Gateway (Node.js + Express - Port 5000)"]
        SecMW["Helmet + Dynamic CORS + General Limiter"]
        AuthMW["Auth Middleware<br>(requireAuth / requireAdmin)"]
        AuthRouter["/api/auth/*<br>(send-otp, verify-otp + OTP Limiters)"]
        AdminRouter["/api/admin/*<br>(approve-student, approve-alumni, approve-faculty)"]
        AlumniRouter["/api/alumni/*<br>(profile, stats)"]
    end

    subgraph CloudLayer["Firebase Cloud Infrastructure"]
        FireAuth["Firebase Authentication<br>(Email/Pass, Google OAuth, LinkedIn OIDC)"]
        Firestore[("Cloud Firestore<br>(NoSQL Real-Time DB + otps collection)")]
        SecRules["firestore.rules<br>(RBAC + Client Deny on /otps)"]
    end

    subgraph ExternalServices["External Relays & Client Engines"]
        SMTP["Gmail SMTP Relay<br>(Nodemailer STARTTLS)"]
        PDF["jsPDF Engine<br>(A4 Section 80G Receipts)"]
        Tiles["Google Maps / OSM Tile Servers<br>(Leaflet Map)"]
    end

    PublicUI --> AuthCtx
    StudentUI --> AuthCtx
    AlumniUI --> AuthCtx
    FacultyUI --> AuthCtx
    AdminUI --> AuthCtx

    AuthCtx -->|"Auth Credentials & Tokens"| FireAuth
    AuthCtx -->|"onSnapshot() & CRUD"| Firestore
    SecRules -.->|"Enforces Read/Write Policy"| Firestore

    PublicUI -->|"POST /api/auth/send-otp & verify-otp"| SecMW
    AdminUI -->|"POST /api/admin/approve-*"| SecMW
    SecMW --> AuthMW
    SecMW --> AuthRouter
    AuthMW --> AdminRouter
    AuthMW --> AlumniRouter

    AuthRouter -->|"Read/Write /otps + RAM Fallback"| Firestore
    AdminRouter -->|"Update users/{uid} status"| Firestore
    AuthRouter -->|"OTP HTML Emails"| SMTP
    AdminRouter -->|"Approval HTML Emails"| SMTP

    AlumniUI -->|"Client-Side Generation"| PDF
    PublicUI -->|"XYZ Map Tiles"| Tiles
```

### Hybrid BaaS + Custom API Gateway Pattern
AlumniConneXIE deliberately separates **low-latency real-time data** from **privileged/secret server workflows**:
- **Direct Client ⇄ Firebase Paths:** User profiles, announcements ticker, events, mentorship chats, job listings, and live settings updates flow directly over WebSockets/HTTP2 via the Firebase Web SDK, constrained by `firestore.rules`.
- **Client ➔ Express Backend Paths:** Operations requiring **server-side secrets** (Gmail App Password for Nodemailer SMTP) or **protected ephemeral stores** (`otps` collection locked to client SDKs via `allow read, write: if false;`) execute through the Express API Gateway (`http://localhost:5000/api/*`).

---

## 5. Server, Proxy, DNS & Hosting Infrastructure

Understanding the runtime networking topology of AlumniConneXIE helps clarify where requests terminate in development versus production:

| Infrastructure Layer | Local Development Mode | Production Deployment Mode |
|:---|:---|:---|
| **Web / Frontend Server** | **Vite Dev Server** serving React 19 + HMR on `http://localhost:5173` (or `127.0.0.1:5173`) | **Firebase Hosting Global CDN** (`alumniconnexie.web.app` / `alumniconnect-55eb6.web.app`) serving pre-built immutable hashed static assets (`dist/`) |
| **Application API Server** | **Node.js + Express (`backend/src/server.js`)** listening directly on `http://localhost:5000` (`PORT=5000`) | Deployable to **Render / Railway / Google Cloud Run / Cloud Functions** with `NODE_ENV=production` and `CLIENT_URL` set |
| **Reverse Proxy / Edge Termination** | Direct localhost origin-to-origin HTTP calls allowed via CORS whitelist; no separate Nginx/Vite proxy configured in `vite.config.js` | Firebase Hosting's **Google Cloud Edge Load Balancer (GFE)** terminates HTTPS/TLS 1.3 and forwards static assets; API requests hit backend TLS proxy |
| **DNS Resolution** | Local OS loopback resolver (`localhost` / `127.0.0.1`) | Managed **Cloud DNS & Anycast Edge IPs** resolving `.web.app` / `.firebaseapp.com` and Google API domains (`firestore.googleapis.com`, `identitytoolkit.googleapis.com`) |
| **Database & Auth Engine** | Remote Google Cloud **Firebase Project (`alumniconnect-55eb6`)** accessed directly from browser and `firebase-admin` SDK | Same managed multi-tenant Google Cloud Firestore & Identity Platform |
| **Transactional Email Relay** | **Gmail SMTP (`smtp.gmail.com`)** over STARTTLS (ports `587` / `465`) via Nodemailer | Same authenticated SMTP relay (extensible to SendGrid/Resend for >500–2,000 daily emails) |

---

## 6. Role-Based Access Control (RBAC) & Verification Lifecycle

AlumniConneXIE enforces strict **4-Role Isolation** managed inside `AuthContext.jsx`, `ProtectedRoute.jsx`, and `firestore.rules`:

```mermaid
sequenceDiagram
    autonumber
    actor User as "New Registrant"
    participant Reg as "Register.jsx"
    participant API as "Express /api/auth"
    participant Auth as "Firebase Auth"
    participant DB as "Cloud Firestore"
    actor Admin as "XIE Administrator"

    Note over User, API: Stage 1 — Email Ownership Proof
    User->>Reg: Enters email & clicks Send OTP
    Reg->>API: POST /api/auth/send-otp
    API->>DB: Save 6-digit OTP in /otps/{email} (10m TTL)
    API-->>User: Sends Branded HTML OTP Email
    User->>Reg: Submits 6-digit OTP
    Reg->>API: POST /api/auth/verify-otp
    API-->>Reg: Verified! Deletes OTP doc (Anti-Replay)

    Note over User, DB: Stage 2 — Account Creation & Waiting Gate
    Reg->>Auth: createUserWithEmailAndPassword(email, pass)
    Auth-->>Reg: Returns UID
    Reg->>DB: setDoc(users/UID) with role & pending status
    Reg->>User: Redirects to Waiting/Verification Room

    Note over Admin, DB: Stage 3 — Institutional Audit & Unlock
    Admin->>DB: Reviews Roll No / Batch / ID in /admin/users
    Admin->>DB: Approves user (status -> "approved")
    Admin->>API: POST /api/admin/approve-{role}
    API-->>User: Delivers "Access Granted" Welcome Email
    User->>Auth: Logs into unlocked Role Dashboard
```

### Role Onboarding Status Rules (`AuthContext.jsx` & `ProtectedRoute.jsx`)
| Role | Initial `status` at Signup | Locked Route While Unapproved | Unlocked Home Route After Approval |
|:---|:---|:---|:---|
| **`student`** | `'pending_admin_approval'` | `/student/waiting-room` | `/student/dashboard` |
| **`alumni`** | `'pending'` | `/alumni/verification` | `/alumni/portal` |
| **`faculty`** | `'approved'` (at email signup; waiting gate supported for `'pending'` / `'pending_admin_approval'`) | `/faculty/verification` | `/faculty/dashboard` |
| **`admin`** | `'approved'` | N/A (Direct privilege check) | `/admin/dashboard` |

> Note: `<ProtectedRoute allowedRoles={[...]} />` inspects `currentUser`, `userRole`, and `userStatus` simultaneously. If an approved Student tries to visit `/admin/dashboard` or `/alumni/portal`, they are immediately redirected back to `/student/dashboard`. Conversely, a pending Alumni user is trapped on `/alumni/verification` until an administrator flips their status.

---

## 7. Complete Application Route Map

All routes are defined in [`frontend/src/App.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/App.jsx) using React `lazy()` code-splitting:

### 7.1 Public Routes
| Path | Component | Purpose |
|:---|:---|:---|
| `/` | `Home.jsx` | Public landing page: Navbar, live Announcements Ticker, Hero Slider, Events Grid, Campus Gallery, Top Alumni Showcase, Interactive Global Alumni Map, FAQ, Footer |
| `/register` | `Register.jsx` | Multi-role onboarding form with Email OTP verification, academic fields, and `<canvas>` Base64 photo compression |
| `/login` | `LoginSelector.jsx` | Role selection gateway (Admin, Faculty, Student, Alumni) |
| `/login/:role` | `RoleLogin.jsx` | Role-branded login (Email/Pass, Google, LinkedIn OIDC, 30-min lockout guard, Forgot Password modal) |

### 7.2 Student Portal Routes (`allowedRoles={['student']}`)
- `/student-dashboard` ➔ Redirects to `/student/dashboard`
- `/student/waiting-room` ➔ `StudentWaitingRoom.jsx` (Active when `userStatus === 'pending_admin_approval'`)
- `/student/dashboard` ➔ `StudentHome.jsx`
- `/student/events` ➔ `StudentEvents.jsx` (Browse workshops/events & RSVP)
- `/student/network` ➔ `StudentAlumniNetwork.jsx` (Discover verified alumni mentors)
- `/student/chat` ➔ `StudentChat.jsx` (Real-time 1-on-1 mentorship messaging)
- `/student/helpdesk` ➔ `StudentHelpdesk.jsx` (Feedback & bug report submission)
- `/student/profile` ➔ `StudentProfile.jsx`
- `/student/settings` ➔ `StudentSettings.jsx` (Renders `InstitutionalSettings role="student"`)

### 7.3 Alumni Portal Routes (`allowedRoles={['alumni']}`)
- `/alumni-dashboard` ➔ Redirects to `/alumni/portal`
- `/alumni/verification` ➔ `AlumniVerification.jsx` (Active when `userStatus === 'pending'`)
- `/alumni/portal` ➔ `AlumniDashboard.jsx` (Executive KPI cards, Recharts analytics, success feed)
- `/alumni/mentorship` ➔ `AlumniMentorship.jsx` (Accept/decline incoming student requests)
- `/alumni/chat` ➔ `AlumniChat.jsx` (1-on-1 real-time peer & student chat)
- `/alumni/jobs` ➔ `AlumniJobs.jsx` (Post corporate jobs/referrals for admin review)
- `/alumni/network` ➔ `AlumniDirectory.jsx` (Explore alumni across batches)
- `/alumni/events` ➔ `AlumniEvents.jsx` (Campus reunions & RSVPs)
- `/alumni/donate` ➔ `AlumniDonation.jsx` (Contribution gateway & Section 80G A4 PDF certificates)
- `/alumni/profile` ➔ `AlumniProfile.jsx` (Bento-grid profile with non-overlapping `-mt-20` avatar)
- `/alumni/settings` ➔ `AlumniSettings.jsx` (Renders `InstitutionalSettings role="alumni"`)

### 7.4 Faculty Portal Routes (`allowedRoles={['faculty']}`)
- `/faculty-dashboard` ➔ Redirects to `/faculty/dashboard`
- `/faculty/verification` ➔ `FacultyVerification.jsx`
- `/faculty/dashboard` ➔ `FacultyDashboard.jsx` (Department alumni, pending verifications, student metrics)
- `/faculty/events` ➔ `FacultyEvents.jsx` (Create campus/dept events + auto-publish announcements)
- `/faculty/announcements` ➔ `FacultyAnnouncements.jsx`
- `/faculty/jobs` ➔ `FacultyJobs.jsx`
- `/faculty/alumni` ➔ `FacultyAlumniDirectory.jsx`
- `/faculty/chat` ➔ `FacultyChatHub.jsx`
- `/faculty/profile` ➔ `FacultyProfile.jsx`
- `/faculty/settings` ➔ `FacultySettings.jsx` (Renders `InstitutionalSettings role="faculty"`)
- `/faculty/donate` ➔ `FacultyDonation.jsx`

### 7.5 Admin Portal Routes (`allowedRoles={['admin']}`)
- `/admin-dashboard` ➔ Redirects to `/admin/dashboard`
- `/admin/dashboard` ➔ `AdminDashboard.jsx` (Live platform telemetry & Recharts overview)
- `/admin/jobs` ➔ `AdminJobApproval.jsx` (Vet & approve/reject submitted job postings)
- `/admin/users` ➔ `AdminUsers.jsx` (Approve/reject/delete students, alumni, faculty; triggers approval email API)
- `/admin/analytics` ➔ `AdminAnalytics.jsx`
- `/admin/events` ➔ `AdminEvents.jsx`
- `/admin/inbox` ➔ `AdminInbox.jsx` (`admin_messages` management)
- `/admin/helpdesk` ➔ `AdminHelpdesk.jsx` (Review student `feedbacks` and `bug_reports`)
- `/admin/announcements` ➔ `AdminAnnouncements.jsx` (Broadcast global notices)
- `/admin/success-feed` ➔ `AdminSuccessFeed.jsx` (Curate `success_feed` highlights)
- `/admin/donations` ➔ `AdminDonations.jsx` (Institution-wide endowment ledger)
- `/admin/settings` ➔ `AdminSettings.jsx` (Renders `InstitutionalSettings role="admin"`)

---

## 8. Module-by-Module Deep Dive

### 8.1 Universal Real-Time Institutional Settings (`InstitutionalSettings.jsx`)
Rebuilt across all 4 roles (`AdminSettings`, `FacultySettings`, `StudentSettings`, `AlumniSettings`) to replace earlier non-persistent forms with live bidirectional Firestore synchronization (`onSnapshot(doc(db, 'users', currentUser.uid))`):
1. **Personal & Academic Identity:** Full Name, Email, Phone, Department/Branch, Passout Batch, Roll No / PRN, Employee ID, Location, Bio, LinkedIn, and GitHub URLs.
2. **Role-Specific Institutional Controls:**
   - **Alumni:** *Available for Mentoring* (`availableForMentoring`), *Open for Company Referrals* (`openForReferrals`), Current Company, and Designation.
   - **Student:** *Target Career Track* selector (`Software Development`, etc.).
   - **Faculty:** *Willing to Guide B.E. Final Year Projects* (`willingToGuideProjects`), Research Areas / Specializations.
   - **Admin:** Global Campus *Maintenance Mode* toggle (`maintenanceMode`) and *System Broadcast Banner* (`systemBanner`).
3. **Security & Credentials:** Live session/device context, TLS 1.3 indicator, and in-app password change (`EmailAuthProvider.credential` ➔ `reauthenticateWithCredential` ➔ `updatePassword`).
4. **Directory & Peer Privacy:** Immediate toggles persisted under `privacySettings` (`showInDirectory`, `hidePhoneNumber`, `showAcademicRecords`, `showResearchPublicly`).
5. **Notification Preferences:** Granular email/in-app switches persisted under `notificationPreferences` (`emailMentorship`, `emailChatMessages`, `emailEvents`, `emailJobs`, `emailAnnouncements`, `browserPush`).
6. **Account Lifecycle & GDPR Data Export:** 1-click JSON export (`handleExportData`) bundling Firebase account metadata, profile fields, privacy settings, and notification preferences into a downloadable `.json` archive.

### 8.2 Interactive Global Alumni Map (`AlumniMap.jsx`)
- Powered by **Leaflet** + **`react-leaflet`** + **`react-leaflet-cluster`**.
- Renders custom animated ping markers (`customMarkerIcon`) and dynamic cluster badges scaling by marker density (`count > 10`, `count > 50`).
- Supports 3 instant tile layer switchers requiring **zero paid API keys**:
  - **Google Maps Roadmap:** `https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}`
  - **Google Satellite Hybrid:** `https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}`
  - **OpenStreetMap:** `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`

### 8.3 Section 80G Donation & A4 PDF Receipt Generator (`AlumniDonation.jsx` & `donationService.js`)
- Categorized institutional funds: *Student Scholarships*, *Campus Infrastructure*, *Research & Innovation*, and *General Fund*.
- Supports anonymous giving toggle and live personal contribution history via `subscribeToMyDonations`.
- Uses **`jsPDF`** to generate official A4 (`210mm × 297mm`) PDF receipts complete with XIE letterhead, AICTE/NBA accreditation info, Trust Registration reference, Indian numbering amount-to-words conversion (`Lakhs` / `Crores`), transaction ID, and timestamp.

### 8.4 Transactional Email Engine (`backend/src/routes/auth.js` & `admin.js`)
- Built with **Nodemailer** over Gmail SMTP (`ADMIN_EMAIL` + 16-character `ADMIN_EMAIL_PASS` App Password).
- Dispatches responsive inline-styled HTML emails for:
  1. **6-Digit Registration OTP Verification** (`POST /api/auth/send-otp`)
  2. **Student Account Approved** (`POST /api/admin/approve-student`)
  3. **Alumni Account Approved** (`POST /api/admin/approve-alumni`)
  4. **Faculty Account Approved** (`POST /api/admin/approve-faculty`)
- Specifically catches Gmail daily quota exhaustion (`550 5.4.5` / `Daily user-sending quota exceeded`) returning HTTP `503` cleanly without crashing the Node process.

---

## 9. Cloud Firestore Data Model & Collections

All collection names referenced in `firestore.rules` and `frontend/src/services/*.js`:

| Collection | Access Pattern | Key Document Fields & Purpose |
|:---|:---|:---|
| **`users/{userId}`** | Auth Read; Owner Create; Owner/Admin Update; Admin Delete | `email`, `name`/`displayName`, `role`, `status`, `dept`/`department`, `batch`, `rollNumber`, `company`, `designation`, `rsvps[]`, `privacySettings{}`, `notificationPreferences{}`, `createdAt`, `approvedAt` |
| **`otps/{email}`** | **Backend Admin SDK Only** (`allow read, write: if false` for clients) | `otp` (6-digit string), `expiresAt` (epoch ms, +10 min), `createdAt`, `attempts` (failed verification counter, max 5) |
| **`events/{eventId}`** | Auth Read; Non-Student Create; Author Update/Delete | `title`, `description`, `dept`, `authorId`, `attendees` (atomic counter), `status`, `createdAt`, plus subcollection `attendees/{userId}` |
| **`announcements/{id}`** | Public Read (`if true`); Non-Student Create; Author Update/Delete | `title`, `content`, `type`, `eventId`, `targetAudience`, `dept`, `authorId`, `createdAt` |
| **`jobs/{jobId}`** | Auth Read; Non-Student Create/Update/Delete | Job title, company, description, poster UID, `status` (`pending_admin_approval` / `approved` / `rejected`), `rejectReason`, timestamps |
| **`connections/{id}`** | Auth Read/Create/Update; Admin Delete | Mentorship handshake records linking `requesterId` (student) and `mentorId` (alumni) |
| **`chats/{chatId}`** | Auth Read/Write | Peer conversation rooms with subcollection `messages/{messageId}` |
| **`donations/{id}`** | Auth Read/Write | `donorId`, `donorRole`, `donorName`, `amount`, `category`, `message`, `status`, `createdAt` |
| **`success_stories/{id}`** | Auth Read/Create; Owner (`userId`) Update/Delete | `userId`, `authorName`, `authorRole`, `avatar`, `content`, `type`, `likes`, `comments`, `tags`, `timestamp` |
| **`success_feed/{id}`** | Auth Read/Create/Update/Delete | Admin-curated featured alumni achievements (`name`, `achievement`, `company`, `role`, `dept`, `createdAt`) |
| **`event_rsvps/{id}`** | Auth Read/Write | Event registration records |
| **`job_applications/{id}`** | Auth Read/Write | Student applications to posted vacancies |
| **`notifications/{id}`** | Frontend job alert writes (`adminService.js`) | `userId`, `type` (`job_approved` / `job_rejected`), `message`, `read`, `createdAt` |
| **`admin_messages/{id}`** | Admin-only Read/Write (`isAdmin()`) | Direct institutional inbox communications |
| **`feedbacks/{id}`** & **`bug_reports/{id}`** | Auth Read/Write | Student helpdesk tickets and issue reports |

---

## 10. Backend REST API Reference

Base URL: `http://localhost:5000/api` (Protected globally by `helmet`, dynamic `cors`, and `generalLimiter` = 100 req / 15 min per IP).

| Method & Endpoint | Rate Limiter / Middleware | Request Payload | Success Response |
|:---|:---|:---|:---|
| `GET /api/health` | `generalLimiter` | *None* | `200 OK`: `{ status: "healthy", timestamp, uptime }` |
| `POST /api/auth/send-otp` | `otpSendLimiter` (5 req / 15 min / IP) | `{ "email": "user@xavier.ac.in" }` | `200 OK`: `{ success: true, message }` (`503` if SMTP quota hit) |
| `POST /api/auth/verify-otp` | `otpVerifyLimiter` (10 req / 15 min / IP) | `{ "email": "...", "otp": "123456" }` | `200 OK`: `{ success: true, message }` (`400` expired/wrong, `429` after 5 wrong tries) |
| `POST /api/admin/approve-student` | `requireAdmin` | `{ "studentId": "uid", "email"?, "name"? }` | `200 OK`: `{ success: true, message }` + queues email |
| `POST /api/admin/approve-alumni` | `requireAdmin` | `{ "alumniId": "uid", "email"?, "name"? }` | `200 OK`: `{ success: true, message }` + queues email |
| `POST /api/admin/approve-faculty` | `requireAdmin` | `{ "facultyId": "uid", "email"?, "name"? }` | `200 OK`: `{ success: true, message }` + queues email |
| `GET /api/alumni/profile` | `requireAuth` | `Authorization: Bearer <ID_TOKEN>` | `200 OK`: `{ message, user }` |
| `GET /api/alumni/stats` | `generalLimiter` | *None* | `200 OK`: `{ activeAlumni, mentorshipConnections, countriesRepresented, topCompanies }` |

---

## 11. Environment Setup, Commands & Deployment

### 11.1 Environment Variables Template (Do Not Commit Real Secrets)

**`backend/.env`**
```env
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
CLIENT_URL=https://your-production-domain.web.app

# Gmail SMTP App Password (16-character token generated via Google 2FA App Passwords)
ADMIN_EMAIL=your_institutional_sender@gmail.com
ADMIN_EMAIL_PASS=xxxx_xxxx_xxxx_xxxx
```

**`frontend/.env`**
```env
VITE_FIREBASE_API_KEY=your_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 11.2 Run Commands

**Terminal 1 — Start Backend API Gateway (`http://localhost:5000`)**
```powershell
cd backend
npm install
npm run dev
```

**Terminal 2 — Start Frontend Application (`http://localhost:5173`)**
```powershell
cd frontend
npm install
npm run dev
```

### 11.3 Build, Lint & Rules Deployment
```powershell
# Production frontend bundle check (Outputs to frontend/dist/)
npm --prefix frontend run build

# ESLint validation
npm --prefix frontend run lint

# Deploy Firestore RBAC rules & composite indexes
firebase deploy --only firestore:rules
```

---

## 12. Project Directory Tree

```text
Home_panal/
├── backend/
│   ├── src/
│   │   ├── config/firebase.js          # Firebase Admin SDK + serviceAccountKey.json loader
│   │   ├── middlewares/
│   │   │   ├── auth.js                 # requireAuth & requireAdmin JWT verification guards
│   │   │   ├── errorHandler.js         # Global Express JSON error responder
│   │   │   └── rateLimiter.js          # generalLimiter, otpSendLimiter, otpVerifyLimiter
│   │   ├── routes/
│   │   │   ├── admin.js                # Student/Alumni/Faculty approval + SMTP welcome mail
│   │   │   ├── alumni.js               # Protected profile check & alumni stats routes
│   │   │   ├── auth.js                 # OTP send/verify with Firestore + RAM persistence
│   │   │   └── index.js                # /api/health & route mounting
│   │   └── server.js                   # Helmet, dynamic CORS, rate limiters & Express boot
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/                  # AdminLayout, AdminDashboardCharts
│   │   │   ├── alumni/                 # AnalyticsCharts, ImpactStats, ReferralForm, etc.
│   │   │   ├── faculty/                # FacultyLayout, FacultyDashboardCharts
│   │   │   ├── settings/
│   │   │   │   └── InstitutionalSettings.jsx  # Universal 6-tab real-time settings engine
│   │   │   ├── ui/                     # Dialog, Toast
│   │   │   ├── AlumniMap.jsx           # Leaflet + MarkerClusterGroup global map
│   │   │   ├── DashboardLayout.jsx & DashboardSidebar.jsx
│   │   │   └── ProtectedRoute.jsx      # Role + verification status route guard
│   │   ├── context/
│   │   │   ├── AuthContext.jsx         # Auth provider (Signup, Login, Google, LinkedIn)
│   │   │   └── ThemeContext.jsx        # Light/Dark mode context
│   │   ├── pages/
│   │   │   ├── admin/                  # 11 Admin portal views
│   │   │   ├── alumni/                 # 9 Alumni portal views + AlumniDonation
│   │   │   ├── faculty/                # 10 Faculty portal views
│   │   │   ├── student/                # 7 Student portal views + StudentHome
│   │   │   ├── Home.jsx, LoginSelector.jsx, Register.jsx, RoleLogin.jsx
│   │   ├── services/                   # adminService, donationService, facultyService, firestore, studentService
│   │   ├── App.jsx                     # Route configuration & lazy loading
│   │   └── firebase.js                 # Client Firebase SDK init
│   ├── vite.config.js
│   └── package.json
├── firebase.json                       # Points Firestore rules & indexes files
├── firestore.rules                     # Database-level RBAC security rules
├── firestore.indexes.json              # Composite index config
├── PROGRESS.md                         # Chronological sprint & bug resolution ledger
├── PROJECT_DOCUMENTATION.md            # This master project documentation
├── SECURITY_ARCHITECTURE.md            # Cryptographic algorithms & security deep dive
└── README.md                           # Repository landing overview
```

---

## 13. Known Architectural Boundaries & Future Engineering Backlog

To keep documentation 100% transparent and accurate against the current codebase:
1. **Production Deployment Flags:** In `backend/src/middlewares/auth.js` and `backend/src/server.js`, development bypass behavior activates whenever `process.env.NODE_ENV !== 'production'`. Setting `NODE_ENV=production` and providing a valid `serviceAccountKey.json` is mandatory before public hosting.
2. **Legacy Mock & Fallback References:** While Dashboards, Profiles, Helpdesk, Donations, and Settings run on live Firestore queries, `frontend/src/data/mockData.js` and certain sub-views (e.g., `AlumniDirectory.jsx` / dashboard charts / `/api/alumni/stats`) still have scheduled real-data wiring items tracked in `PROGRESS.md`.
3. **Full Firebase Auth Deletion Sync:** Deleting a user from `AdminUsers.jsx` currently deletes their Firestore document (`deleteDoc`); synchronizing full `admin.auth().deleteUser(uid)` via a dedicated backend endpoint is on the backlog.
4. **External Payment Gateway:** `donationService.js` records donations directly to Firestore (`status: 'completed'`) for institutional demo/receipt generation without charging a real Razorpay/Stripe payment processor yet.
