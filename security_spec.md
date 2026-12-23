# HUTECHPC Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Product Integrity**: Only verified admins (`nhoctuan127@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, or delete `/products/{productId}`. Products are readable publicly for catalog browsing.
2. **User PII Isolation**: `/users/{userId}` contains `email`, `phone`, and `address`. Only the authenticated owner (`request.auth.uid == userId`) or a verified admin may `get` it. Only admins may `list` `/users`. Users cannot self-assign roles (`hasOnly` blocks shadow fields like `role` or `isAdmin`).
3. **Email Verification Gate**: All writes to `/users/{userId}`, `/orders/{orderId}`, `/orders/{orderId}/items/{itemId}`, and `/products/{productId}` require `request.auth.token.email_verified == true`.
4. **Order Ownership & Atomicity**: An order cannot exist without a verified `userId == request.auth.uid`. Every order item in `/orders/{orderId}/items/{itemId}` must reference an existing product in `/products/{productId}` and match an existing/batched parent order owned by `request.auth.uid` (`getAfter`).
5. **Terminal State Locking**: Once an order reaches `DELIVERED` or `CANCELLED`, non-admin users cannot modify it. Non-admin users may only cancel their own `PENDING` order (`affectedKeys().hasOnly(['status', 'updatedAt'])`).
6. **Temporal & Immutable Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on create and update. `userId` and `orderCode` are immutable on update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on User Create**: `{ uid, displayName, email, phone, address, city, isAdmin: true, role: "admin", createdAt, updatedAt }` -> DENIED by `hasOnly`.
2. **Spoofed Admin Email (Unverified)**: Auth token `{ email: "nhoctuan127@gmail.com", email_verified: false }` creating a product -> DENIED by `email_verified == true`.
3. **Cross-User Order Read (PII Leak)**: User A calling `get` or `list` on User B's `/orders/{orderB}` -> DENIED by `resource.data.userId == request.auth.uid`.
4. **Unscoped List Query on Orders**: Signed-in non-admin querying `collection('orders')` without `where('userId', '==', uid)` -> DENIED by rule-level `resource.data.userId == request.auth.uid`.
5. **Identity Spoofing on Order Create**: User A creating `/orders/{id}` with `userId: "userB"` -> DENIED by `data.userId == request.auth.uid`.
6. **State Shortcutting on Order Create**: Customer creating an order with `status: "DELIVERED"` or `paymentStatus: "PAID"` -> DENIED by initial status check (`PENDING`).
7. **Orphaned Order Item**: Creating `/orders/fakeOrder/items/i1` where parent order does not exist in same batch -> DENIED by `getAfter` Master Gate.
8. **Invalid Product Reference in Order Item**: Creating an order item with `productId: "nonexistent"` -> DENIED by `exists(/products/nonexistent)`.
9. **Resource Poisoning via Oversized ID**: Writing `/products/<200-char-id>` or `/products/bad$id!` -> DENIED by `isValidId()`.
10. **Value Poisoning on Update**: Admin or user updating `order.total` to `"free"` or negative number `-1000` -> DENIED by `isValidOrder(incoming())`.
11. **Terminal State Override**: Customer cancelling an order whose existing `status` is `"DELIVERED"` or `"SHIPPING"` -> DENIED by `existing().status == 'PENDING'`.
12. **Client-Forged Timestamp**: Submitting `createdAt: Timestamp(2020, 1, 1)` on order or product creation -> DENIED by `incoming().createdAt == request.time`.

## 3. Red Team Audit Matrix
| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning | PII Blanket Read | Shadow Updates |
| --- | --- | --- | --- | --- | --- |
| `/products/{productId}` | Blocked (`isAdmin()`) | N/A | Blocked (`isValidId` + size limits) | Public non-PII catalog | Blocked (`hasOnly` + `affectedKeys`) |
| `/users/{userId}` | Blocked (`uid == request.auth.uid`) | N/A | Blocked (`isValidId` + size limits) | Blocked (owner/admin only) | Blocked (`hasOnly` + `affectedKeys`) |
| `/orders/{orderId}` | Blocked (`userId == request.auth.uid`) | Blocked (`PENDING` init + terminal lock) | Blocked (`isValidId` + numeric/size caps) | Blocked (owner/admin only) | Blocked (`hasOnly` + `affectedKeys`) |
| `/orders/{orderId}/items/{itemId}` | Blocked (`getAfter` parent owner) | Immutable after create | Blocked (`isValidId` + size/qty caps) | Blocked (parent owner/admin) | Blocked (`allow update: if false`) |
| `/admins/{uid}` | Blocked (client write false) | N/A | Blocked (`isValidId`) | Blocked (read own only) | Blocked (`allow write: if false`) |
