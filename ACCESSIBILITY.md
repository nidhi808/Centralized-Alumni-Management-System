# Accessibility Statement

Xavier Institute of Engineering (XIE) and the **AlumniConneXIE** maintainers are committed to making this platform accessible to all Students, Alumni, Faculty, and Administrators, regardless of ability or assistive technology.

---

## Standards & Design Commitments

AlumniConneXIE aims to align with **WCAG 2.1 Level AA** best practices across its four portals:

- **High-Contrast Light & Dark Themes:** Full theme switching via `ThemeToggle` across every public and authenticated route, maintaining readable text-to-background contrast.
- **Responsive Across Viewports:** Mobile, tablet, and desktop layouts built with Tailwind CSS utilities, collapsible sidebars, and touch-friendly controls.
- **Semantic Structure & Keyboard Navigation:** Standard HTML form controls, labeled inputs, descriptive `<button>` elements, and logical focus order across registration, login, settings, and donation flows.
- **Non-Text Alternatives:** Informative `alt` attributes on campus assets, user avatars, and verification badges, plus clear status labels alongside color indicators (e.g., Pending / Approved badges and countdown timers).

---

## Supported Environments

AlumniConneXIE is tested and supported on modern evergreen browsers:
- Google Chrome / Microsoft Edge (latest)
- Mozilla Firefox (latest)
- Apple Safari on desktop and iOS (latest)

---

## Known Limitations

While core forms and dashboards are designed for accessibility, we continue to audit and improve:
- Interactive data visualizations rendered via Recharts SVG charts (adding clearer tabular summaries and screen-reader captions).
- Interactive geospatial marker popups within the Leaflet Global Alumni Map (`AlumniMap.jsx`).
- Client-generated A4 PDF receipts (`jsPDF` in `AlumniDonation.jsx` and `FacultyDonation.jsx`) for tagged PDF reading order.

---

## Reporting Accessibility Barriers

If you encounter an accessibility barrier or need assistance navigating any portal feature, please contact us:
- **Email:** **alumniconnect28@gmail.com**
- **GitHub Issues:** Open a [Bug Report](.github/ISSUE_TEMPLATE/bug_report.md) describing the page URL, assistive technology/browser used, and barrier observed.
