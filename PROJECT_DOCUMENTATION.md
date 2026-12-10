# 🎓 AlumniConneXIE — Comprehensive Project Documentation

> **Master Technical & Functional Reference**  
> **Project Title:** AlumniConneXIE: Centralized Alumni Management System  
> **Institution:** Xavier Institute of Engineering (XIE), Mahim (W), Mumbai  
> **Architecture:** React 19 (Vite) + Node.js/Express + Firebase Cloud Platform (Auth, Firestore, Admin SDK) + Nodemailer SMTP  
> **Repository:** `Centralized-Alumni-Management-System` (`main` branch)  
> **Live Frontend (Firebase Hosting):** https://alumniconnect-55eb6.web.app  
> **Live Backend API (Render):** https://centralized-alumni-management-system.onrender.com/api/health

---

## 📑 Table of Contents

1. [Executive Overview & Problem Statement](#1-executive-overview--problem-statement)
2. [Core Architectural Principles](#2-core-architectural-principles)
3. [Complete Technology Stack & Dependencies](#3-complete-technology-stack--dependencies)
4. [High-Level System Architecture & Data Flow](#4-high-level-system-architecture--data-flow)
5. [Server, Proxy, DNS & Hosting Infrastructure](#5-server-proxy-dns--hosting-infrastructure)
6. [Role-Based Access Control (RBAC) & Verification Lifecycle](#6-role-based-access-control-rbac--verification-lifecycle)
7. [Complete Application & Client Routing Architecture](#7-complete-application--client-routing-architecture)
8. [How Data Fetching & Real-Time Synchronization Works](#8-how-data-fetching--real-time-synchronization-works)
9. [Module-by-Module Deep Dive](#9-module-by-module-deep-dive)
10. [Cloud Firestore Data Model & Collections](#10-cloud-firestore-data-model--collections)
11. [Backend Express Middleware Pipeline & Full REST API Routing Reference](#11-backend-express-middleware-pipeline--full-rest-api-routing-reference)
12. [Environment Setup, Commands & Deployment](#12-environment-setup-commands--deployment)
13. [Project Directory Tree](#13-project-directory-tree)
14. [Known Architectural Boundaries & Future Engineering Backlog](#14-known-architectural-boundaries--future-engineering-backlog)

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

## 7. Complete Application & Client Routing Architecture

All routes are configured in [`frontend/src/App.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/App.jsx) using `BrowserRouter`, React `lazy()` dynamic code-splitting, and `<Suspense fallback={<PageLoader />}>`. Every private portal route passes through `<ProtectedRoute allowedRoles={[...]}>` (`frontend/src/components/ProtectedRoute.jsx`).

### 7.0 Route Guard Execution Flow (`ProtectedRoute.jsx`)
```text
Incoming Route Request
   │
   ├─► Auth Loading? ──────────────► Render Loading Spinner
   ├─► !currentUser? ──────────────► Redirect to /login (preserving location.state.from)
   ├─► Role not in allowedRoles? ──► Redirect to user's own dashboard (/admin/dashboard, etc.)
   ├─► Alumni & status == 'pending'? ────────► Lock to /alumni/verification
   ├─► Student & status == 'pending_admin_approval'? ► Lock to /student/waiting-room
   ├─► Faculty & status pending? ───────────► Lock to /faculty/verification
   └─► Verified & Approved ────────► Render Requested Portal Component
```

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

## 8. How Data Fetching & Real-Time Synchronization Works

AlumniConneXIE operates a **dual-path data fetching engine** combining direct Cloud Firestore real-time listeners with authenticated Express REST API requests:

```mermaid
flowchart LR
    UI["React Component / Page"]
    Svc["Service Modules<br>(adminService, studentService,<br>facultyService, donationService)"]
    API["Express REST API<br>(API_BASE_URL + Bearer ID Token)"]
    FB["Firebase Web SDK<br>(Firestore + Auth)"]
    Cache["SDK Memory Cache<br>(Delta Streaming)"]

    UI -->|"1. Live Subscriptions (useEffect)"| Svc
    Svc -->|"onSnapshot(query)"| FB
    FB <-->|"WebChannel / gRPC"| Cache
    FB -->|"2. Instant Snapshot Callbacks"| UI

    UI -->|"3. Privileged / Secret Flows<br>(OTP, Register, Approvals, Delete, Donations)"| API
    API -->|"Admin SDK / SMTP"| FB
```

### 8.1 Path A — Real-Time Firestore Subscriptions (`onSnapshot` Pattern)
Instead of `setInterval` polling, dashboards and chat views subscribe directly to Cloud Firestore queries via modular services in `frontend/src/services/`:
1. **Mount Subscription:** Inside `useEffect()`, a page calls a helper (e.g., `subscribeToAllAlumni`, `subscribeToApprovedEvents`, `subscribeToConnections`, `subscribeToMessages`, `subscribeToMyDonations`).
2. **Real-Time WebChannel Stream:** Firestore opens a persistent connection and delivers an initial snapshot immediately, followed by tiny **incremental delta updates** whenever any document changes in the cloud.
3. **Graceful Composite-Index Fallback:** Because multi-field Firestore `where() + orderBy()` queries require manual composite indexes, services such as `subscribeToAllJobs()` (`adminService.js`), `subscribeToDonations()` (`donationService.js`), and `subscribeToApprovedJobs()` (`firestore.js`) catch index errors and automatically fall back to an unordered query sorted in-memory via `safeToMillis()` (`firestore.js` lines 20–32).
4. **Memory Leak Prevention:** Every subscriber returns Firestore's `unsubscribe()` cleanup function, which React invokes automatically on component unmount (`return () => unsub()`).

### 8.2 Complete Service-Layer Data Fetching Map
| Service File | Key Fetch / Subscribe Functions | Target Collection(s) & Query Scope |
|:---|:---|:---|
| [`adminService.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/services/adminService.js) | `subscribeToTotalAlumni`, `subscribeToUsersByRole`, `subscribeToPendingJobsList`, `subscribeToAllEvents`, `subscribeToAdminMessages`, `subscribeToFeedbacks`, `subscribeToBugReports`, `getDepartmentStats`, `subscribeToLiveAnalytics` | `users`, `jobs`, optional `events` & `connections` (`{ includeEvents, includeConnections }`), per-source `ready`/`errors` telemetry, and real-time department, trend, cohort, independent engagement & leaderboard aggregations |
| [`studentService.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/services/studentService.js) | `subscribeToApprovedEvents`, `subscribeToAllAlumni`, `rsvpForEvent`, `subscribeToUserRSVPs` | `events` (client-filtered approved), `users` (`role == 'alumni'` & `status == 'approved'`), `events/{id}/attendees`, atomic `increment(1)` & `arrayUnion()` |
| [`facultyService.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/services/facultyService.js) | `subscribeToDeptAlumniCount`, `subscribeToPendingVerifications`, `subscribeToFacultyJobs`, `subscribeToConnections`, `subscribeToMessages`, `sendMessage` | `users`, `events`, `jobs` (`where authorId == uid`), `connections` (`or(fromId == uid, toId == uid)` enriched with peer `users/{otherId}` lookup), `chats/{chatId}/messages` |
| [`donationService.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/services/donationService.js) | `submitDonation`, `subscribeToDonations`, `subscribeToMyDonations` | Calls backend `POST /api/alumni/donations` first for HMAC signature/ledger write; subscribes to `donations` (`donorId == uid` or full ledger for Admin) |
| [`firestore.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/services/firestore.js) | `addSuccessStory`, `getSuccessStories`, `subscribeToPublicAnnouncements`, `subscribeToApprovedJobs`, `getGalleryImages` | `success_stories` merged with `success_feed`, `announcements`, `jobs` (`status == 'approved'`), `gallery` |

### 8.3 Path B — Authenticated Express REST API Fetches (`fetch` + Firebase ID Token)
Operations involving SMTP credentials, server-only secrets (`TOKEN_SIGNING_SECRET`), CSPRNG OTP generation, Admin Auth account deletion, or HMAC receipt signing communicate with [`API_BASE_URL`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/config/api.js) (`import.meta.env.VITE_API_URL || 'http://localhost:5000'`):
- **Protected Calls Attach RS256 Bearer Tokens:** Admin approvals (`AdminUsers.jsx`), deletion (`POST /api/admin/delete-user`), and donations (`donationService.js`) retrieve `const token = await currentUser.getIdToken()` from Firebase Auth and attach `Authorization: Bearer <token>`.
- **Client-Safe External Assets:** User profile links (`linkedin`, `github`, `website`) are normalized with `safeExternalUrl()` (`api.js`), images are compressed locally via `<canvas>` to Base64 (`Register.jsx`), and PDF certificates are synthesized offline-capable using `jsPDF`.

---

## 9. Module-by-Module Deep Dive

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

## 10. Cloud Firestore Data Model & Collections

All collection names referenced in [`firestore.rules`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/firestore.rules) and `frontend/src/services/*.js`:

| Collection | Firestore Access Rule Summary | Key Document Fields & Purpose |
|:---|:---|:---|
| **`users/{userId}`** | Auth Read; Self Create (`student`/`alumni`/`faculty`, pending only); Owner Update (immutable `role`/`status`/`verified`/`approvedAt`/`maintenanceMode`/`systemBanner`); Admin Full Update/Delete | `email`, `name`/`displayName`, `role`, `status`, `dept`/`department`, `batch`, `rollNumber`, `company`, `designation`, `rsvps[]`, `privacySettings{}`, `notificationPreferences{}`, `createdAt`, `approvedAt` |
| **`users/{userId}/private/{doc}`** | Owner (`auth.uid == userId`) or Admin Read/Write only | Sensitive documents (`idCardUrl`, private verification records) |
| **`otps/{email}`** | **Backend Admin SDK Only** (`allow read, write: if false`) | `otp` (`crypto.randomInt`), `expiresAt` (+10 min TTL), `createdAt`, `attempts` (max 5) |
| **`login_lockouts/{email}`** | **Backend Admin SDK Only** (`allow read, write: if false`) | `attempts` (0–5), `lockedUntil` (epoch ms, +30 min), `updatedAt` |
| **`verification_tokens/{id}`** | **Backend Admin SDK Only** (`allow read, write: if false`) | Reserved backend verification namespace |
| **`events/{eventId}`** | Auth Read; Non-Student Create; Author/Admin Update/Delete (plus `attendees` increment) | `title`, `description`, `dept`, `authorId`, `attendees`, `status`, `createdAt`, subcollection `attendees/{userId}` |
| **`event_registrations/{id}`** | Owner (`userId`) or Admin Read; Owner Create | Event QR registration passes (`eventId`, `userId`, `name`, `email`, `registeredAt`) |
| **`announcements/{id}`** | Public Read (`if true`); Non-Student Create; Author/Admin Update/Delete | `title`, `content`, `type`, `eventId`, `targetAudience`, `dept`, `authorId`, `createdAt` |
| **`jobs/{jobId}`** | Auth Read; Non-Student Create (`status: pending_admin_approval`); Owner Edit (cannot change `status`); Admin Full Control | `title`, `company`, `type`, `location`, `description`, `authorId`, `postedBy`, `status`, `rejectReason`, timestamps |
| **`connections/{id}`** | Participant (`fromId` / `toId`) or Admin Read/Update/Delete; Requester (`fromId`) Create | Sorted ID `[uidA, uidB].sort().join('_')`, `fromId`, `toId`, `status` (`pending` / `accepted` / `declined`) |
| **`chats/{chatId}`** | **Strict Chat Participants Only** (`isChatParticipant(chatId)`) or Admin; message `senderId == auth.uid` | Peer room `[uid1, uid2].sort().join('_')` with subcollection `messages/{messageId}` (`senderId`, `text`, `createdAt`) |
| **`donations/{id}`** | Donor (`donorId`) or Admin Read; Admin/Owner Positive-Amount Create; Admin Update/Delete | `donorId`, `donorRole`, `donorName`, `amount`, `category`, `status` (`verified_pledge`), `receiptSignature` (HMAC-SHA256), `issuedAt` |
| **`success_stories/{id}`** | Auth Read; Owner (`userId`) Create/Update/Delete | `userId`, `authorName`, `authorRole`, `avatar`, `content`, `type`, `likes`, `comments`, `tags`, `timestamp` |
| **`success_feed/{id}`** | Auth Read; Admin Create/Update/Delete | Admin-curated featured alumni achievements (`name`, `achievement`, `company`, `role`, `dept`, `createdAt`) |
| **`event_rsvps/{id}`** | Owner (`userId`) or Admin Read/Write | Event attendance confirmations |
| **`job_applications/{id}`** | Applicant (`applicantId`), Job Poster (`jobAuthorId`), or Admin Read; Applicant Write | `jobId`, `applicantId`, `applicantName`, `resume`, `phone`, `message`, `status`, `createdAt` |
| **`notifications/{id}`** | Recipient (`userId`) or Admin Read/Update/Delete; Admin Create | `userId`, `type` (`job_approved` / `job_rejected`), `message`, `read`, `createdAt` |
| **`admin_messages/{id}`** | Authenticated Sender (`senderId`) Create; Admin Read/Update/Delete | Direct institutional support/helpdesk messages to Administration |
| **`feedbacks/{id}`** & **`bug_reports/{id}`** | Owner (`studentId` / `reporterId`) or Admin Read; Owner Create; Admin Triage | Event ratings/feedback (`feedbacks`) and portal issue tickets (`bug_reports`) |
| **`site_config/{id}`** & **`gallery/{id}`** | Public Read (`if true`); Admin Write | Landing page gallery & global maintenance banner configuration |

---

## 11. Backend Express Middleware Pipeline & Full REST API Routing Reference

Base URL: `${VITE_API_URL}` (Local: `http://localhost:5000/api`)

### 11.1 Global Request Execution Pipeline ([`backend/src/server.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/server.js))
```text
Incoming HTTP Request
  ├─► 1. app.set('trust proxy', 1)       ──► Resolves real client IP behind cloud load balancers
  ├─► 2. helmet()                        ──► Attaches HTTP security response headers
  ├─► 3. cors({ origin: validator })     ──► Enforces dynamic production/dev origin whitelist
  ├─► 4. generalLimiter (/api)           ──► 100 requests / 15 min per IP
  ├─► 5. express.json({ limit: '1mb' })  ──► Parses JSON payloads safely (1 MB DoS cap)
  ├─► 6. morgan(combined | dev)          ──► Structured HTTP access logging
  ├─► 7. apiRouter (/api)                ──► Routes to /health, /auth/*, /admin/*, /alumni/*
  ├─► 8. 404 NotFound Handler            ──► Structured JSON error for unknown paths
  └─► 9. errorHandler                    ──► Centralized graceful error serializer
```

### 11.2 Auth & Lockout Router (`/api/auth/*` — [`backend/src/routes/auth.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/routes/auth.js))
| Method & Full Path | Middleware Stack | Request Body | Responses |
|:---|:---|:---|:---|
| `GET /api/health` | `generalLimiter` | *None* | `200`: `{ status: "healthy", timestamp, uptime }` |
| `POST /api/auth/send-otp` | `otpSendLimiter` (5 req / 15 min / IP) | `{ "email": "user@xavier.ac.in" }` | `200`: `{ success: true, message }`<br>`400`: Invalid email<br>`429`: Rate limit hit<br>`503`: Gmail SMTP daily quota exhausted (`550 5.4.5`) |
| `POST /api/auth/verify-otp` | `otpVerifyLimiter` (10 req / 15 min / IP) | `{ "email": "...", "otp": "123456" }` | `200`: `{ success: true, message, verificationToken }` (HMAC-SHA256 15m token)<br>`400`: Expired/wrong OTP + remaining attempts<br>`429`: Locked after 5 invalid attempts |
| `POST /api/auth/register` | `otpVerifyLimiter` | `{ email, password, role, verificationToken, additionalData }` | `200`: `{ success: true, mode: "server_provisioned" \| "client_provision_authorized", uid?, status }`<br>`400`/`403`: Bad password, forbidden `admin` role, or invalid `verificationToken`<br>`409`: Email already registered |
| `POST /api/auth/login-status` | `loginAttemptLimiter` (30 req / 15 min / IP) | `{ "email": "..." }` | `200`: `{ isLocked: boolean, remainingSeconds: number, attempts: number }` |
| `POST /api/auth/record-login-failure` | `loginAttemptLimiter` | `{ "email": "..." }` | `200`: Increments server counter; triggers 30-min lockout at 5th fail (`isLocked: true, remainingSeconds: 1800`) |
| `POST /api/auth/clear-login-failures` | `loginAttemptLimiter` | `{ "email": "..." }` | `200`: `{ success: true }` (clears lockout on login success or verified password reset) |

### 11.3 Admin Router (`/api/admin/*` — [`backend/src/routes/admin.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/routes/admin.js))
*All Admin endpoints require `Authorization: Bearer <ID_TOKEN>` and fail-closed `requireAdmin` verification:*

| Method & Full Path | Middleware | Request Body | Responses & Side Effects |
|:---|:---|:---|:---|
| `POST /api/admin/approve-student` | `requireAdmin` | `{ studentId, email?, name? }` | Updates Firestore `status: 'approved'` (if Admin DB active) & sends HTML-escaped welcome email; `200 OK` |
| `POST /api/admin/approve-alumni` | `requireAdmin` | `{ alumniId, email?, name? }` | Updates Firestore `status: 'approved'` & sends HTML-escaped Alumni unlocked email; `200 OK` |
| `POST /api/admin/approve-faculty` | `requireAdmin` | `{ facultyId, email?, name? }` | Updates Firestore `status: 'approved'` & sends HTML-escaped Faculty welcome email; `200 OK` |
| `POST /api/admin/delete-user` | `requireAdmin` | `{ userId }` | Revokes refresh tokens, executes `auth.deleteUser(userId)`, deletes Firestore `/users/{userId}` doc (`400` if self-delete) |

### 11.4 Alumni & Donations Router (`/api/alumni/*` — [`backend/src/routes/alumni.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/routes/alumni.js))
| Method & Full Path | Middleware | Request Body / Headers | Responses & Behavior |
|:---|:---|:---|:---|
| `GET /api/alumni/profile` | `requireAuth` | `Authorization: Bearer <ID_TOKEN>` | `200`: `{ message, user }` (verified decoded token) |
| `POST /api/alumni/donations` | `requireAuth` | `Bearer <ID_TOKEN>`, `{ amount, category, donorRole, donorName, message }` | Validates `0 < amount <= 10,000,000`, signs receipt via `createReceiptSignature()` (`HMAC-SHA256`), writes to Firestore via Admin SDK (`200 OK`) |
| `GET /api/alumni/stats` | `generalLimiter` | *None* | `200`: `{ activeAlumni, mentorshipConnections, topCompanies }` (live Firestore query when Admin DB configured) |

---

## 12. Environment Setup, Commands & Deployment

### 12.1 Environment Variables Template (Do Not Commit Real Secrets)

**`backend/.env`** (Production host requires `NODE_ENV=production` & Admin credentials)
```env
PORT=5000
NODE_ENV=production
ALLOW_DEV_AUTH_BYPASS=false
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
# Or provide raw/base64 JSON directly for cloud platforms (Render / Cloud Run / Railway):
# FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
TOKEN_SIGNING_SECRET=your_long_random_hmac_secret
CLIENT_URL=https://your-production-domain.web.app

# Gmail SMTP App Password (16-character token generated via Google 2FA App Passwords)
ADMIN_EMAIL=your_institutional_sender@gmail.com
ADMIN_EMAIL_PASS=xxxx_xxxx_xxxx_xxxx
```

**`frontend/.env` / `frontend/.env.production`**
```env
VITE_API_URL=https://your-hosted-backend-domain.com
VITE_FIREBASE_API_KEY=your_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 12.2 Local Development Run Commands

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

### 12.3 Build, Lint & Firebase Production Deployment
```powershell
# Production frontend bundle check (Outputs to frontend/dist/)
npm --prefix frontend run build

# ESLint validation
npm --prefix frontend run lint

# Deploy Firestore RBAC rules & Hosting SPA (configured in firebase.json)
firebase deploy --only firestore:rules
firebase deploy --only hosting
```

---

## 13. Project Directory Tree

```text
Home_panal/
├── backend/
│   ├── src/
│   │   ├── config/firebase.js          # Firebase Admin SDK (file path or env JSON)
│   │   ├── middlewares/
│   │   │   ├── auth.js                 # Fail-closed requireAuth & requireAdmin JWT guards
│   │   │   ├── errorHandler.js         # Global Express JSON error responder
│   │   │   └── rateLimiter.js          # generalLimiter, otpSendLimiter, otpVerifyLimiter, loginAttemptLimiter
│   │   ├── routes/
│   │   │   ├── admin.js                # Approvals (escaped HTML) + synchronized /delete-user
│   │   │   ├── alumni.js               # Protected profile check, HMAC /donations & live stats
│   │   │   ├── auth.js                 # CSPRNG OTP, /register proof validation & server lockouts
│   │   │   └── index.js                # /api/health & route mounting
│   │   ├── utils/security.js           # escapeHtml, HMAC tokens, receipt signing
│   │   └── server.js                   # trust proxy, Helmet, strict CORS, rate limiters & Express boot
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
│   │   ├── config/api.js               # Centralized VITE_API_URL + safeExternalUrl() sanitizer
│   │   ├── context/
│   │   │   ├── AuthContext.jsx         # Auth provider (Signup, Login, Google, LinkedIn)
│   │   │   └── ThemeContext.jsx        # Light/Dark mode context
│   │   ├── pages/
│   │   │   ├── admin/                  # 11 Admin portal views
│   │   │   ├── alumni/                 # 9 Alumni portal views + AlumniDonation
│   │   │   ├── faculty/                # 10 Faculty portal views
│   │   │   ├── student/                # 7 Student portal views + StudentHome
│   │   │   └── Home.jsx, LoginSelector.jsx, Register.jsx, RoleLogin.jsx
│   │   ├── services/                   # adminService, donationService, facultyService, firestore, studentService
│   │   ├── App.jsx                     # Route configuration & lazy loading
│   │   └── firebase.js                 # Client Firebase SDK init
│   ├── vite.config.js
│   └── package.json
├── .github/
│   ├── ISSUE_TEMPLATE/                 # bug_report.md & feature_request.md
│   └── pull_request_template.md        # Standardized PR security & build checklist
├── ACCESSIBILITY.md                    # WCAG 2.1 AA commitments & barriers reporting
├── CODE_OF_CONDUCT.md                  # Contributor Covenant v2.1 community policy
├── CONTRIBUTING.md                     # Developer onboarding & commit standards
├── SECURITY.md                         # Responsible vulnerability disclosure policy
├── firebase.json                       # Firestore rules/indexes & Hosting (frontend/dist SPA)
├── firestore.rules                     # Deployed database-level RBAC security rules
├── firestore.indexes.json              # Composite index config
├── PROGRESS.md                         # Chronological sprint & bug resolution ledger
├── PROJECT_DOCUMENTATION.md            # This master project documentation
├── SECURITY_ARCHITECTURE.md            # Cryptographic algorithms & security deep dive
├── VULNERABILITY_ASSESSMENT.md         # Threat surface, vulnerability audit & fixes
└── README.md                           # Repository landing overview
```

---

## 14. Known Architectural Boundaries & Future Engineering Backlog

With Sprint 14's security remediations and Sprint 15's live analytics wiring applied:
1. **Hosting Runtime Requirements:** Hosted backend deployments must set `NODE_ENV=production`, `FIREBASE_SERVICE_ACCOUNT_JSON` (or `serviceAccountKey.json`), and a strong `TOKEN_SIGNING_SECRET`, while the frontend production build requires `VITE_API_URL` pointing to the hosted API.
2. **External Payment Gateway Settlement:** `/api/alumni/donations` validates amounts and computes cryptographic HMAC-SHA256 receipt signatures, recording donations as `verified_pledge`; plugging in Razorpay/Stripe payment checkout webhooks will upgrade pledge tracking to automated bank settlement.
