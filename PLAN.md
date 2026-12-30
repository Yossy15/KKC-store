# KKC — Implementation Plan

## 1. Architecture overview

KKC is a Thai-language clothing store built as a single Next.js App Router application. Server Components handle read-heavy catalog and customer pages; Server Actions or route handlers handle mutations. All authorization checks happen on the server, even when an admin-only control is hidden in the UI.

### Technology decisions

- **Next.js App Router + TypeScript + Tailwind CSS** for the web application.
- **SQLite + `better-sqlite3`** for persistence. It is the lightest reasonable choice for a small, single-instance store: synchronous local queries are easy to reason about and there is no generated client or separate database service. A repository/data-access layer will isolate SQL so the driver can be replaced later if scale requires it.
- **Cookie sessions + bcrypt** for authentication. Store only a random session token in an `httpOnly`, `secure`-in-production, `sameSite=lax` cookie; store its hash and expiry in SQLite. Store bcrypt password hashes, never passwords.
- **Manual bank transfer / PromptPay QR**. Checkout records an order and displays configured bank details plus a PromptPay QR image or QR payload. There is no payment gateway or automatic payment verification; an admin confirms or rejects submitted payment evidence manually.

### Proposed structure

```text
app/
  (store)/                 # public catalog and customer-facing pages
    page.tsx               # home/catalog
    products/[slug]/page.tsx
    cart/page.tsx
    checkout/page.tsx
    account/orders/page.tsx
    account/orders/[id]/page.tsx
  (auth)/login/page.tsx
  (auth)/register/page.tsx
  admin/
    page.tsx               # dashboard
    products/page.tsx
    products/new/page.tsx
    products/[id]/page.tsx
    orders/page.tsx
    orders/[id]/page.tsx
  api/                     # only where browser callbacks/upload endpoints are useful
  actions/                 # server actions grouped by concern
  layout.tsx
components/
  catalog/ cart/ checkout/ account/ admin/ ui/
lib/
  db.ts                    # connection, pragmas, migration bootstrap
  schema.sql               # schema and indexes
  repositories/            # product, user, cart/order, session queries
  auth/                    # password, session, current-user, guards
  validation/              # shared Zod schemas for forms/actions
  money.ts                 # integer baht formatting
  order-status.ts
  payment.ts               # bank/PromptPay display configuration
public/uploads/products/  # local product images for the first deployment
scripts/seed.ts
middleware.ts              # lightweight route protection only; final checks remain server-side
```

Product images are stored as files under `public/uploads/products/` in the initial deployment, with the relative path stored in the database. Image type, size, and filename must be validated. The application should use a single configured bank account and PromptPay identifier initially.

## 2. SQLite schema

Use integer baht values for prices and integer quantities. Every table has `created_at` and, where useful, `updated_at` timestamps stored as ISO strings or UTC epoch values consistently throughout the app. Foreign keys are enabled.

### `users`

- `id` INTEGER PRIMARY KEY
- `email` TEXT NOT NULL UNIQUE
- `password_hash` TEXT NOT NULL
- `name` TEXT NOT NULL
- `phone` TEXT NULL
- `role` TEXT NOT NULL CHECK (`role` IN ('customer', 'admin')) DEFAULT 'customer'
- `created_at`, `updated_at`

### `sessions`

- `id` INTEGER PRIMARY KEY
- `token_hash` TEXT NOT NULL UNIQUE
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `expires_at` TEXT NOT NULL
- `created_at` TEXT NOT NULL

Index `sessions(token_hash)` and `sessions(user_id)`.

### `categories`

- `id` INTEGER PRIMARY KEY
- `slug` TEXT NOT NULL UNIQUE (`shirts`, `pants`, `skirts`)
- `name_th` TEXT NOT NULL (`เสื้อ`, `กางเกง`, `กระโปรง`)

Seed exactly the three required categories; product creation selects one of them.

### `products`

- `id` INTEGER PRIMARY KEY
- `category_id` INTEGER NOT NULL REFERENCES categories(id)
- `name_th` TEXT NOT NULL
- `slug` TEXT NOT NULL UNIQUE
- `description_th` TEXT NOT NULL DEFAULT ''
- `price_baht` INTEGER NOT NULL CHECK (`price_baht` >= 0)
- `stock_quantity` INTEGER NOT NULL DEFAULT 0 CHECK (`stock_quantity` >= 0)
- `image_path` TEXT NULL
- `is_active` INTEGER NOT NULL DEFAULT 1
- `created_at`, `updated_at`

### `orders`

- `id` INTEGER PRIMARY KEY
- `order_number` TEXT NOT NULL UNIQUE
- `user_id` INTEGER NOT NULL REFERENCES users(id)
- `status` TEXT NOT NULL CHECK (`status` IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')) DEFAULT 'pending'
- `payment_status` TEXT NOT NULL CHECK (`payment_status` IN ('awaiting_review', 'confirmed', 'rejected')) DEFAULT 'awaiting_review'
- `payment_method` TEXT NOT NULL CHECK (`payment_method` = 'bank_transfer_promptpay')
- `subtotal_baht` INTEGER NOT NULL
- `shipping_fee_baht` INTEGER NOT NULL DEFAULT 0
- `total_baht` INTEGER NOT NULL
- `shipping_name` TEXT NOT NULL
- `shipping_phone` TEXT NOT NULL
- `shipping_address` TEXT NOT NULL
- `shipping_subdistrict` TEXT NULL, `shipping_district` TEXT NULL, `shipping_province` TEXT NULL, `shipping_postal_code` TEXT NULL
- `payment_note` TEXT NULL
- `created_at`, `updated_at`

### `order_items`

- `id` INTEGER PRIMARY KEY
- `order_id` INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE
- `product_id` INTEGER NULL REFERENCES products(id) ON DELETE SET NULL
- `product_name` TEXT NOT NULL
- `unit_price_baht` INTEGER NOT NULL
- `quantity` INTEGER NOT NULL CHECK (`quantity` > 0)
- `line_total_baht` INTEGER NOT NULL

Names and prices are snapshots so historical orders remain accurate after product edits.

### `order_status_history`

- `id` INTEGER PRIMARY KEY
- `order_id` INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE
- `from_status` TEXT NULL
- `to_status` TEXT NOT NULL
- `changed_by_user_id` INTEGER NULL REFERENCES users(id) ON DELETE SET NULL
- `note` TEXT NULL
- `created_at` TEXT NOT NULL

### `payment_reviews`

- `id` INTEGER PRIMARY KEY
- `order_id` INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE
- `reviewed_by_user_id` INTEGER NOT NULL REFERENCES users(id)
- `decision` TEXT NOT NULL CHECK (`decision` IN ('confirmed', 'rejected'))
- `note` TEXT NULL
- `created_at` TEXT NOT NULL

The initial version does not accept payment uploads; customers can include a transfer reference in `payment_note`. If evidence uploads become necessary, add a separate validated attachment table rather than storing blobs in SQLite.

## 3–4. Delivery phases

Each phase is independently reviewable and leaves the application runnable. “Out” items are deliberately deferred to keep the first release focused.

### Phase 1 — Foundation and catalog

**Scope in:** scaffold Next.js/TypeScript/Tailwind, SQLite connection and schema bootstrap, category seed, product repository, public Thai layout, product listing/filter by the three categories, product detail, responsive image placeholders, and basic seed products.

**Explicitly out:** accounts, cart, checkout, admin UI, real image upload, search, variants/sizes, reviews, and shipping calculation.

**Files to create/modify:** `package.json`, `tsconfig.json`, `next.config.*`, `app/layout.tsx`, `app/(store)/page.tsx`, `app/(store)/products/[slug]/page.tsx`, `components/catalog/*`, `lib/db.ts`, `lib/schema.sql`, `lib/repositories/product.ts`, `lib/validation/*`, `scripts/seed.ts`, `public/uploads/products/*`.

**Acceptance criteria:** a fresh setup creates SQLite tables and seed data; a visitor sees Thai catalog cards; category links show only the selected category; a detail page shows name, image, price in baht, description, and stock availability; inactive products are not public; invalid/unknown slugs return a 404.

### Phase 2 — Accounts and session security

**Scope in:** registration, login, logout, bcrypt password hashing, database-backed sessions, current-user helper, protected account shell, and customer/admin role guards.

**Explicitly out:** password reset, email verification, social login, MFA, profile editing, and admin user-management screens.

**Files to create/modify:** `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`, `lib/auth/password.ts`, `lib/auth/session.ts`, `lib/auth/guards.ts`, `lib/repositories/user.ts`, `lib/repositories/session.ts`, `app/actions/auth.ts`, `middleware.ts`, `app/layout.tsx`, `components/ui/*`.

**Acceptance criteria:** valid registration creates a customer with a bcrypt hash; duplicate/invalid credentials show Thai validation errors; login creates an expiring `httpOnly` cookie; logout invalidates the session; anonymous users cannot access account/admin routes; an admin role is allowed only on admin routes; session tokens and passwords are not logged or returned to the browser.

### Phase 3 — Cart, including guest merge

**Scope in:** product add/update/remove controls, cart page and totals, guest cart in `localStorage`, authenticated cart persistence in a `cart_items` table (add this table in this phase), and deterministic merge on login.

**Explicitly out:** reservations, coupons, saved carts across devices for guests, product variants, and stock decrement at cart time.

**Files to create/modify:** `lib/schema.sql` (add `cart_items`: `user_id`, `product_id`, `quantity`, timestamps, unique user/product), `lib/repositories/cart.ts`, `components/cart/*`, `app/(store)/cart/page.tsx`, `app/actions/cart.ts`, `app/(auth)/login/page.tsx`, `lib/cart/local-storage.ts`.

**Acceptance criteria:** a guest can add, change, and remove items after refresh; login merges local items into the customer cart by summing quantities, then clears local storage; duplicate products appear once; inactive or missing products are removed/blocked; quantities are positive and capped at current stock; cart totals are recalculated server-side for authenticated mutations.

### Phase 4 — Checkout and order creation

**Scope in:** authenticated checkout, Thai shipping form, server-side price/stock revalidation, order and item snapshots, bank-transfer/PromptPay instructions and QR display, order confirmation page, stock decrement in one transaction, and cart clearing after success.

**Explicitly out:** online gateway callbacks, automatic payment matching, shipping carrier integration, tax engine, discount codes, and payment evidence file uploads.

**Files to create/modify:** `app/(store)/checkout/page.tsx`, `app/(store)/checkout/success/[orderNumber]/page.tsx`, `components/checkout/*`, `lib/payment.ts`, `lib/repositories/order.ts`, `lib/repositories/cart.ts`, `lib/validation/checkout.ts`, `app/actions/checkout.ts`, `lib/schema.sql` indexes/constraints, `public/payment/promptpay-qr.*`.

**Acceptance criteria:** only a logged-in customer can submit checkout; required shipping fields and phone/postal formats validate; the server calculates totals from current database prices; insufficient stock prevents order creation without partial writes; success creates `pending`/`awaiting_review` order rows with item snapshots and decrements stock atomically; the customer sees order number, total, bank details, PromptPay QR, and transfer-reference instructions; repeated submission cannot create duplicate orders from the same request.

### Phase 5 — Customer orders and status tracking

**Scope in:** customer order history, order detail, status timeline, payment instructions/reference display, and customer-safe status visibility for `pending → paid → shipped → delivered` plus `cancelled`.

**Explicitly out:** customer self-cancellation after creation, returns/refunds, messaging, shipment tracking numbers, and customer access to another user’s order.

**Files to create/modify:** `app/(store)/account/orders/page.tsx`, `app/(store)/account/orders/[id]/page.tsx`, `components/account/*`, `lib/repositories/order.ts`, `lib/order-status.ts`, `app/layout.tsx` account navigation.

**Acceptance criteria:** a customer sees only their own orders newest first; detail displays item snapshots, totals, shipping info, payment status, and timeline; status labels are Thai and understandable; direct access to another customer’s order returns not found/forbidden without leaking data; an empty order history has a useful Thai call to action.

### Phase 6 — Admin operations and production hardening

**Scope in:** admin dashboard, product CRUD with validated image path/upload handling, order list/detail, payment confirm/reject with notes, allowed order-status transitions, audit history, stock visibility, error/loading states, and final security/accessibility checks.

**Explicitly out:** multi-admin permissions, bulk import, analytics beyond basic counts, automatic notifications, real payment gateway, and deployment infrastructure outside documented environment variables.

**Files to create/modify:** `app/admin/page.tsx`, `app/admin/products/page.tsx`, `app/admin/products/new/page.tsx`, `app/admin/products/[id]/page.tsx`, `app/admin/orders/page.tsx`, `app/admin/orders/[id]/page.tsx`, `components/admin/*`, `app/actions/admin.ts`, `lib/repositories/product.ts`, `lib/repositories/order.ts`, `lib/auth/guards.ts`, `lib/order-status.ts`, `README.md`, tests/config files.

**Acceptance criteria:** only admins can load or mutate admin routes; admin can create/edit/deactivate/delete safely (deletion preserves order snapshots); admin can filter orders and review shipping/items; confirming payment changes `payment_status` to confirmed and order status to `paid`, while rejection records a note and leaves the order pending; status changes reject invalid transitions and write history; dashboard counts are derived from the database; forms handle failures without duplicate writes; production cookies, validation, authorization, and image restrictions are verified.

## 5. Risks and edge cases

- **Stock races:** cart quantities are advisory. Checkout must run a transaction, re-read stock, reject insufficient quantities, and decrement only after all lines pass. Decide and document whether cancellation restocks; for the minimal flow, admin cancellation should restock only if the order had already decremented stock, with an idempotent adjustment.
- **Guest cart merge:** merge by product ID, sum quantities, cap or reject over-stock quantities, remove unavailable products, and clear local storage only after successful server merge. Never trust localStorage prices or totals.
- **Payment flow:** “paid” must mean admin-confirmed, not customer-submitted. Payment rejection needs a visible reason. Do not let a customer mark an order paid or change its status.
- **Order transitions:** enforce a state machine server-side. Recommended allowed paths are `pending → paid/cancelled`, `paid → shipped/cancelled`, `shipped → delivered`; reject regression and duplicate transitions.
- **Historical integrity:** snapshot product names/prices in `order_items`; never calculate old order displays from current product rows.
- **Authorization/IDOR:** scope every customer order query by both order ID and current user ID; enforce admin checks in actions/repositories, not only middleware or UI.
- **Idempotency:** disable/reject repeated checkout submissions and make payment/status actions safe to retry so stock and history are not changed twice.
- **Images:** validate MIME type, extension, size, and generated filenames; avoid trusting user-provided paths. Local filesystem uploads require persistent storage in deployment.
- **Session hygiene:** expire and delete sessions, rotate the session after login, use CSRF protection appropriate to Server Actions/cookies, and avoid exposing session tokens.
- **Thai UX:** use Thai labels and validation messages, format baht consistently, support mobile checkout, and ensure fonts/line wrapping work with Thai text.
- **SQLite deployment:** SQLite and local uploads assume one persistent writable instance. Document backups and persistence; migrate to a hosted database/object storage only when deployment requirements demand it.
