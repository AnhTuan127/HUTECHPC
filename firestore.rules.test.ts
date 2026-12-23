// Security TDD specification runner checklist for HUTECHPC Firestore Rules.
// Run against the Firebase Emulator with @firebase/rules-unit-testing if installed locally.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Shadow field injection on /users/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified spoofed admin email on /products create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Cross-user get on /orders/{orderId}', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Unscoped list query on /orders without userId filter', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Identity spoofing userId on /orders create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Initial status shortcutting (DELIVERED/PAID) on /orders create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Orphaned item under missing parent order', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'OrderItem referencing nonexistent productId', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Oversized or invalid characters in document ID', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Value poisoning negative/string price or total', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Customer cancelling DELIVERED or SHIPPING order', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Client-forged createdAt timestamp != request.time', expected: 'PERMISSION_DENIED' },
] as const;
