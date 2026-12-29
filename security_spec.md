# Security Specification — Dynamite Carpentry PTY Ltd

## 1. Data Invariants
1. **Strict PII Isolation**: `quoteRequests` documents contain customer PII (`name`, `phone`, `email`, `suburb`). Only verified administrators (`isAdmin()`) may execute `get`, `list`, `update`, or `delete` on `/quoteRequests/{requestId}`. Public visitors have `create`-only access.
2. **Blueprint Conformance**: Every created and updated `QuoteRequest` document must pass `isValidQuoteRequest(incoming())`, verifying exact allowed/required keys, string min/max sizes, enum allowlists, email/phone/referenceCode regexes, and server timestamps (`request.time`).
3. **Immutable Inquiry Fields**: Once submitted, customer fields (`referenceCode`, `name`, `phone`, `email`, `suburb`, `service`, `timeframe`, `budgetRange`, `contactMethod`, `description`, `createdAt`) cannot be altered during admin updates.
4. **Initial Status & Notes Lock**: Public `create` writes must set `status == 'new'` and `adminNotes == ''`.
5. **Terminal State Lock**: Once a quote request reaches `status == 'closed'`, updates are blocked unless explicitly reopened/modified by a verified admin with proper state transition (`isAdmin()`).
6. **Privilege Escalation Prevention**: `/admins/{adminId}` is strictly read-own (`request.auth.uid == adminId`) and read-only from client SDKs (`allow list, create, update, delete: if false;`).
7. **ID Poisoning Guard**: Every single-document operation validates `isValidId(id)` (`<= 128` chars, `^[a-zA-Z0-9_-]+$`).

## 2. The "Dirty Dozen" Attack Payloads
All 12 payloads below must return `PERMISSION_DENIED`:
1. **Shadow Field Injection on Create**: Valid quote payload + extra `"isVerified": true` field.
2. **Initial Status Spoofing**: Valid quote payload with `"status": "quoted"` instead of `"new"`.
3. **Admin Notes Injection on Create**: Valid quote payload with `"adminNotes": "Approved discount"`.
4. **Client Timestamp Forgery**: Valid quote payload with client Date `"2020-01-01T00:00:00Z"` instead of `request.time`.
5. **Oversized Description Attack**: `description` length > 2000 characters.
6. **Invalid Email Format**: `email: "not-an-email"`.
7. **Invalid Phone Characters**: `phone: "<script>alert(1)</script>"`.
8. **Invalid Service Enum**: `service: "Hacking Service"`.
9. **Path ID Poisoning**: Creating `/quoteRequests/bad$$id!with spaces` or >128-char ID.
10. **Unauthenticated PII Read/List**: Anonymous or non-admin authenticated user executing `get` or `list` on `/quoteRequests`.
11. **Admin Self-Escalation**: Non-admin user writing `/admins/{uid}` with `{"role": "admin"}`.
12. **Immutable Field Tampering on Update**: Admin update attempting to modify `email` or `createdAt` or invalid type on `adminNotes`.
