# Contributing to AlumniConneXIE

Thank you for your interest in contributing to **AlumniConneXIE: Centralized Alumni Management System** for Xavier Institute of Engineering (XIE)!

---

## 📋 Before You Start

Please review our core project references before opening a pull request:
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — Community behavior standards
- [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) — Architecture, routes, Firestore schema, and data-fetching design
- [SECURITY.md](SECURITY.md) & [SECURITY_ARCHITECTURE.md](SECURITY_ARCHITECTURE.md) — Security guidelines and cryptographic rules

---

## 🚀 Setting Up Locally

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/nidhi808/Centralized-Alumni-Management-System.git
   cd Centralized-Alumni-Management-System
   ```

2. **Install Dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Configure Environment Variables:**
   - Create `backend/.env` and `frontend/.env` using the templates in [`PROJECT_DOCUMENTATION.md`](PROJECT_DOCUMENTATION.md#121-environment-variables-template-do-not-commit-real-secrets).
   - **Never commit `.env`, `serviceAccountKey.json`, or API secrets.**

4. **Run Development Servers:**
   ```bash
   # Terminal 1 (Express Backend — Port 5000)
   cd backend && npm run dev

   # Terminal 2 (Vite React App — Port 5173)
   cd frontend && npm run dev
   ```

---

## 🛠️ Contribution Guidelines

### Branch & Commit Naming
Use descriptive branch names and [Conventional Commits](https://www.conventionalcommits.org/):
- `feat(portal): ...` for new features
- `fix(security): ...` for bug or vulnerability fixes
- `docs: ...` for README and technical documentation updates
- `refactor: ...` for non-behavioral improvements

### Quality & Security Requirements
- **Zero Mock Data in Production Paths:** New dashboards, charts, and directories must query real Cloud Firestore collections cleanly without hardcoded sample names or counts.
- **Respect Firestore RBAC:** Any new Firestore collection or query must align with strict owner/participant rules in [`firestore.rules`](firestore.rules).
- **Safe URL & HTML Handling:** Always wrap user-supplied URLs with `safeExternalUrl()` (`frontend/src/config/api.js`), avoid `dangerouslySetInnerHTML`, and escape dynamic strings interpolated into Nodemailer HTML emails with `escapeHtml()`.
- **Fail-Closed Backend Endpoints:** Never leave unauthenticated admin endpoints or silent auth fallbacks on error paths.

---

## ✅ Pull Request Checklist

Before submitting your Pull Request:
1. Run ESLint and verify zero production build errors:
   ```bash
   npm --prefix frontend run lint
   npm --prefix frontend run build
   ```
2. Check modified backend modules for syntax errors:
   ```bash
   node --check backend/src/server.js
   ```
3. Verify `firestore.rules` syntax if modified (`firebase deploy --only firestore:rules` or Firebase Rules validator).
4. Fill out every section of the [Pull Request Template](.github/pull_request_template.md).
