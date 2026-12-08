# 📈 AlumniConneXIE — Project Progress & Development Log

**Institution:** Xavier Institute of Engineering (XIE), Mumbai  
**Project:** Centralized Alumni Management System (AlumniConneXIE)  
**Lead Developer:** Miss Nidhi Vekhande  
**Repository:** [nidhi808/Centralized-Alumni-Management-System](https://github.com/nidhi808/Centralized-Alumni-Management-System.git)  
**Last Updated:** November 20, 2026

---

## 📌 Executive Summary

AlumniConneXIE is an enterprise-grade institutional web platform connecting **Students**, **Faculty**, **Alumni**, and **College Administrators** into a unified, secure, real-time ecosystem.

This document serves as the **single source of truth** for all implemented milestones, architectural decisions, security hardenings, bug resolutions, and the upcoming sprint backlog.

---

## 📊 Quick Status Dashboard

| Metric | Status | Remarks |
|:---|:---:|:---|
| **Frontend Build** | `PASS (0 errors)` | Vite v7.3 + React 19 production build validated |
| **Backend API** | `OPERATIONAL` | Express + Nodemailer SMTP relay on port 5000 |
| **Firestore Security Rules**| `DEPLOYED (100%)` | Admin privileges & RBAC active via `firebase_deploy` |
| **Email Notification Engine** | `ACTIVE` | Branded HTML emails via Gmail App Password SMTP |
| **Real Data Integrity** | `LIVE (100% Real-Time)` | Dashboards, Charts, Leaderboards, Profiles & Directories powered by Firestore |
| **Security Posture** | `HARDENED (9/9 FIXED)` | Fail-closed Auth, strict CORS, participant rules, server lockouts |
| **Hosting Readiness** | `READY` | `vite build` & backend security checks verified; rules deployed live |

---

## 🚀 Chronological Sprint History & Milestones

### 🏁 Sprint 1: Foundation, Routing & RBAC Architecture
- **Multi-Role Authentication**: Built Firebase Auth integration supporting Email/Password and Google OAuth with automatic role tagging (`admin`, `alumni`, `student`, `faculty`).
- **Protected Routing**: Created `ProtectedRoute` components with role-based redirection:
  - Students ➔ `/student/dashboard` (or `/student/verification` if pending)
  - Alumni ➔ `/alumni/portal` (or `/alumni/verification` if pending)
  - Faculty ➔ `/faculty/dashboard`
  - Admin ➔ `/admin/dashboard`
- **Glassmorphic UI Foundation**: Styled with Tailwind CSS, custom fonts, dark/light theme toggle, and fluid Framer Motion animations.

### 💼 Sprint 2: Core Institutional Modules
- **Mentorship Hub**: Handshake request-and-accept workflow between students and verified alumni.
- **Job & Internship Board**: Alumni post vacancies; college administrators vet openings before public broadcast.
- **Section 80G University Donation Portal**: Instant digital contribution gateway generating client-side, print-ready, Section 80G tax-compliant PDF receipts (`jsPDF` + `html2canvas`).
- **Interactive Global Alumni Map**: Visual mapping of alumni distribution across global cities.

### 🛡️ Sprint 3: Security Hardening & Firestore Access Control
- **Admin Permission Fix**: Diagnosed and resolved `"Failed to approve user: Missing or insufficient permissions"` error in `firestore.rules`.
- **RBAC Rule Hardening**:
  - Implemented `isAdmin()` security rule helper referencing institutional admin credentials (`alumniconnect28@gmail.com`).
  - Granted administrators authorized permissions to update and delete user accounts across `/users/{userId}` and manage `/connections/{connectionId}`.
  - Deployed live rules to Firebase Cloud using `firebase deploy --only firestore:rules`.

### 📧 Sprint 4: Free Automated Transactional Email Engine
- **Zero-Cloud-Cost Design**: Integrated Express REST endpoints (`/api/admin/approve-alumni`, `/api/admin/approve-student`, `/api/admin/approve-faculty`) with Nodemailer using Gmail SMTP.
- **Branded Notification Templates**:
  - Automatically dispatches an official **"🎓 Access Granted: Dashboard Unlocked"** email with direct login links upon admin approval.
  - Development mode authentication bridge allows instant token extraction and resilient fallback execution.

### 🧹 Sprint 5: Real Data Integration & Zero Dummy Data Initiative
- **Alumni Dashboard Live Sync**:
  - Replaced hardcoded email prefixes with dynamic Firestore profile names (`Welcome back, Miss Nidhi Vekhande!`).
  - Wired `ImpactStats.jsx` to live Firestore queries (`jobs`, `connections`, `donations`).
  - Dynamic profile completeness progress calculation.
  - Wired `AnalyticsCharts.jsx` to real registered user distributions across college departments (Computer, IT, Electronics, Mechanical).
  - Deleted legacy dummy test entries from `success_stories`.
- **Alumni Mentorship Real Connect**:
  - Removed hardcoded `MOCK_MENTORS` (`Dr. Anita Desai`, `Rahul Sharma`, `Kabir Singh`).
  - Connected mentor cards to real approved Alumni and Faculty from Firestore `users`.

### 🎨 Sprint 6: Profile Panels Redesign & Visual Bug Eradication
- **Avatar Negative Margin Isolation**:
  - Fixed visual bug where profile names and badges were sliced in half by the cover photo banner.
  - Confined `-mt-16 md:-mt-20` strictly to the avatar box, ensuring the user's name, role, and department sit 100% cleanly inside the white card body.
- **Profile Unification Across All Roles**:
  - **Alumni Profile (`AlumniProfile.jsx`)**: Removed auto-calculated experience (`4+ yrs`), fake bio, fake skills, and redundant 4-box stat strips. Added clean empty states.
  - **Student Profile (`StudentProfile.jsx`)**: Stripped fake roll number (`23BCE1001`), hardcoded address, fake bio, and dummy hackathons. Added direct `+ Add Objective`, `+ Add Skills`, and `+ Add Project/Award` buttons.
  - **Faculty Profile (`FacultyProfile.jsx`)**: Stripped fake faculty ID (`XIE-FAC-101`), room number, fake bio, fake specializations, and dummy IEEE papers. Added direct `+ Add` actions.

### 🔒 Sprint 7: Security Audit & Vulnerability Closure
- **Developer Bypass Removal**:
  - Identified and removed public **"DEVELOPER BYPASS: Approve My Account Now"** buttons from both `StudentWaitingRoom.jsx` and `AlumniVerification.jsx`.
  - Removed `handleDemoApprove` code, securing the verification flow so only verified college admins can grant platform access.
- **Reactive Real-Time Approval Listener**:
  - Added live Firestore `onSnapshot` listener to `StudentWaitingRoom.jsx` so that the exact moment an administrator approves a student, their screen instantly transitions to the dashboard without requiring a page refresh.

### 📚 Sprint 8: Comprehensive Documentation Overhaul
- **System Architecture & User Flow**: Created production-grade Mermaid diagrams (System Architecture Flowchart + User Flow Sequence Diagram) matching enterprise standards.
- **Complete Institutional README**: Documented problem statement, approach, full tech stack tables, API endpoint documentation, and copyright assignment to Miss Nidhi Vekhande / XIE.

### 🏛️ Sprint 9: Faculty Verification Pipeline & Live Email Approval
- **Dedicated Faculty Waiting Room (`FacultyVerification.jsx`)**:
  - Built institutional verification screen matching Student and Alumni flows (timeline progress tracker, submitted credentials summary, sign-out).
  - Integrated real-time `onSnapshot` listener on `users/{uid}` so when an admin approves, the screen automatically and seamlessly transitions to the dashboard without a page refresh.
- **Routing & Registration Guards**:
  - `ProtectedRoute.jsx`: Intercepts unapproved faculty members (`status: 'pending'`) and routes them to `/faculty/verification`.
  - `Register.jsx`: Sets faculty registration status to `pending` and redirects to `/faculty/verification`.
  - `RoleLogin.jsx`: Directs pending faculty logins to the verification waiting room instead of letting unapproved users access the faculty portal.
- **Admin Approval & Email Dispatch**:
  - Admin clicks approve in `/admin/users` ➔ Firestore updates `status: 'approved'` ➔ Backend `/api/admin/approve-faculty` sends branded "Access Granted" HTML email to the faculty member.

### 🛡️ Sprint 10: Scalability Analysis, Threat Modeling, Cryptography & Caching
- **Capacity & Concurrency Matrix**: Analyzed platform throughput for 10,000+ ecosystem users (Cloud Firestore 1M connections, 50,000 writes/sec, Node.js single-node 3,000 req/sec).
- **Threat Modeling (OWASP Top 10)**: Evaluated SQLi (0%), NoSQL injection defense, XSS auto-escaping in React virtual DOM, CSRF mitigation via stateless Bearer JWTs, and malware static sandboxing.
- **Cryptographic Architecture**: Documented AES-256 (storage at rest), TLS 1.3 / HTTPS (data in transit), modified Scrypt/Bcrypt (password vaulting), and RS256 (asymmetric JWT verification).
- **Caching Tiers Documentation**: Detailed active browser Vite asset caching, session storage, backend in-memory OTP map cache, Firestore SDK live memory caching, and extensible IndexedDB offline persistence.
- **Documentation Upgrade**: Integrated complete technical sections, Mermaid flowcharts, and comparison matrices directly into `README.md`.

### 🔒 Sprint 11: Security Hardening & 4 Core Weak Points Eradication
- **Weak Point 1 Solved (Distributed Persistent OTP Storage)**:
  - Migrated OTP generation from volatile RAM-only Map to **Cloud Firestore collection (`otps/{email}`)** with memory fallback.
  - Added strict brute-force attempt counter locking out requests after 5 incorrect tries.
  - Implemented automatic post-verification document deletion to eliminate replay attacks.
- **Weak Point 2 Solved (Resilient Email Error Handling & Quota Monitoring)**:
  - Added detection for Gmail SMTP daily sending limits (`550 5.4.5 quota exceeded`).
  - Gracefully alerts admins while preserving database status updates so workflows never crash.
- **Weak Point 3 Solved (Multi-Tier Rate Limiting)**:
  - Installed and configured `express-rate-limit`.
  - Mounted `otpSendLimiter` (max 5 OTP dispatches per 15 min per IP) preventing email bombing and quota drainage.
  - Mounted `otpVerifyLimiter` (max 10 verification attempts per 15 min per IP) and `generalLimiter` (100 req / 15 min per IP).
- **Weak Point 4 Solved (Strict Dynamic CORS Whitelist)**:
  - Replaced insecure wildcard `origin: '*'` with an explicit domain whitelist (`localhost:5173`, `127.0.0.1:5173`, `alumniconnexie.web.app`, `firebaseapp.com`, `CLIENT_URL`).
  - Added strict `firestore.rules` denying direct client read/write to `/otps/{otpId}` (`allow read, write: if false;`).

### 🔒 Sprint 12: DigiLocker-Grade 30-Minute Account Lockout & Recovery
- **Consecutive Attempt Ceiling**: Implemented a 5-failed-attempt threshold in `RoleLogin.jsx` tracking incorrect credentials per email.
- **30-Minute Security Suspension**: 5th failure activates an immediate 30-minute lockout with persistent localStorage state preserving the suspension across browser reloads.
- **Live Countdown Display**: Rendered a high-visibility red security banner with live `MM:SS` countdown timer and disabled login inputs/buttons.
- **Self-Service Recovery Bridge**: Added a Forgot Password modal calling `sendPasswordResetEmail` allowing verified account holders to restore access immediately via their institutional email.

### ⚙️ Sprint 13: Universal Real-Time Institutional Settings & Security Suite
- **Universal Institutional Settings Engine (`InstitutionalSettings.jsx`)**:
  - Implemented 6 reactive tabs: Personal & Academic Identity, Role-Specific Controls, Security & Credentials, Directory & Privacy, Notification Preferences, and Account Lifecycle & Data Export.
  - Zero dummy data: Live bi-directional synchronization with Firestore `users/{uid}` via `onSnapshot` listeners and debounced updates.
- **Role-Specific Academic Features**:
  - **Alumni**: Mentorship availability toggle (`availableForMentoring`), company referral readiness badge (`openForReferrals`), current employer, designation.
  - **Student**: Target career tracks (Full-Stack, AI/ML, Cloud/DevOps, Cybersecurity, Higher Studies), graduation year, PRN/Roll verification.
  - **Faculty**: Departmental project guidance availability toggle (`willingToGuideProjects`), research specialization tags.
  - **Admin**: System-wide campus maintenance mode toggle, emergency broadcast banner toggle.
- **Authentic Password Re-Authentication & Update**:
  - Direct integration with Firebase `EmailAuthProvider.credential`, `reauthenticateWithCredential`, and `updatePassword`.
  - Catches `auth/requires-recent-login` and prompts re-auth safely; includes transport encryption status indicator (TLS 1.3).
- **Directory Privacy & Contact Masking**:
  - Toggles for public directory visibility, phone number masking from peers, and PRN display.
- **GDPR & Institutional Data Portability**:
  - 1-click institutional profile archive export to structured JSON.
- **Router & Navigation Integration**:
  - Added `/student/settings` and `/alumni/settings` to `App.jsx` and added active `Settings` links (`FaCog`) to student and alumni sidebars in `DashboardSidebar.jsx`.

### 🔐 Sprint 14: Pre-Hosting Security Hardening & Vulnerability Remediation (`VULN-01` – `VULN-09`)
- **Fail-Closed Backend Auth & Strict CORS (`backend/src/middlewares/auth.js`, `server.js`)**:
  - Removed unconditional `NODE_ENV !== 'production'` auth & CORS bypasses and eliminated silent error pass-throughs (`return next()`). Added `app.set('trust proxy', 1)` for hosted proxies.
- **Database RBAC Lockdown (`firestore.rules`)**:
  - Blocked self-escalation on `/users/{userId}` (immutable `role`, `status`, `verified`, `approvedAt`, `maintenanceMode`, `systemBanner` for non-admins; blocked signup as `admin`).
  - Restricted `/chats` strictly to chat participants (`isChatParticipant`), locked `/donations`, `/job_applications`, `/feedbacks`, `/bug_reports`, `/connections`, and `/jobs` status mutations to owners/admins, and added client-denied `/login_lockouts` & `/verification_tokens` collections.
- **CSPRNG OTPs, Signed Registration Proofs & Server Lockout (`backend/src/routes/auth.js`, `Register.jsx`, `RoleLogin.jsx`)**:
  - Replaced `Math.random()` with `crypto.randomInt(100000, 1000000)`.
  - Added HMAC-SHA256 `verificationToken` flow (`/api/auth/verify-otp` ➔ `/api/auth/register`) and server-backed 5-attempt / 30-min login lockout endpoints.
- **HTML Email Escaping, Full User Deletion & Signed Donations (`admin.js`, `alumni.js`, `utils/security.js`)**:
  - Added `escapeHtml()` on Nodemailer approval emails and replaced hardcoded `localhost` URLs with `CLIENT_URL` / `VITE_API_URL`.
  - Added `POST /api/admin/delete-user` for synchronized Firebase Auth + Firestore deletion and `POST /api/alumni/donations` for HMAC-SHA256 signed donation ledger recording.
  - Migrated `AlumniDirectory.jsx` from `mockAlumni` DB writes to live `subscribeToAllAlumni`, and applied `safeExternalUrl()` (`http://`/`https://` guard) across all profile links.

### 📊 Sprint 15: Live Firestore Analytics, Error Resilience & Community Standards
- **Unified Live Analytics Aggregator (`adminService.js`)**:
  - Built `subscribeToLiveAnalytics()` with selective source flags (`{ includeEvents, includeConnections }`), per-source `ready` state tracking, explicit `errors` reporting with Retry resubscribe, and `normalizeDeptCode()` preserving faculty-only departments (`d.faculty > 0`).
  - Removed unnecessary `events` read from `getDepartmentStats()`.
- **Zero-Mock Dashboard Charts**:
  - Replaced hardcoded mock arrays and fallback placeholder figures in `AdminDashboard.jsx`, `AdminAnalytics.jsx`, `AdminDashboardCharts.jsx`, `FacultyDashboardCharts.jsx`, and `AnalyticsCharts.jsx`, and eliminated `mockLeaderboard` (`Raj Patel`, etc.).
  - Updated labels to **Approved Jobs vs Alumni by Department** and **Approved Jobs & Events**, converted Engagement Breakdown into an independent BarChart, and checked nonzero series before rendering department charts.
  - Embedded live `<FacultyDashboardCharts />` into `FacultyDashboard.jsx`.
- **GitHub Community Standards (`1a237be`)**:
  - Added `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `ACCESSIBILITY.md`, `.github/ISSUE_TEMPLATE/` (`bug_report.md`, `feature_request.md`), and `.github/pull_request_template.md`.

---

## 🐛 Bug Resolution & Tracking Matrix

| ID | Issue Description | Severity | Affected File(s) | Status | Resolution |
|:---:|:---|:---:|:---|:---:|:---|
| **BUG-01** | `auth/email-already-in-use` during Alumni Registration | Medium | Firebase Auth | **RESOLVED** | Removed prior Google Sign-in conflict from Firebase Auth console. |
| **BUG-02** | `"Missing or insufficient permissions"` on Admin Approval | High | `firestore.rules` | **RESOLVED** | Added `isAdmin()` check to `allow update` on `/users/{userId}`; deployed to cloud. |
| **BUG-03** | No notification email sent upon user approval | Medium | `backend/routes/admin.js` | **RESOLVED** | Added Nodemailer SMTP dispatcher with branded HTML templates and direct login button. |
| **BUG-04** | Profile names sliced in half across cover photo banner | Medium | Profile JSX files | **RESOLVED** | Separated avatar from details; applied negative margin only to avatar image container. |
| **BUG-05** | Auto-calculated experience showing `4+ yrs` for new alumni | Low | `AlumniProfile.jsx` | **RESOLVED** | Removed automatic `currentYear - batch` formula; field only shows if explicitly provided. |
| **BUG-06** | Dummy skills & hackathon awards appearing on profiles | Low | Student & Faculty profiles | **RESOLVED** | Replaced hardcoded fallback arrays with live Firestore array reads & clean empty states. |
| **BUG-07** | Public Developer Bypass button in Waiting Rooms | Critical | Waiting Room pages | **RESOLVED** | Completely deleted bypass buttons and handler functions from production code. |
| **BUG-08** | Alumni Directory rendering hardcoded mock profiles | High | `AlumniDirectory.jsx` | **RESOLVED** | Migrated to live Firestore `subscribeToAllAlumni` & `sendConnectionRequest`. |
| **BUG-09** | Admin & Faculty Charts showing hardcoded mock stats | Medium | `AdminDashboardCharts.jsx`, `FacultyDashboardCharts.jsx`, `AdminAnalytics.jsx`, `AnalyticsCharts.jsx`, `AdminDashboard.jsx` | **RESOLVED** | Wired all charts and top-performers leaderboard to live `subscribeToLiveAnalytics()` aggregations. |
| **BUG-10** | Admin user deletion leaves orphaned account in Firebase Auth | High | `AdminUsers.jsx`, `admin.js` | **RESOLVED** | Added fail-closed `POST /api/admin/delete-user` revoking tokens & calling `auth.deleteUser(uid)`. |

---

## 📦 Verified Git Commit Trail

```text
20f92dc (HEAD -> main, origin/main)
fix(security): remove developer bypass buttons from student and alumni waiting rooms

008b2b3
docs: comprehensive README with system architecture, user flows, setup, and copyright

b88197c
feat: real data integration, approval notifications, and unified profiles

f3e349e
Merge branch 'main' of https://github.com/nidhi808/Centralized-Alumni-Management-System

6164950
feat: update navigation, protect routes, and add Firebase config

16d5b75
feat: design premium, detailed Section 80G compliant university donation receipts
```

---

## 🎯 Next Steps & Upcoming Backlog

1. **Alumni Geolocation Coordinates**:
   - Integrate lightweight OpenStreetMap / Nominatim geocoding so that when an alumnus enters their city, latitude/longitude are stored and displayed live on the Global Alumni Map (`AlumniMap.jsx`).
2. **External Payment Gateway Settlement (`donations`)**:
   - Integrate Razorpay/Stripe checkout webhook verification alongside the existing HMAC-SHA256 receipt signature ledger (`/api/alumni/donations`).
3. **Firebase App Check Enforcement**:
   - Enable reCAPTCHA v3 attestation in Firebase Console for production client-to-Firestore protection.

---

<div align="center">
  <sub>Document maintained by Miss Nidhi Vekhande • Xavier Institute of Engineering (XIE)</sub>
</div>
