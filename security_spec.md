# Security Specification: SmartStudy Firebase Integration

## 1. Data Invariants
- Each user profile at `/users/{userId}` belongs exclusively to the user with `request.auth.uid == userId`.
- User data documents cannot be read, updated, or deleted by any other user.
- Unauthenticated access to user data documents is strictly forbidden.
- The `uid` field is immutable and cannot be tampered with.
- Each telemetry summary at `/usageStats/{visitorId}` uses either a high-entropy `guest_*` ID (with `uid == ""`) or `google_{request.auth.uid}` (requiring signed-in auth matching `uid`).
- Listing `/users` or `/usageStats` is strictly restricted to the verified admin email (`email_verified == true && email == 'pn9055162@gmail.com'`).
- Shadow fields and oversized payloads on `/usageStats` are rejected via `hasAll`, `hasOnly`, bounded integers, and bounded string/list sizes.
- The test document `/test/connection` can be read to verify server connectivity on application boot.
- All IDs must be valid alphanumeric strings (`^[a-zA-Z0-9_\\-]+$`).

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated Read**: Attempting to read `/users/user123` without auth token -> PERMISSION_DENIED.
2. **Unauthenticated Write**: Attempting to create or update `/users/user123` without auth token -> PERMISSION_DENIED.
3. **Cross-User Snooping**: Authenticated User A attempting to read `/users/userB` or `/usageStats/guest_xxx` -> PERMISSION_DENIED.
4. **Cross-User Impersonation Write**: Authenticated User A attempting to create `/users/userB` or `/usageStats/google_userB` -> PERMISSION_DENIED.
5. **Cross-User Modification**: Authenticated User A attempting to update `/users/userB` -> PERMISSION_DENIED.
6. **Cross-User Deletion**: Authenticated User A attempting to delete `/users/userB` or `/usageStats/*` -> PERMISSION_DENIED.
7. **UID Spoofing**: User A creating `/users/userA` with `{ uid: "userB" }` or guest creating `/usageStats/guest_xxx` with `accountType: "google"` -> PERMISSION_DENIED.
8. **Shadow / Ghost Field Injection**: Writing `/usageStats/guest_xxx` with an extra field `{ isAdmin: true }` -> PERMISSION_DENIED via `hasOnly`.
9. **Immutable Field Tampering**: Updating `/usageStats/guest_xxx` to modify `firstSeenAt`, `accountType`, or `uid` -> PERMISSION_DENIED.
10. **Malicious Document ID Injection**: Document ID containing traversal or invalid chars -> PERMISSION_DENIED.
11. **Excessive String / Array Length (Denial of Wallet)**: Writing >100 char `displayName` or >25 `tabsVisited` -> PERMISSION_DENIED.
12. **Blanket Collection Listing / Email Spoofing**: Non-admin or unverified email attempting `list` on `/users` or `/usageStats` -> PERMISSION_DENIED.

## 3. Security Implementation Plan
- `rules_version = '2';`
- Default deny catch-all `match /{document=**} { allow read, write: if false; }`
- Verified admin gate: `isAdmin()` checks `isSignedIn() && request.auth.token.email_verified == true && request.auth.token.email.lower() == 'pn9055162@gmail.com'`.
- Helpers `isValidUser(incoming())` and `isValidUsageStat(incoming())` enforcing strict schema, bounds, and immutability.
