# 🛡️ AlumniConneXIE — Security Architecture, Cryptographic Algorithms & Protocol Analysis

> **Deep-Dive Security Reference**  
> **Scope:** Client SPA Security (`frontend/`), Express API Gateway (`backend/`), Cloud Identity (`Firebase Auth`), Database Authorization (`firestore.rules`), and SMTP Mail Transport (`Nodemailer`).  
> **Accuracy Notice:** Every algorithm, parameter, header, and file path documented below reflects the exact implementation currently present in the repository, including explicit notes distinguishing active runtime protections from development-mode behaviors and planned hardening items.

---

## 📑 Table of Contents

1. [Defense-in-Depth Security Architecture Overview](#1-defense-in-depth-security-architecture-overview)
2. [Cryptographic Algorithms Used — Why & How They Work](#2-cryptographic-algorithms-used--why--how-they-work)
   - [2.1 Password Key Derivation: Modified Scrypt](#21-password-key-derivation-modified-scrypt)
   - [2.2 Asymmetric JWT Signatures: RS256 (RSA-2048 + SHA-256)](#22-asymmetric-jwt-signatures-rs256-rsa-2048--sha-256)
   - [2.3 Network Transport Security: TLS 1.3, ECDHE, AES-GCM & ChaCha20-Poly1305](#23-network-transport-security-tls-13-ecdhe-aes-gcm--chacha20-poly1305)
   - [2.4 Data-at-Rest Encryption: FIPS 140-2 AES-256](#24-data-at-rest-encryption-fips-140-2-aes-256)
   - [2.5 Authenticated Email Channel: STARTTLS over SMTP](#25-authenticated-email-channel-starttls-over-smtp)
3. [Backend Gateway Security Controls](#3-backend-gateway-security-controls)
   - [3.1 HTTP Security Headers via Helmet (`helmet` v8.0.0)](#31-http-security-headers-via-helmet-helmet-v800)
   - [3.2 Strict Dynamic CORS Origin Whitelist](#32-strict-dynamic-cors-origin-whitelist)
   - [3.3 Multi-Tier Rate Limiting (`express-rate-limit` v8.7.5)](#33-multi-tier-rate-limiting-express-rate-limit-v875)
   - [3.4 Bearer Token & Admin Privilege Verification (`requireAuth`, `requireAdmin`)](#34-bearer-token--admin-privilege-verification-requireauth-requireadmin)
4. [Authentication, OTP & Brute-Force Lockout Engineering](#4-authentication-otp--brute-force-lockout-engineering)
   - [4.1 Persistent OTP Verification Pipeline & Anti-Brute-Force Lock](#41-persistent-otp-verification-pipeline--anti-brute-force-lock)
   - [4.2 DigiLocker-Style 30-Minute Login Lockout Policy](#42-digilocker-style-30-minute-login-lockout-policy)
   - [4.3 Out-of-Band Password Reset (`oobCode`) & Credential Re-Authentication](#43-out-of-band-password-reset-oobcode--credential-re-authentication)
5. [Database & Frontend Authorization (RBAC)](#5-database--frontend-authorization-rbac)
   - [5.1 Cloud Firestore Security Rules (`firestore.rules`) Matrix](#51-cloud-firestore-security-rules-firestoreules-matrix)
   - [5.2 Frontend Route & Verification Waiting-Room Isolation](#52-frontend-route--verification-waiting-room-isolation)
6. [User Privacy Controls & Data Portability](#6-user-privacy-controls--data-portability)
7. [Threat Modeling & Attack Mitigation Matrix](#7-threat-modeling--attack-mitigation-matrix)
8. [Transparent Security Audit & Production Hardening Checklist](#8-transparent-security-audit--production-hardening-checklist)

---

## 1. Defense-in-Depth Security Architecture Overview

AlumniConneXIE implements a **6-layer security architecture** ensuring that failure at any single layer does not compromise the entire institutional database:

```mermaid
flowchart TD
    L1["Layer 1: Transport Security<br>(TLS 1.3 / HTTPS + ECDHE + STARTTLS SMTP)"]
    L2["Layer 2: Edge & HTTP Defense<br>(Helmet Headers + Dynamic CORS Origin Whitelist)"]
    L3["Layer 3: Abuse & Brute-Force Mitigation<br>(express-rate-limit + 5-Try OTP Lock + 30-Min Login Lockout)"]
    L4["Layer 4: Identity & Cryptographic Auth<br>(Firebase Auth Scrypt + RS256 JWT + Google/LinkedIn OAuth)"]
    L5["Layer 5: Authorization & RBAC<br>(ProtectedRoute + requireAdmin + Firestore Security Rules)"]
    L6["Layer 6: Storage & Privacy Controls<br>(AES-256 at Rest + Client-Denied /otps + Field Masking & JSON Export)"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6
```

---

## 2. Cryptographic Algorithms Used — Why & How They Work

### 2.1 Password Key Derivation: Modified Scrypt
*Used automatically by **Firebase Authentication** whenever accounts register or update passwords in [`AuthContext.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/context/AuthContext.jsx) and [`InstitutionalSettings.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/components/settings/InstitutionalSettings.jsx).*

#### Why Modified Scrypt Was Chosen (Instead of MD5, SHA-256, or Plain Bcrypt)
- Fast cryptographic hashes like `SHA-256` or `MD5` are designed for speed, allowing modern GPUs/ASICs to test **billions of password guesses per second**.
- Standard `PBKDF2` consumes heavy CPU cycles but almost zero RAM, leaving it vulnerable to parallel ASIC hardware cracking.
- **Scrypt** is a **memory-hard Key Derivation Function (KDF)**. Every single password verification requires allocating and randomly indexing a large block of volatile RAM, making custom ASIC cracking economically infeasible.
- Firebase Authentication further hardens standard Scrypt using Google's **Modified Scrypt** variant combined with AES encryption over a project-wide **signer key** and per-user **random cryptographic salt**.

#### How Modified Scrypt Works Internally
```text
Plaintext Password + Random Per-User Salt (16+ bytes)
        │
        ▼
  [1] PBKDF2-HMAC-SHA256 Expansion ──► Generates initial pseudo-random byte blocks
        │
        ▼
  [2] ROMix (Memory-Hard Loop)
        ├── Allocates N large memory blocks (cost parameter N, block size r)
        ├── Sequentially fills memory vector V[0 .. N-1] using Salsa20/8 core mixing
        └── Reads V[j] at pseudorandom indices j derived from current state (anti-parallelization!)
        │
        ▼
  [3] Final PBKDF2-HMAC-SHA256 Compression ──► Fixed-length Derived Key
        │
        ▼
  [4] AES-CTR / Signer-Key Wrapping ──► Stored Salt + Hardened Hash (Never plaintext!)
```
Because step `[2]` reads random indices from a large RAM array (`V[j]`), an attacker cannot trade memory for time without exponentially exploding latency. Furthermore, unique per-user salts guarantee that two students using the exact same password produce completely different stored hashes, neutralizing precomputed **Rainbow Tables**.

---

### 2.2 Asymmetric JWT Signatures: RS256 (RSA-2048 + SHA-256)
*Used by Firebase Auth to mint client **ID Tokens** and verified server-side by `admin.auth().verifyIdToken(token)` in [`backend/src/middlewares/auth.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/middlewares/auth.js).*

#### Why RS256 Over Symmetric HS256
- In symmetric **HS256**, the same shared secret signs and verifies tokens. If a backend verification service were compromised, an attacker could forge arbitrary admin tokens.
- In asymmetric **RS256**, **only Google's Identity servers possess the Private RSA Key**. Backend services like Express verify tokens using Google's **Public Keys (JWKS)** — meaning our Node.js backend **can prove authenticity without ever holding the signing secret**.

#### How RS256 Works Internally
1. **Token Structure:** A Firebase ID Token is three Base64URL-encoded segments separated by dots:
   `Header.Payload.Signature`
   - **Header:** `{"alg": "RS256", "kid": "<google_key_id>", "typ": "JWT"}`
   - **Payload:** Contains `iss` (issuer URL), `aud` (project ID `alumniconnect-55eb6`), `sub`/`uid`, `email`, `iat` (issued-at), and `exp` (1-hour expiration).
2. **Signing (Google Auth Server):** Computes `H = SHA-256(Header + "." + Payload)` and encrypts the digest using its **2048-bit RSA Private Key** ($S = H^d \bmod n$).
3. **Verification (`backend/src/middlewares/auth.js` line 31):**
   - Extracts `<token>` from `Authorization: Bearer <token>`.
   - Fetches and caches Google's public X.509 certificates matching the token's `kid` header.
   - Decrypts the signature with Google's **RSA Public Key** ($H' = S^e \bmod n$) and verifies $H' \equiv \text{SHA-256}(\text{Header} \cdot \text{Payload})$ while asserting `exp > now`, `aud === projectId`, and `iss` matches Google's Secure Token Service.
   - Any 1-bit tamper in `uid` or `email` fails signature verification immediately.

---

### 2.3 Network Transport Security: TLS 1.3, ECDHE, AES-GCM & ChaCha20-Poly1305
*Protects browser-to-Firebase (`firestore.googleapis.com`, `identitytoolkit.googleapis.com`) traffic and production HTTPS endpoints.*

#### Why TLS 1.3 & Why ECDHE Matters
- **Perfect Forward Secrecy (PFS):** Using **ECDHE (Elliptic Curve Diffie-Hellman Ephemeral)**, every session generates fresh ephemeral elliptic-curve keypairs (e.g., `X25519` or `P-256`). Even if a server's long-term identity private key were leaked years later, recorded traffic cannot be decrypted retrospectively.
- **1-RTT Handshake:** TLS 1.3 reduces handshake latency compared to TLS 1.2 and removes legacy broken algorithms (RC4, 3DES, SHA-1, static RSA key transport).
- **AEAD Symmetric Ciphers (`AES-128/256-GCM` & `ChaCha20-Poly1305`):** Authenticated Encryption with Associated Data encrypts packets *and* generates an authentication tag simultaneously, protecting against both eavesdropping and bit-flipping/tampering in flight.

---

### 2.4 Data-at-Rest Encryption: FIPS 140-2 AES-256
*Protects persistent Cloud Firestore documents and Cloud Storage objects on Google Cloud infrastructure.*

#### Why AES-256
- **AES (Advanced Encryption Standard)** with a **256-bit key** operates over **14 transformation rounds** (`SubBytes`, `ShiftRows`, `MixColumns`, `AddRoundKey`), providing $2^{256}$ brute-force complexity — considered practically unbreakable against classical hardware attacks.
- Google Cloud automatically wraps Data Encryption Keys (DEKs) with Key Encryption Keys (KEKs) inside **FIPS 140-2 validated** key management infrastructure before writing Firestore blocks (`users`, `donations`, `chats`, `otps`) to physical storage media.

---

### 2.5 Authenticated Email Channel: STARTTLS over SMTP
*Used by Nodemailer in [`backend/src/routes/auth.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/routes/auth.js) and [`backend/src/routes/admin.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/routes/admin.js).*

- Configures `nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })`.
- Authenticates with a **16-character Google App Password** (requiring 2-Step Verification on the sender Google account) instead of the primary account password.
- Upgrades the SMTP TCP connection cleanly to **TLS (STARTTLS / SMTPS)** so 6-digit OTPs and verification approval emails are encrypted in transit between the Express backend and Google's mail servers.

---

## 3. Backend Gateway Security Controls

### 3.1 HTTP Security Headers via Helmet (`helmet` v8.0.0)
Mounted globally in [`backend/src/server.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/server.js) (`app.use(helmet())`):

| Header Set by Helmet | Security Purpose | Attack Neutralized |
|:---|:---|:---|
| Removes `X-Powered-By` | Hides `Express` runtime fingerprint | Automated framework-specific exploit recon |
| `X-Content-Type-Options: nosniff` | Forces browsers to obey declared `Content-Type` | MIME-type confusion / script execution from text uploads |
| `X-Frame-Options: SAMEORIGIN` / CSP `frame-ancestors` | Prevents external origins from embedding responses in `<iframe>` | Clickjacking attacks |
| `Strict-Transport-Security` | Forces HTTPS connections over cached duration | SSL-stripping MITM downgrade attacks |
| `Cross-Origin-Opener-Policy` / `Origin-Agent-Cluster` | Isolates browsing context processes | Spectre-style cross-origin side-channel leaks |

---

### 3.2 Strict Dynamic CORS Origin Whitelist
Configured in [`backend/src/server.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/server.js) (lines 13–40):

- **What Changed:** Eliminated unsafe wildcard `origin: '*'` and replaced it with a dynamic origin validator against `allowedOrigins`:
  - `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:3000`, `http://localhost:5000`
  - `process.env.CLIENT_URL` (configurable production custom domain)
  - `https://alumniconnexie.web.app`, `https://alumni-management-system-xie.firebaseapp.com`
  - `https://alumniconnect-55eb6.web.app`, `https://alumniconnect-55eb6.firebaseapp.com`
- **How It Works:** When `NODE_ENV === 'production'`, any browser request carrying an unlisted `Origin` header triggers an explicit error: `CORS policy violation: Access denied for origin ${origin}`. Permitted methods are restricted to `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS` with `credentials: true` and allowed headers `Content-Type`, `Authorization`.
- **Important Nuance:** When `process.env.NODE_ENV !== 'production'` (local development) or `!origin` (server-to-server/CLI `curl`/Postman calls), requests pass so local testing is unblocked.

---

### 3.3 Multi-Tier Rate Limiting (`express-rate-limit` v8.7.5)
Defined in [`backend/src/middlewares/rateLimiter.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/middlewares/rateLimiter.js):

#### How the Algorithm Works
`express-rate-limit` maintains an in-memory **fixed-window counter table** keyed by client IP address (`req.ip`). On each request:
1. If the IP has no active entry or its `15 * 60 * 1000 ms` (15-minute) window expired, a new counter starts at `1`.
2. Otherwise, the counter increments atomically and standard RFC draft `RateLimit-*` response headers (`standardHeaders: true`, `legacyHeaders: false`) report remaining quota.
3. Once `count > max`, the middleware short-circuits before reaching route handlers and returns **HTTP `429 Too Many Requests`** with a structured JSON error.

| Limiter Name | Mount Point | Window | Max Requests / IP | Security Rationale |
|:---|:---|:---:|:---:|:---|
| **`generalLimiter`** | `/api/*` (`server.js`) | 15 min | **100** | Prevents API scraping, resource exhaustion, and basic volumetric floods |
| **`otpSendLimiter`** | `POST /api/auth/send-otp` | 15 min | **5** | Stops email-bombing harassment and protects Gmail SMTP daily sending quotas |
| **`otpVerifyLimiter`** | `POST /api/auth/verify-otp` | 15 min | **10** | Blocks automated brute-force guessing across the $10^6$ 6-digit OTP keyspace |

---

### 3.4 Bearer Token & Admin Privilege Verification (`requireAuth`, `requireAdmin`)
Implemented in [`backend/src/middlewares/auth.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/middlewares/auth.js):

- **`requireAuth`:** Expects `Authorization: Bearer <token>`, extracts the JWT, calls `await auth.verifyIdToken(token)` using Firebase Admin SDK, and attaches `req.user = decodedToken`.
- **`requireAdmin`:** Runs `requireAuth`, then reads `db.collection('users').doc(req.user.uid).get()` from Cloud Firestore to verify `userData.role === 'admin'` (returning HTTP `403 Forbidden` if non-admin in production).
- **Development Bypass Audit Note:** Lines 10–13, 37–41, 57–60, 70, 79, and 89–90 in `backend/src/middlewares/auth.js` contain explicit development fallback branches when `process.env.NODE_ENV !== 'production'` or Firebase Admin is uninitialized (assigning `req.user = { uid: 'dev-admin', role: 'admin' }`). **Production deployments MUST set `NODE_ENV=production` and configure `serviceAccountKey.json` so strict `401`/`403` enforcement activates.**

---

## 4. Authentication, OTP & Brute-Force Lockout Engineering

### 4.1 Persistent OTP Verification Pipeline & Anti-Brute-Force Lock
Implemented in [`backend/src/routes/auth.js`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/backend/src/routes/auth.js) and [`firestore.rules`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/firestore.rules):

```mermaid
flowchart TD
    Req["POST /api/auth/send-otp"] --> Rate{"otpSendLimiter<br>(<= 5 / 15 min)"}
    Rate -->|"Exceeded"| R429["HTTP 429 TooManyOtpRequests"]
    Rate -->|"Allowed"| Gen["Generate 6-Digit Code + 10m TTL"]
    Gen --> Save["Dual Write: Firestore /otps/{email} + RAM Map"]
    Save --> Mail["Nodemailer Gmail SMTP Dispatch"]

    Verify["POST /api/auth/verify-otp"] --> VRate{"otpVerifyLimiter<br>(<= 10 / 15 min)"}
    VRate -->|"Allowed"| Lookup["Read /otps/{email} (or RAM fallback)"]
    Lookup --> Exp{"Date.now() > expiresAt?"}
    Exp -->|"Yes"| DelExp["Delete OTP & Return HTTP 400 Expired"]
    Exp -->|"No"| Att{"attempts >= 5?"}
    Att -->|"Yes"| KillOTP["Invalidate & Delete OTP (HTTP 429)"]
    Att -->|"No"| Match{"OTP Matches?"}
    Match -->|"No"| Inc["Increment attempts counter in DB + RAM"]
    Match -->|"Yes"| DelWin["Delete OTP Doc (Anti-Replay) -> 200 OK"]
```

- **Why Persistent Dual-Tier Storage Matters:** Earlier RAM-only Maps erased active OTPs if the server restarted. Persisting OTPs in Firestore `otps/{email}` preserves state across restarts, while keeping `memoryOtpStore` ensures resilience if Admin SDK is offline locally.
- **Database Confidentiality:** `firestore.rules` lines 18–20 enforce `match /otps/{otpId} { allow read, write: if false; }`. Clients can **never** query Firestore to read their own or someone else's OTP directly; only Firebase Admin SDK bypasses rules server-side.
- **5-Attempt OTP Invalidation & Anti-Replay:** After 5 incorrect guesses, the OTP document is deleted (`HTTP 429`), forcing a fresh code request. Even on valid verification, `deleteOtp()` immediately destroys the record so the same code can never be replayed.
- *(Audit Note: `auth.js` line 109 currently computes the 6-digit PIN with `Math.floor(100000 + Math.random() * 900000)`. Upgrading to Node's CSPRNG `crypto.randomInt(100000, 1000000)` is recommended for cryptographic unpredictability.)*

---

### 4.2 DigiLocker-Style 30-Minute Login Lockout Policy
Implemented in [`frontend/src/pages/RoleLogin.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/pages/RoleLogin.jsx):

- **Thresholds (`lines 10–12`):** `MAX_LOGIN_ATTEMPTS = 5`, `LOCKOUT_MINUTES = 30`, `LOCKOUT_DURATION_MS = 1,800,000 ms`.
- **Per-Email State Keys:** Normalized email keys (`alumni_conn_lockout_${email}` and `alumni_conn_attempts_${email}`) persist timestamps in `localStorage`.
- **Dual Trigger Mechanism:**
  1. Tracks `auth/wrong-password`, `auth/invalid-credential`, and `auth/user-not-found` failures locally; on the **5th failure**, sets a 30-minute lockout timestamp.
  2. Also intercepts Firebase Identity's server-side `auth/too-many-requests` error to immediately engage the 30-minute lockout UI.
- **UI Enforcement & Live Countdown (`lines 104–134`, `317–350`):**
  - Displays a prominent red alert banner with a live `MM:SS` countdown updating every `1000 ms`.
  - Disables login inputs and submission buttons during the suspension window; state survives page refreshes.
  - **Limitation / Scope Note:** Client `localStorage` enforcement protects standard UI users and persists across reloads on that browser, while **Firebase Authentication's server-side IP/account throttling (`auth/too-many-requests`)** provides the actual backend enforcement against automated API/cURL attacks or users clearing browser storage.

---

### 4.3 Out-of-Band Password Reset (`oobCode`) & Credential Re-Authentication
Implemented in [`RoleLogin.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/pages/RoleLogin.jsx) and [`InstitutionalSettings.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/components/settings/InstitutionalSettings.jsx):

1. **Forgot Password Recovery Bridge (`RoleLogin.jsx` lines 245–273):**
   - Calls Firebase's `sendPasswordResetEmail(auth, email)`.
   - Google Identity generates a high-entropy, single-use **Out-of-Band Action Code (`oobCode`)** valid for **1 hour**, delivers the reset link to the user's inbox, hashes the newly chosen password with **Modified Scrypt**, and revokes old refresh tokens.
   - Clearing the local lockout upon email-verified recovery lets legitimate users regain access safely without waiting 30 minutes.
2. **In-App Authenticated Password Change (`InstitutionalSettings.jsx` lines 195–231):**
   - Requires the user to enter `currentPassword`, constructs `EmailAuthProvider.credential(user.email, currentPassword)`, calls `await reauthenticateWithCredential(user, credential)`, and only then executes `await updatePassword(user, newPassword)`.
   - Prevents session-hijack password takeover if a student leaves an unlocked laptop unattended, and safely handles `auth/requires-recent-login`.

---

## 5. Database & Frontend Authorization (RBAC)

### 5.1 Cloud Firestore Security Rules (`firestore.rules`) Matrix

Helper functions in [`firestore.rules`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/firestore.rules):
- `getUserRole()`: Reads `get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role`.
- `isAdmin()`: True if `request.auth != null` AND either `request.auth.token.email` matches designated admin emails (`alumniconnect28@gmail.com`, `202404055.yashashreebss@student.xavier.ac.in`) OR `getUserRole() == 'admin'`.

| Collection Path | `read` Rule | `create` Rule | `update` / `delete` Rule |
|:---|:---|:---|:---|
| `/otps/{otpId}` | **`false` (Denied)** | **`false` (Denied)** | **`false` (Denied)** |
| `/users/{userId}` | `request.auth != null` | `auth.uid == userId` | Update: `auth.uid == userId \|\| isAdmin()`<br>Delete: `isAdmin()` |
| `/events/{eventId}` | `request.auth != null` | `auth != null && getUserRole() != 'student'` | `getUserRole() != 'student' && resource.data.authorId == auth.uid` |
| `/events/{id}/attendees/{attId}` | `request.auth != null` | `request.auth != null` | `request.auth != null` |
| `/announcements/{id}` | **`true` (Public Ticker)** | `auth != null && getUserRole() != 'student'` | `getUserRole() != 'student' && resource.data.authorId == auth.uid` |
| `/jobs/{jobId}` | `request.auth != null` | `auth != null && getUserRole() != 'student'` | `auth != null && getUserRole() != 'student'` |
| `/connections/{id}` | `request.auth != null` | `request.auth != null` | Update: `request.auth != null`<br>Delete: `isAdmin()` |
| `/admin_messages/{id}` | `isAdmin()` | `isAdmin()` | `isAdmin()` |
| `/success_stories/{id}` | `request.auth != null` | `request.auth != null` | `resource.data.userId == request.auth.uid` |
| `/chats`, `/donations`, `/event_rsvps`, `/job_applications`, `/feedbacks`, `/bug_reports`, `/success_feed` | `request.auth != null` | `request.auth != null` | `request.auth != null` (Note: Recommended for tighter owner-scoping in Section 8) |

### 5.2 Frontend Route & Verification Waiting-Room Isolation
- Enforced by [`ProtectedRoute.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/components/ProtectedRoute.jsx) wrapping every non-public route in `App.jsx`:
  - Unauthenticated users ➔ redirected to `/login`.
  - Cross-role access attempt ➔ redirected to the user's true role dashboard.
  - Unapproved (`pending` / `pending_admin_approval`) users ➔ locked inside `/alumni/verification`, `/student/waiting-room`, or `/faculty/verification` until admin approval propagates via Firestore.

---

## 6. User Privacy Controls & Data Portability

Implemented in [`InstitutionalSettings.jsx`](file:///c:/Users/Nidhi%20Vekhande/OneDrive/Desktop/Home_panal/frontend/src/components/settings/InstitutionalSettings.jsx):
- **Granular Privacy Toggles (`privacySettings` map in `users/{uid}`):**
  - `showInDirectory`: Opt in or out of peer directory discoverability.
  - `hidePhoneNumber`: Masks personal mobile/WhatsApp contact numbers from peers.
  - `showAcademicRecords` & `showResearchPublicly`: Controls peer visibility of academic PRN/batch/research details.
- **GDPR-Aligned Data Export (`handleExportData`):** Generates a complete structured JSON archive of the authenticated user's Firebase metadata (`uid`, `email`, `creationTime`, `lastSignInTime`), Firestore profile, privacy flags, and notification settings directly in the browser without exposing data to external third-party exporters.

---

## 7. Threat Modeling & Attack Mitigation Matrix

| Threat / Vulnerability | Attack Vector | Implemented Countermeasure | Verified File Reference |
|:---|:---|:---|:---|
| **Credential Cracking / Database Leak** | Offline brute-force against stolen password hashes | Firebase **Modified Scrypt** (memory-hard + random per-user salt) | Firebase Auth (`AuthContext.jsx`) |
| **Brute-Force Login Guessing** | Repeated wrong passwords on login form | **5-Attempt / 30-Min DigiLocker Lockout** + Firebase `auth/too-many-requests` | `frontend/src/pages/RoleLogin.jsx` |
| **6-Digit OTP Brute-Force / Replay** | Automated guesses or reusing old OTP | `otpVerifyLimiter` (10 req/15m) + **5-attempt invalidation** + 10m TTL + deletion on verify + client Firestore block | `backend/src/routes/auth.js`, `rateLimiter.js`, `firestore.rules` |
| **Email Bombing & Quota Exhaustion** | Flooding `/api/auth/send-otp` to drain Gmail quota | `otpSendLimiter` (5 req/15m per IP) + `550 5.4.5` quota error handler | `rateLimiter.js`, `auth.js` |
| **CSRF / Unauthorized Cross-Origin API Calls** | Malicious external domain calling backend API | Dynamic **CORS Origin Whitelist** (`allowedOrigins`) rejecting unknown origins in production | `backend/src/server.js` |
| **Token Forgery / Privilege Escalation** | Tampered JWT claiming `admin` UID or role | Server-side **RS256** verification (`verifyIdToken`) + Firestore `/users/{uid}` role lookup + `isAdmin()` rules | `backend/src/middlewares/auth.js`, `firestore.rules` |
| **Clickjacking & MIME Sniffing** | Invisible iframe overlay or disguised uploads | **Helmet** (`X-Frame-Options`, `nosniff`, HSTS, removes `X-Powered-By`) | `backend/src/server.js` |
| **Unattended Session Password Takeover** | Changing password without knowing old password | Mandatory `EmailAuthProvider.credential` + `reauthenticateWithCredential` before `updatePassword` | `InstitutionalSettings.jsx` |

---

## 8. Transparent Security Audit & Production Hardening Checklist

An honest security specification identifies not only existing controls, but also exact gaps between **local development** and **strict production hardening**:

1. **Enforce `NODE_ENV=production` & Service Account Key:**
   - Currently, `backend/src/middlewares/auth.js` falls back to `{ uid: 'dev-admin', role: 'admin' }` and `backend/src/server.js` allows any CORS origin when `NODE_ENV !== 'production'`. Deployments must set `NODE_ENV=production` and mount `FIREBASE_SERVICE_ACCOUNT_PATH` cleanly.
2. **Tighten Owner-Scoped Firestore Rules on Broad Collections:**
   - In `firestore.rules`:
     - `users/{userId}` currently allows self-updates (`request.auth.uid == userId`) without preventing a user from modifying their own `role` or `status` field directly via browser DevTools! Hardening should disallow self-modification of `role` and `status` (`!request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'status'])`) unless `isAdmin()` is true.
     - `chats`, `donations`, `success_feed`, `event_rsvps`, `job_applications`, `feedbacks`, `bug_reports`, and `jobs` (update/delete) currently allow any `request.auth != null` user (or any non-student for jobs) to read/write. These should be scoped strictly to participants (`senderId`/`participantIds`), `donorId`, document owners (`authorId`/`userId`), or `isAdmin()`.
     - Note that `/users/{userId}` has `allow read: if request.auth != null`, which means privacy flags like `hidePhoneNumber` are enforced at the UI level today rather than split into a restricted private subcollection (`users/{uid}/private/contact`).
3. **Upgrade OTP PRNG to `crypto.randomInt`:**
   - Replace `Math.floor(100000 + Math.random() * 900000)` in `backend/src/routes/auth.js` with Node's built-in CSPRNG `import { randomInt } from 'node:crypto'` (`randomInt(100000, 1000000).toString()`).
4. **Move Hardcoded Fallback Strings Out of Source Code:**
   - Ensure hardcoded localhost links (`http://localhost:5173/login`) inside Nodemailer approval templates (`backend/src/routes/admin.js`) read from `process.env.CLIENT_URL` in production, and require `ADMIN_EMAIL` / `ADMIN_EMAIL_PASS` strictly via `.env` (already excluded via `.gitignore`).
5. **Firebase App Check & Transactional Mail Provider:**
   - Enable **Firebase App Check** (reCAPTCHA v3) to bind Firestore SDK traffic exclusively to legitimate web builds, and migrate from Gmail SMTP (500–2,000 emails/day cap) to **Resend** or **SendGrid** for large alumni cohorts.
