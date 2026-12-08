# Security Policy

## Supported Versions

Security fixes and hardened Firestore rules are actively maintained on the `main` branch of **AlumniConneXIE**:

| Version / Branch | Supported | Notes |
|:---|:---:|:---|
| `main` (Latest) | ✅ Supported | Includes Sprint 14 fail-closed auth, strict CORS, CSPRNG OTPs, server lockouts, and participant-scoped Firestore rules |
| Older commits (`< e95bc42`) | ❌ Unsupported | Upgrade to latest `main` before public deployment |

---

## Reporting a Vulnerability

The AlumniConneXIE maintainers take security seriously. If you discover a security vulnerability in this repository or an authorized deployment:

1. **Do NOT open a public GitHub issue** with exploit details or reproduction scripts.
2. Send a confidential report via email to **alumniconnect28@gmail.com** with the subject line:
   `[SECURITY] AlumniConneXIE Vulnerability Report`
3. Include in your report:
   - Affected component, file path, or API endpoint
   - Summary of the potential security impact
   - Non-destructive proof or reproduction steps
   - Suggested remediation (if known)

### Response Commitment
- **Initial Acknowledgment:** Within **48 hours** of receipt.
- **Triage & Assessment:** Within **5 business days**, we will verify reproducibility and assign severity.
- **Remediation & Disclosure:** Confirmed issues are patched on `main`, Firestore security rules are updated where needed, and coordinated disclosure credit is provided upon request.

---

## Security Architecture Reference

For complete documentation on cryptographic primitives (Modified Scrypt, RS256 JWTs, TLS 1.3, AES-256, HMAC-SHA256), Express gateway defenses, and Firestore RBAC controls, see:
- [`SECURITY_ARCHITECTURE.md`](SECURITY_ARCHITECTURE.md)
- [`VULNERABILITY_ASSESSMENT.md`](VULNERABILITY_ASSESSMENT.md)
