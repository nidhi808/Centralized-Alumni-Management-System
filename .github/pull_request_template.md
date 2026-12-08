## Summary
<!-- Briefly describe what this Pull Request changes and why -->

## Type of Change
- [ ] Bug fix (`fix`)
- [ ] New feature (`feat`)
- [ ] Security hardening (`fix(security)`)
- [ ] Documentation update (`docs`)
- [ ] Refactor / Chore (`refactor` / `chore`)

## Related Issue(s)
Closes #

## Security & Quality Checklist
- [ ] Zero hardcoded secrets, `.env` keys, or `serviceAccountKey.json` included
- [ ] Zero mock/hardcoded placeholder data introduced in live dashboards or directories
- [ ] External links sanitized (`safeExternalUrl()`) and email HTML strings escaped (`escapeHtml()`)
- [ ] Changes align cleanly with participant/owner RBAC in `firestore.rules`

## Verification Performed
- [ ] `npm --prefix frontend run build` passes with 0 errors
- [ ] `npm --prefix frontend run lint` checked
- [ ] Backend syntax (`node --check`) / endpoint checks verified
