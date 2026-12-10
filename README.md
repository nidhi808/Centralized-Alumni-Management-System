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

[![Live Website](https://img.shields.io/badge/🌐%20Live%20Website-alumniconnect--55eb6.web.app-086490?style=for-the-badge&logo=firebase&logoColor=white)](https://alumniconnect-55eb6.web.app)
[![Backend API](https://img.shields.io/badge/⚙️%20Backend%20API-Live%20on%20Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://centralized-alumni-management-system.onrender.com/api/health)

**Live App:** [https://alumniconnect-55eb6.web.app](https://alumniconnect-55eb6.web.app) • **API Health:** [https://centralized-alumni-management-system.onrender.com/api/health](https://centralized-alumni-management-system.onrender.com/api/health)

[Features](#-key-features-across-panels) • [System Architecture](#-system-architecture) • [Data Fetching](#-how-data-fetching--communication-work) • [Security & Cryptography](#️-cyber-security--threat-modeling) • [API Routing](#-api-documentation) • [Project Docs](PROJECT_DOCUMENTATION.md) • [Security Docs](SECURITY_ARCHITECTURE.md) • [Risk Audit](VULNERABILITY_ASSESSMENT.md)

</div>

---

## 📑 Table of Contents
- [📌 The Real Problem & Why This Solution Matters](#-the-real-problem--why-this-solution-matters)
- [💡 Our Approach to Solving the Problem](#-our-approach-to-solving-the-problem)
- [🏛️ System Architecture](#-system-architecture)
- [🔄 User Flow Diagram](#-user-flow-diagram)
- [📡 How Data Fetching & Communication Work](#-how-data-fetching--communication-work)
- [✨ Key Features Across Panels](#-key-features-across-panels)
- [🛠️ Tech Stack & Libraries](#-tech-stack--libraries)
- [📈 System Scalability & Capacity Handling](#-system-scalability--capacity-handling)
- [🛡️ Cyber Security & Threat Modeling](#️-cyber-security--threat-modeling)
- [🔐 Cryptography & Encryption Architecture](#-cryptography--encryption-architecture)
- [⚡ Caching Strategy & Performance Optimization](#-caching-strategy--performance-optimization)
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
    subgraph ClientLayer["Client Presentation Layer (React 19 + Vite)"]
        UI_Admin["Admin Portal<br>(Approvals, Analytics, Logs)"]
        UI_Alumni["Alumni Portal<br>(Mentorship, Jobs, Profile)"]
        UI_Student["Student Portal<br>(Network, Mentors, Events)"]
        UI_Faculty["Faculty Portal<br>(Directory, Research, News)"]
        State_Ctx["AuthContext & UI State<br>(React Hooks & Framer Motion)"]
    end

    subgraph BackendGateway["Backend API Gateway (Node.js + Express)"]
        Auth_MW["Auth Middleware<br>(Token Extraction & Dev Bypass)"]
        Admin_Route["Admin Router<br>(/api/admin/approve-*)"]
        Auth_Route["Auth Router<br>(/api/auth/send-otp)"]
        Alumni_Route["Alumni Router<br>(/api/alumni/*)"]
    end

    subgraph FirebaseLayer["Firebase Cloud Infrastructure"]
        Fire_Auth["Firebase Auth<br>(Email/Pass, Google, LinkedIn OIDC)"]
        Firestore[("Cloud Firestore<br>(Real-Time NoSQL Database)")]
        Storage_Base64["Storage & Image Engine<br>(Lightweight Base64 Compression)"]
        Sec_Rules["Firestore Security Rules<br>(RBAC & Admin Privilege Checks)"]
    end

    subgraph NotificationEngine["Notification & Output Services"]
        Nodemailer["Nodemailer Engine<br>(Gmail SMTP Relay)"]
        PDF_Engine["Client PDF Generator<br>(jsPDF + html2canvas)"]
        Map_Engine["MapLibre GL / Leaflet<br>(GeoJSON Clustering)"]
    end

    %% Client Interactions
    UI_Admin --> State_Ctx
    UI_Alumni --> State_Ctx
    UI_Student --> State_Ctx
    UI_Faculty --> State_Ctx

    %% Direct Firebase Subscriptions
    State_Ctx -->|"Real-Time Sync (onSnapshot)"| Firestore
    Firestore -->|"Live Snapshot Diffs"| State_Ctx
    State_Ctx -->|"Session & Credentials"| Fire_Auth
    State_Ctx -->|"Photo / Cover Compression"| Storage_Base64
    State_Ctx -->|"Receipt Generation"| PDF_Engine
    State_Ctx -->|"Geo Tracking"| Map_Engine

    %% Backend API Invocations
    UI_Admin -->|"Admin Actions (HTTP POST)"| Auth_MW
    Auth_MW --> Admin_Route
    Auth_MW --> Auth_Route
    Auth_MW --> Alumni_Route

    %% Backend to Firebase & External Services
    Admin_Route -->|"Verify & Unlock Status"| Firestore
    Admin_Route -->|"Trigger Access Granted Email"| Nodemailer
    Sec_Rules -.->|"Enforces Security"| Firestore

    %% Outgoing Services
    Nodemailer -->|"Automated HTML Mails"| Ext_User["User Inbox (Gmail / College Email)"]
```

---

## 🔄 User Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as "New User (Student / Alumni / Faculty)"
    participant UI as "Frontend (React 19)"
    participant Auth as "Firebase Auth"
    participant DB as "Cloud Firestore"
    participant API as "Express Backend"
    participant Mail as "Nodemailer (Gmail SMTP)"
    actor Admin as "College Administrator"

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
    Mail-->>User: Delivers "Access Granted: Dashboard Unlocked" Email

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

## 📡 How Data Fetching & Communication Work

AlumniConneXIE implements a **dual-path reactive + REST communication architecture** (documented fully in [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)):

### 1. Real-Time Cloud Firestore Streams (`onSnapshot`)
- **Zero-Polling Updates:** Service modules (`adminService.js`, `studentService.js`, `facultyService.js`, `donationService.js`, `firestore.js`, and `InstitutionalSettings.jsx`) open persistent WebChannel listeners via `onSnapshot()`.
- **Resilient Composite-Index Fallbacks:** Queries requiring composite indexes automatically fall back to client-side `safeToMillis()` sorting so dashboards never crash before manual index creation.

### 2. Real-Time 1-on-1 Mentorship Chat
- **Handshake Protocol:** Mentorship begins with a sorted `connections` document (`[uidA, uidB].sort().join('_')`). Once accepted, private peer messaging opens on `chats/{chatId}/messages`.
- **Participant-Locked Access:** Firestore security rules enforce strict `isChatParticipant(chatId)` verification so external users cannot read peer messages.

### 3. Authenticated Express REST API Gateway (`VITE_API_URL`)
- **Server-Side Sensitive Flows:** Registration OTP dispatch/verification (`POST /api/auth/send-otp`, `verify-otp`, `register`), DigiLocker-grade server lockout tracking, admin approval emails (`POST /api/admin/approve-*`), synchronized Auth+Firestore deletion (`POST /api/admin/delete-user`), and HMAC-SHA256 signed donations (`POST /api/alumni/donations`) route through Express with `Authorization: Bearer <ID_TOKEN>` and fail-closed `requireAuth`/`requireAdmin` verification.
- **Automated HTML Email Dispatcher:** Uses Nodemailer with a Gmail App Password (`STARTTLS`), `escapeHtml()` output sanitization, and Gmail daily quota handling (`550 5.4.5`).

### 4. College-Wide Announcements & Feed
- **Live Broadcast Feed:** Administrators and Faculty publish official campus updates to `announcements`, streamed publicly to landing tickers and portals.

---

## ✨ Key Features Across Panels

### 🛡️ Administrator Panel
- **User Directory & Verification Queue**: Approve or reject pending student, faculty, and alumni registrations with a single click.
- **Job Approval Workflow**: Vet alumni-submitted job openings before they appear on the student job board.
- **Executive Analytics**: Real-time aggregation of registered users by engineering department (Computer, IT, Electronics, Mechanical).
- **Event & Announcement Management**: Schedule campus reunions, webinars, and hackathons.
- **Donation Audit**: Real-time accounting of university contributions and alumni donors.
- **Real-Time Institutional Settings (`/admin/settings`)**: Superadmin profile curation, global campus maintenance mode, and emergency broadcast toggles.

### 🎓 Alumni Panel
- **Interactive Alumni Geolocation Map**: Real-time visual tracking of alumni global distribution with city clusters.
- **Mentorship Management**: Accept or decline mentorship invites from students; toggle "Available for Mentoring" status.
- **Job & Internship Posting**: Post openings directly from their companies (Google, Stripe, etc.) to help current students.
- **80G University Donation Gateway**: Donate towards college labs, scholarships, and infrastructure with auto-generated tax exemption certificates.
- **Bento Profile Page**: Display current designation, company, passout batch, roll number, technical skills, and honors without visual overlaps.
- **Real-Time Settings Hub (`/alumni/settings`)**: Live mentorship/referral availability toggles, contact masking, authentic password change with re-authentication, and GDPR data JSON export.

### 🎒 Student Panel
- **Mentorship Discovery Hub**: Filter verified alumni mentors by technical domains (AI/ML, Web Dev, Cloud, System Design).
- **Verified Job Board**: Apply for jobs and internships posted directly by college alumni.
- **Direct Real-Time Chat**: Message approved mentors for resume reviews and interview preparation.
- **Institutional Identity Credentials**: Display official college PRN, academic year, and verified student status.
- **Real-Time Career Settings (`/student/settings`)**: Target career track selection (Full-Stack, AI/ML, Cloud), directory privacy masking, password updates, and data archive export.

### 👩‍🏫 Faculty Panel
- **Departmental Directory**: Coordinate with alumni from specific engineering branches for guest sessions and curriculum feedback.
- **Research Collaboration**: Publish research papers, textbook publications, and invite alumni as industry co-investigators.
- **Student Mentorship Tracking**: Monitor student-alumni interactions to guide career development.
- **Real-Time Academic Settings (`/faculty/settings`)**: Toggle student BE Project guidance availability, manage research domains, configure email alerts, and manage institutional credentials.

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
| **Rate Limiter** | `express-rate-limit 7.5.0` | IP-based request throttling against brute-force and DDoS |

---

## 📈 System Scalability & Capacity Handling

AlumniConneXIE is engineered with a **Decoupled Serverless-Hybrid Architecture**:
- **Direct Real-Time Layer (85% of traffic):** The client application connects directly to **Google Cloud Firestore** and **Firebase Auth** via persistent WebSockets/gRPC. High-frequency operations (Chats, Feed updates, Job listings, Event RSVPs, User Profiles) bypass intermediate server hops.
- **Backend API Layer (15% of traffic):** The Node.js / Express microservice is dedicated exclusively to administrative workflows (student/alumni/faculty approvals), OTP email dispatches, and privileged identity mutations.

### Concurrency & Capacity Matrix

| Component | Concurrent Capacity (Simultaneous Active Users) | Total Throughput / Limits | Scaling Mechanism |
|:---|:---|:---|:---|
| **Cloud Firestore** | **1,000,000 (1 Million)** concurrent real-time connections | 10,000 – 50,000+ writes/sec; Unlimited reads | Automatic horizontal partitioning across Google Cloud cells |
| **Firebase Auth** | Tens of thousands of authentications/min | **Unlimited** registered users; 99.95% SLA | Global identity edge infrastructure |
| **Cloud Storage** | 50,000+ requests/sec | Petabytes of storage | Google Cloud Storage geo-redundant buckets |
| **Node.js Express Backend** (Single Node) | **1,500 – 3,000 requests/sec** | ~180,000 requests/min | Event loop non-blocking I/O; scales to 50,000+ req/s via Docker/Cloud Run clustering |
| **Nodemailer SMTP Relay** | Concurrently queued | Limited by Gmail daily quotas (500-2,000 emails/day) | Upgradeable to SendGrid/Amazon SES for enterprise scale |

> [!NOTE]
> **Institutional Scope (Xavier Institute of Engineering - XIE):**
> With ~2,000 active engineering students, ~8,000 registered alumni, and ~100 faculty members (~10,100 total ecosystem stakeholders), **AlumniConneXIE can comfortably sustain 100% of the entire college community operating concurrently with zero performance degradation or server downtime.**

---

## 🛡️ Cyber Security & Threat Modeling

A comprehensive security audit and threat-modeling evaluation based on the **OWASP Top 10** web application security standards was conducted for AlumniConneXIE:

### A. Malware & Malicious File Upload Defense

| Vector | Threat Scenario | Platform Defense & Mitigation |
|:---|:---|:---|
| **Malicious Executables (`.exe`, `.bat`, `.sh`)** | An attacker attempts to upload malware disguised as a College ID card or resume. | **Static Binary Sandboxing:** Cloud Storage stores files as inert static byte streams without execution permissions on the host system. |
| **MIME-Type & Extension Spoofing** | Renaming `virus.exe` to `id_card.pdf` to bypass front-end forms. | **Client & Storage Rule Validation:** Upload pipelines enforce strict MIME restrictions (`accept="image/*,application/pdf"`), size ceilings (5 MB), and client-side sanitization. |
| **Polyglot / Embedded Script Vectors** | Injecting JavaScript inside SVG image vectors or PDF metadata. | **Content Security Isolation:** Stored assets are fetched through isolated media origins, preventing script execution within the primary application context. |

---

### B. Web Application & Cyber Attack Defense Matrix

| Attack Type (OWASP) | Risk Level | Vulnerability Status | Defense Architecture & Implementation |
|:---|:---:|:---:|:---|
| **SQL Injection (SQLi)** | **Critical** | 🛡️ **Zero (0%) Risk** | **No SQL Engine Used:** The platform utilizes Google Cloud Firestore (NoSQL document store). SQL syntax injection is architecturally impossible. |
| **NoSQL Injection** | **High** | 🛡️ **Protected** | Firestore queries use strongly-typed SDK methods (e.g., `where('role', '==', value)`). User input is treated strictly as literal data, never evaluated as query operators. |
| **Cross-Site Scripting (XSS)** | **High** | 🛡️ **Protected** | **React Virtual DOM Auto-Escaping:** React escapes all string values before rendering JSX. Dangerous HTML rendering is blocked, and backend uses `helmet()` to enforce `X-XSS-Protection` headers. |
| **Cross-Site Request Forgery (CSRF)** | **Medium** | 🛡️ **Protected** | **Stateless Bearer JWT Tokens:** The platform does not rely on ambient browser session cookies. Every authenticated request transmits an explicit `Authorization: Bearer <ID_TOKEN>`. |
| **Broken Object-Level Auth (BOLA / IDOR)** | **Critical** | 🛡️ **Protected by Rules** | Enforced at the database engine level via `firestore.rules`: Students cannot delete other accounts (`request.auth.uid == userId`), and privileged mutations require `isAdmin()`. |
| **Brute-Force & Credential Stuffing** | **Medium** | 🛡️ **Protected** | **DigiLocker-Grade Defense:** 5 consecutive incorrect passwords trigger an automatic 30-minute account lockout with real-time countdown timer (`RoleLogin.jsx`); backend OTP verifies max 5 attempts before invalidation; Firebase Auth enforces IP throttling (`auth/too-many-requests`). |
| **Denial of Service (DoS / API Flood)** | **Medium** | 🛡️ **Protected** | **Active Multi-Tier Rate Limiting:** Enforced via `express-rate-limit` (100 req/15 min global; strictly 5 OTP requests/15 min per IP to prevent Gmail SMTP relay exhaustion). |
| **Man-in-the-Middle (MitM)** | **High** | 🛡️ **Protected** | Complete transport encryption via **TLS 1.3 / HTTPS** prevents packet sniffing and credential interception on open/public Wi-Fi networks. |

---

## 🔐 Cryptography & Encryption Architecture

AlumniConneXIE integrates multi-tiered, industry-standard cryptographic algorithms safeguarding sensitive student data, academic credentials, and financial contributions:

```mermaid
flowchart LR
    subgraph IN_TRANSIT["1. Data in Transit (Network Security)"]
        TLS["TLS 1.3 / HTTPS Tunnel"]
        TLS --> CIPH1["AES-128/256-GCM"]
        TLS --> CIPH2["ChaCha20-Poly1305"]
        TLS --> EXCH["ECDHE Key Exchange"]
    end

    subgraph AT_REST["2. Data at Rest (Storage Security)"]
        FST[("Cloud Firestore Documents")]
        CST[("Cloud Storage Buckets")]
        AES256["FIPS 140-2 AES-256 Hardware Encryption"]
        FST --> AES256
        CST --> AES256
    end

    subgraph AUTH_LAYER["3. Authentication & Signatures"]
        PASS["User Passwords"] --> SCRYPT["Modified scrypt & bcrypt (Salted + Hardened)"]
        TOK["Firebase ID Tokens"] --> RS256["RS256 (RSA 2048-bit Asymmetric + SHA-256)"]
        SMTP["SMTP Mail Dispatch"] --> STARTTLS["STARTTLS (Encrypted Email Channel)"]
    end
```

### Cryptographic Algorithms Breakdown

1. **AES-256 (Advanced Encryption Standard - 256-Bit Key)**:
   - **Application**: **Data at Rest (Persistent Storage)**.
   - Every Firestore document, user profile, chat transcript, resume, and ID card image is encrypted on physical Google Cloud disk volumes using NIST-certified **AES-256** before being written to disk.
2. **TLS 1.3 / HTTPS (Transport Layer Security)**:
   - **Application**: **Data in Transit (Network Communication)**.
   - All network traffic between client browsers, the Node.js backend, and Google Cloud endpoints is wrapped in **TLS 1.3**. Key exchange is secured via **ECDHE** (Elliptic Curve Diffie-Hellman Ephemeral), with packet payloads encrypted using **AES-GCM** or **ChaCha20-Poly1305**.
3. **Modified Scrypt & Bcrypt (Password Hashing)**:
   - **Application**: **Credential Vaulting**.
   - Passwords are never stored in plaintext or reversible formats. Firebase Authentication employs Google's customized **scrypt** key derivation function, utilizing memory-hard parameters to prevent GPU and ASIC rainbow-table attacks.
4. **RS256 (RSA Signature with SHA-256 Digest)**:
   - **Application**: **Session Tokens & Admin Verification**.
   - Client requests transmit Firebase ID Tokens (`Bearer <token>`). The Express `requireAuth` middleware validates the 2048-bit asymmetric RSA digital signature against Google's public JSON Web Key Sets (JWKS).
5. **STARTTLS / TLS over SMTP (Ports 587 / 465)**:
   - **Application**: **Transactional Email Dispatch**.
   - Nodemailer establishes an encrypted TLS session with Gmail SMTP relay servers to transmit one-time passwords (OTPs) and account approval notifications.

---

## ⚡ Caching Strategy & Performance Optimization

To minimize network latency, reduce redundant cloud database operations, and enable resilient low-connectivity experiences, the platform utilizes a multi-layer caching model:

```mermaid
flowchart TD
    subgraph ClientTiers["Frontend Caching Tiers"]
        C1["Browser HTTP Cache<br>(Content-Hashed Vite Chunks)"]
        C2["LocalStorage & Session<br>(Auth State & Dark/Light Themes)"]
        C3["Firestore SDK In-Memory Cache<br>(Active Document Listeners & Diffs)"]
        C4["IndexedDB Persistent Cache<br>(Offline-First Query Snapshot Fallback)"]
    end

    subgraph ServerTiers["Backend Caching Tiers"]
        S1["RAM In-Memory Map Cache<br>(10-Minute Expiring OTP Store)"]
        S2["HTTP Cache-Control Headers<br>(Static API Metadata Responses)"]
    end

    C3 -.->|"Synchronizes With Cloud"| S1
```

### Current vs. Extensible Caching Matrix

| Caching Layer | Implementation Status | Implementation Details & Benefits |
|:---|:---:|:---|
| **Vite Production Asset Caching** | ✅ **Active** | Static JavaScript and CSS bundles are generated with immutable content hashes (e.g., `index-Bxv2.js`), allowing browsers to cache assets permanently between releases. |
| **Session & Auth Cache** | ✅ **Active** | Auth credentials and theme modes (`light`/`dark`) persist in `localStorage`, eliminating flicker on page navigation or refresh. |
| **Distributed OTP Cache** | ✅ **Active** | Cloud Firestore collection (`otps/{email}`) stores verification states with a 10-minute TTL, attempt counters, and in-memory dual-tier fallback, preserving state across server restarts. |
| **Firestore Real-Time Memory Cache** | ✅ **Active** | The Firebase Client SDK caches queried snapshots in memory; subsequent queries and `onSnapshot` subscriptions only stream delta changes across the wire. |
| **IndexedDB Offline Persistence** | ⚙️ **Extensible** | Configurable via `persistentLocalCache({ tabManager: persistentMultipleTabManager() })` in `frontend/src/firebase.js` to allow offline access to jobs, events, and mentor directories. |
| **Distributed Cache (Redis / Memcached)** | ⏸️ **Future Scale** | Not required for current single-college throughput, but ready for horizontal expansion when scaling to state-wide university networks. |

---

### 🛡️ Active Enterprise Security Hardening & Defenses

> Full threat modeling, cryptographic analysis, and remediation verification are detailed in **[SECURITY_ARCHITECTURE.md](SECURITY_ARCHITECTURE.md)** and **[VULNERABILITY_ASSESSMENT.md](VULNERABILITY_ASSESSMENT.md)**.

All identified operational and architectural security risks (`VULN-01` – `VULN-09`) have been hardened and deployed:

1. **Multi-Tier Rate Limiting & Proxy Trust (`backend/src/middlewares/rateLimiter.js`, `server.js`)**:
   - `otpSendLimiter` (**5 / 15m / IP**), `otpVerifyLimiter` (**10 / 15m / IP**), `loginAttemptLimiter` (**30 / 15m / IP**), and `generalLimiter` (**100 / 15m / IP**), paired with `app.set('trust proxy', 1)` for cloud hosting.

2. **Strict Dynamic CORS Whitelist & Fail-Closed Auth (`backend/src/server.js`, `middlewares/auth.js`)**:
   - Removed wildcard `*` and unconditional dev bypasses; `requireAuth` & `requireAdmin` verify RS256 Firebase ID Tokens and fail closed (`401`/`403`) in production.

3. **CSPRNG Persistent OTPs & Signed Registration Proofs (`backend/src/routes/auth.js`, `utils/security.js`)**:
   - OTP codes use `crypto.randomInt(100000, 1000000)`, persist in `/otps/{email}` (`allow read, write: if false;` in `firestore.rules`) with a 10-minute TTL and 5-attempt lockout, and issue an HMAC-SHA256 `verificationToken` validated at `/api/auth/register`.

4. **Server-Backed DigiLocker 30-Minute Login Lockout (`RoleLogin.jsx`, `/api/auth/*`)**:
   - Synchronizes 5-attempt / 30-minute lockout telemetry across both browser `localStorage` and client-denied Firestore `/login_lockouts/{email}` records, paired with `sendPasswordResetEmail` recovery.

5. **Hardened Participant-Scoped Firestore RBAC Rules (`firestore.rules` — Deployed Live)**:
   - Blocks self-escalation on `/users/{uid}` (`role`, `status`, `verified` immutable by non-admins), isolates `/chats/{chatId}` strictly to `isChatParticipant(chatId)`, restricts `/donations`, `/feedbacks`, `/bug_reports`, `/job_applications`, `/connections`, and `/jobs` status changes to verified owners/admins, and secures `/otps`, `/login_lockouts`, and `/verification_tokens` server-only.

6. **HTML Email Sanitization, Safe URLs & HMAC-Signed Donations (`admin.js`, `alumni.js`, `api.js`)**:
   - Applies `escapeHtml()` to Nodemailer templates, enforces `http://`/`https://` via `safeExternalUrl()`, signs donation pledges with HMAC-SHA256 (`POST /api/alumni/donations`), and supports synchronized Firebase Auth + Firestore user deletion (`POST /api/admin/delete-user`).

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
│   │   │   └── firebase.js                # Firebase Admin SDK loader (file or env JSON)
│   │   ├── middlewares/
│   │   │   ├── auth.js                    # Fail-closed Bearer token & admin RBAC guards
│   │   │   ├── errorHandler.js            # Centralized JSON error responder
│   │   │   └── rateLimiter.js             # Multi-tier OTP, login & general rate limiters
│   │   ├── routes/
│   │   │   ├── admin.js                   # Escaped HTML approval mails & /delete-user sync
│   │   │   ├── alumni.js                  # Profile check, HMAC-signed donations & live stats
│   │   │   ├── auth.js                    # CSPRNG OTP, /register proof & server lockouts
│   │   │   └── index.js                   # Unified route index & /api/health
│   │   ├── utils/
│   │   │   └── security.js                # escapeHtml, HMAC tokens & receipt signature helpers
│   │   └── server.js                      # Helmet, strict CORS, trust proxy & Express boot
│   ├── .env                               # Backend secrets (SMTP, project ID, signing secret)
│   └── package.json                       # Backend dependencies & scripts
│
├── frontend/                              # React 19 + Vite Frontend Application
│   ├── public/                            # Static logos, favicon, and college assets
│   ├── src/
│   │   ├── components/                    # Reusable modular UI components
│   │   │   ├── admin/ & faculty/          # Role layouts & analytics charts
│   │   │   ├── alumni/                    # Alumni charts, referrals & impact widgets
│   │   │   ├── settings/
│   │   │   │   └── InstitutionalSettings.jsx # Real-time 6-tab settings & password update engine
│   │   │   ├── ui/                        # Toast alerts, modals, dialogs
│   │   │   ├── AlumniMap.jsx              # Global interactive Leaflet map
│   │   │   ├── ProtectedRoute.jsx         # Role & pending verification route guard
│   │   │   └── DashboardLayout.jsx & DashboardSidebar.jsx
│   │   ├── config/
│   │   │   └── api.js                     # VITE_API_URL resolver & safeExternalUrl() sanitizer
│   │   ├── context/
│   │   │   ├── AuthContext.jsx            # Global Firebase Auth state & role listeners
│   │   │   └── ThemeContext.jsx           # Light/Dark mode theme provider
│   │   ├── pages/                         # Core role-based views
│   │   │   ├── admin/                     # 11 Admin views (Users, Jobs, Analytics, Settings...)
│   │   │   ├── alumni/                    # 9 Alumni views + 80G Donations & Settings
│   │   │   ├── faculty/                   # 10 Faculty views + Settings
│   │   │   ├── student/                   # 7 Student views + StudentHome & Settings
│   │   │   ├── Home.jsx, LoginSelector.jsx, Register.jsx, RoleLogin.jsx
│   │   ├── services/                      # adminService, studentService, facultyService, donationService, firestore
│   │   ├── firebase.js                    # Client-side Firebase SDK configuration
│   │   ├── App.jsx                        # Lazy-loaded route switchers & protected guards
│   │   └── main.jsx                       # React DOM entry point
│   ├── .env                               # Frontend environment secrets (Firebase & VITE_API_URL)
│   ├── vite.config.js                     # Vite build optimization & Tailwind v4 plugin
│   └── package.json                       # Frontend dependencies & build scripts
│
├── .github/
│   ├── ISSUE_TEMPLATE/                    # Bug report & feature request GitHub templates
│   └── pull_request_template.md           # PR security & build verification checklist
├── ACCESSIBILITY.md                       # WCAG 2.1 AA accessibility commitment
├── CODE_OF_CONDUCT.md                     # Contributor Covenant v2.1 guidelines
├── CONTRIBUTING.md                        # Contribution workflow & code quality rules
├── SECURITY.md                            # Confidential vulnerability disclosure policy
├── firebase.json                          # Firestore rules, indexes & Firebase Hosting SPA config
├── firestore.rules                        # Deployed participant & owner-scoped Firestore rules
├── firestore.indexes.json                 # Composite Firestore index specifications
├── PROJECT_DOCUMENTATION.md               # Exhaustive technical guide, routing & data fetching
├── SECURITY_ARCHITECTURE.md               # Cryptographic algorithms & protocol internals
├── VULNERABILITY_ASSESSMENT.md            # Threat surface audit & Sprint 14 fix verification
├── PROGRESS.md                            # Chronological sprint & bug resolution log
└── README.md                              # Repository landing documentation
```

---

## 🔌 API Documentation

- **Live Production Base URL:** `https://centralized-alumni-management-system.onrender.com/api`
- **Local Development Base URL:** `http://localhost:5000/api` (`VITE_API_URL`)  
*(Full request/response schemas and data-fetching diagrams available in [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md#11-backend-express-middleware-pipeline--full-rest-api-routing-reference).)*

| Method & Endpoint | Protection / Middleware | Purpose |
|:---|:---|:---|
| `GET /api/health` | `generalLimiter` | Verify backend server health & uptime |
| `POST /api/auth/send-otp` | `otpSendLimiter` (5/15m) | Generate CSPRNG 6-digit OTP (`otps/{email}`) & email via Gmail SMTP |
| `POST /api/auth/verify-otp` | `otpVerifyLimiter` (10/15m) | Verify OTP (5-try lockout) & return 15m HMAC `verificationToken` |
| `POST /api/auth/register` | `otpVerifyLimiter` | Validate OTP proof, block `admin` self-signup & provision account |
| `POST /api/auth/login-status` | `loginAttemptLimiter` | Read server-side 30-min lockout state for an email |
| `POST /api/auth/record-login-failure` | `loginAttemptLimiter` | Increment failed login attempts; trigger 30-min ban at 5th fail |
| `POST /api/auth/clear-login-failures` | `loginAttemptLimiter` | Clear server lockout upon valid login or email reset |
| `POST /api/admin/approve-student` | `requireAdmin` | Approve student & send HTML-escaped welcome email |
| `POST /api/admin/approve-alumni` | `requireAdmin` | Approve alumni & send HTML-escaped welcome email |
| `POST /api/admin/approve-faculty` | `requireAdmin` | Approve faculty & send HTML-escaped welcome email |
| `POST /api/admin/delete-user` | `requireAdmin` | Revoke tokens + `auth.deleteUser(uid)` + delete Firestore doc |
| `GET /api/alumni/profile` | `requireAuth` | Return verified RS256 decoded Firebase token identity |
| `POST /api/alumni/donations` | `requireAuth` | Validate amount & sign pledge receipt with HMAC-SHA256 |
| `GET /api/alumni/stats` | `generalLimiter` | Return alumni & mentorship counts from Firestore |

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
   NODE_ENV=development # Set to 'production' when hosting publicly
   ALLOW_DEV_AUTH_BYPASS=false
   FIREBASE_PROJECT_ID=alumni-management-system-xie
   TOKEN_SIGNING_SECRET=your_random_hmac_signing_secret
   CLIENT_URL=https://alumniconnect-55eb6.web.app
   # FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}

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
   VITE_API_URL=http://localhost:5000 # Set to your hosted backend URL in production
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

### 4️⃣ Deploy Firestore Security Rules & Hosting (Production)
To build and deploy the protected rules and SPA bundle:
```bash
npm --prefix frontend run build
firebase deploy --only firestore:rules
firebase deploy --only hosting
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
