# Security Specification & Hardened Rules Audit

## 1. Data Invariants
1. **Unauthenticated Order Creation Without PII Leakage**: Guests can submit orders/inquiries without logging in, but `orders/{orderId}` can never be read, listed, updated, or deleted by non-admins. Every guest `orders` write must start in status `'جدید'`, have empty `internalNotes`, match `request.time` timestamps, and atomically create a matching non-PII `order_tracking/{trackingCode}` document (`existsAfter`).
2. **Public Status Lookup Isolation**: `order_tracking/{trackingCode}` contains zero PII (only `trackingCode`, `phoneHash`, `packageType`, `quantity`, `neededDate`, `status`, timestamps). `allow list` is restricted to `isAdmin()`; public `get` is permitted only by exact `trackingCode`.
3. **Catalog Visibility**: Visitors can read only published products (`isPublished == true`), active categories, and published gallery/testimonials. Drafts and unpublished records remain visible exclusively to verified admins.
4. **Admin RBAC & Email Verification**: Admin access is strictly gated on `request.auth != null && request.auth.token.email_verified == true` paired with either the bootstrapped owner email or a verified document in `/admins/{request.auth.uid}`.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Ghost Field on Order Create**: `{ ..., "isPaid": true }` -> Blocked by `keys().hasOnly(...)`.
2. **Status Shortcutting on Order Create**: `{ ..., "status": "تأیید سفارش" }` -> Blocked by `status == 'جدید'`.
3. **Non-Empty Internal Notes on Guest Create**: `{ ..., "internalNotes": "Approved by CEO" }` -> Blocked by `internalNotes == ''`.
4. **Forged Client Timestamp on Order Create**: `{ ..., "createdAt": "2020-01-01T00:00:00Z" }` -> Blocked by `createdAt == request.time`.
5. **Orphan Order Without Tracking Record**: Creating `orders/{id}` without creating `order_tracking/{trackingCode}` in the same batch -> Blocked by `existsAfter(...)`.
6. **Public Order List Scrape**: `getDocs(collection(db, 'orders'))` as guest or non-admin -> Blocked by `allow read: if isAdmin()`.
7. **Public Order Tracking Enumeration**: `getDocs(collection(db, 'order_tracking'))` as guest -> Blocked by `allow list: if isAdmin()`.
8. **1MB ID Poisoning**: Creating `/orders/<1500-char-id>` -> Blocked by `isValidId(orderId)` (`<= 128`, regex `^[a-zA-Z0-9_-]+$`).
9. **Self-Assigned Admin Escalation**: Writing `/admins/{myUid}` as signed-in non-admin -> Blocked by `isBootstrappedAdmin()`.
10. **Unverified Email Admin Spoof**: Token with `email: 'engsaeedsajjadi@gmail.com'` and `email_verified: false` -> Blocked by `email_verified == true`.
11. **Non-Admin Product Publish/Price Tampering**: Updating `/products/{id}` `priceToman` as guest/regular user -> Blocked by `isAdmin()`.
12. **Draft Product Query Leak**: Querying `products` without `where('isPublished', '==', true)` -> Blocked by `allow list: if resource.data.isPublished == true || isAdmin()`.
