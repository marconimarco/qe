# Security Specification & Threat Model (`security_spec.md`)

## 1. Data Invariants & Master Source of Truth
1. **Tiered Identity Gate**:
   - All identity, RBAC, and audit collections (`/admins`, `/app_users`, `/access_logs`) strictly require `request.auth != null && request.auth.token.email_verified == true` (so anonymous sessions are denied all access to user/admin/audit records).
   - Post-Quantum E2EE chat relay collections (`/pqc_invites`, `/pqc_rooms`, `/peers`, `/messages`) hold zero plaintext and zero PII, and accept any signed-in Firebase session (`request.auth != null`), enabling seamless background Firebase Anonymous Auth when users log in via application username/password on static hosts.
2. **RBAC Authority**: Privileged mutations on `/app_users/{userId}` (including `appLicenseDays`, `appLicenseExpiresAt`, `appLicenseSecret`, `appLockScope`, and `appUnlockCounter`) and `/access_logs/{logId}` are gated by `isAdmin()`, backed by `/admins/{uid}` and the bootstrapped admin email `mrcmrcn@gmail.com` (never client claims).
3. **Zero Plaintext Credentials in Firestore**: `/app_users/{userId}` stores only salted PBKDF2-HMAC-SHA512 (`600,000` iterations) `passwordHash` and `passwordSalt`; plaintext passwords are never persisted in Firestore.
4. **PII Isolation**: `/app_users/{userId}` documents contain user email addresses and license secrets and therefore strictly forbid unauthenticated, anonymous, or cross-user reads (`resource.data.email == request.auth.token.email`, `resource.data.uid == request.auth.uid`, or admin access).
5. **Append-Only Audit Logs**: `/access_logs/{logId}` entries require `uid == request.auth.uid` and `createdAt == request.time` on creation, and forbid updates.
6. **Zero-PII Static-Host Credential Lookup (`/auth_directory/{lookupHash}`)**:
   - Stores only a SHA-256 keyed `lookupHash`, salted PBKDF2-HMAC-SHA512 `passwordHash`/`passwordSalt`, RBAC `role`/`status`, and icon/category/license entitlements—zero emails, names, usernames, or plaintext secrets.
   - Strictly forbids `list` queries (`allow list: if false`) so usernames cannot be enumerated or scraped.
   - All creates, updates, and deletes require `isAdmin()`, while single-document `get` requires a signed-in Firebase session (`request.auth != null`).
7. **Post-Quantum E2EE Relay Integrity**:
   - Unauthenticated requests (`request.auth == null`) are strictly rejected on all PQC collections.
   - `/pqc_invites/{inviteCode}` forbids `list` queries so invite codes cannot be scraped.
   - `/pqc_rooms/{roomId}` and `/pqc_invites/{inviteCode}` enforce atomic co-creation via `existsAfter()`.
   - `/pqc_rooms/{roomId}/peers/{peerId}` requires a parent active room via `get()` and enforces valid 1184-byte ML-KEM-768 hex public keys (`size() == 2368`) and optional 1952-byte ML-DSA-65 hex signing keys (`size() == 3904`).
   - `/pqc_rooms/{roomId}/messages/{messageId}` requires the sender's peer document to exist in the room with matching `uid == request.auth.uid`, allows optional ML-DSA-65 signatures, and strictly rejects plaintext fields.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Spoofing**: Request claiming `email: 'mrcmrcn@gmail.com'` with `email_verified: false`. -> **DENY**
2. **Shadow Field Injection on `app_users`**: Valid admin create payload with extra ghost field `isSuperAdmin: true`. -> **DENY** (`hasOnly` rejects).
3. **Self-Role & License Escalation**: Non-admin user updating own `/app_users/{userId}` to change `role: 'admin'`, `allowedIcons`, or `appLicenseExpiresAt`. -> **DENY** (`affectedKeys().hasOnly(...)` restricts non-admin updates).
4. **Cross-User PII Read / Scrape**: Standard user listing `/app_users` without matching `email` or `uid`, or listing `/auth_directory`. -> **DENY** (`allow list` rejects).
5. **1MB Poisoned Document ID**: Creating `/app_users/<2000-char-id>` or invalid chars (`../admin`). -> **DENY** (`isValidId()` regex + length guard).
6. **Spoofed Audit Log Author**: Authenticated user creating `/access_logs/{id}` with `uid: 'victim-uid'`. -> **DENY** (`incoming().uid == request.auth.uid`).
7. **Client Timestamp Forgery**: Creating `app_users`, `auth_directory`, `access_logs`, or `pqc_rooms` with backdated `createdAt`/`updatedAt`. -> **DENY** (`request.time` enforced).
8. **Immutable Field Mutation**: Updating `createdAt` or `createdByUid` on `/app_users/{userId}` or `userId` on `/auth_directory/{lookupHash}`. -> **DENY**.
9. **Unbounded Array Exhaustion**: Creating `/app_users/{id}` with 25 items in `allowedIcons` or non-string element `[123]`. -> **DENY** (`size() <= 20` and `[0] is string`).
10. **Invite & Credential Directory Scraping**: Attempting `list` query on `/pqc_invites` or `/auth_directory`. -> **DENY** (`allow list: if false`).
11. **Orphaned Message Injection**: Posting `/pqc_rooms/{roomId}/messages/{msgId}` using a `senderPeerId` not belonging to `request.auth.uid` in that room. -> **DENY** (`get()` verifies peer ownership).
12. **Terminal Room Write**: Adding peer or message to a `/pqc_rooms/{roomId}` whose `status == 'closed'`. -> **DENY** (`status == 'active'` gate).
