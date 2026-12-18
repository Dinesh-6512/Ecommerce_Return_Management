# Architecture — ShopEasy

## Flow & Responsibilities
- **Flow:** ReactJS website → FastAPI server → Neon PostgreSQL.
- **Auth & Business Logic:** Login/JWT verification and role checks (`User` vs `Admin`) happen in FastAPI dependencies. Product, cart, order, and return logic live in FastAPI route handlers/services using SQLAlchemy transactions against Neon PostgreSQL.
- **Startup Demo Accounts (Learning Only):** On backend startup, `user@shop.com` / `User@123` and `admin@shop.com` / `Admin@123` are created if they do not exist.

## Database Tables
- `users`, `products` (includes optional `image_url`), `cart`, `cart_items`, `orders`, `order_items`, `returns`.
- `returns`: `id`, `order_id`, `user_id`, `reason`, `status` (`Requested`, `Approved`, or `Rejected`), `requested_at`, `decided_at`, `decided_by` (admin user id). Products returned = sum of quantities in `order_items` for `Approved` returns.

## Core Transactions & Rules
- **Place Order:** Converts the user's cart into an order, saves delivery details, reduces product stock, and empties the cart in one transaction.
- **Order Status & Returns:** `Placed` → `Return Requested` → `Returned` or `Return Rejected`. Only the order owner can request a return while `Placed` (sets `Return Requested`, inserts `returns` row, stock unchanged). Admin approve (only when `Return Requested`) sets `Returned`, restores stock, and records decision in one transaction. Admin reject (only when `Return Requested`) sets `Return Rejected` and records decision (stock unchanged). `Returned` or `Return Rejected` orders cannot be requested again.
- **Admin Scope:** Admin order APIs only view all orders, approve returns, and reject returns (no manual status changes, no deletes).

## API Endpoints (Errors: `{"detail": "short message"}`)
- `GET /health`
- `POST /api/register` — `name`, `email`, `password`
- `POST /api/login` — `email`, `password`; returns `access_token`, `is_admin`, `name`
- `GET /api/products`
- `POST /api/products` (admin only) — `name`, `description`, `price`, `stock`, `image_url` (optional)
- `PUT /api/products/{product_id}` (admin only) — `name`, `description`, `price`, `stock`, `image_url` (edit a product)
- `POST /api/cart` — `product_id`, `quantity`
- `GET /api/cart` — items and total
- `POST /api/orders` — `full_name`, `phone`, `address`, `city`, `postal_code`
- `GET /api/orders` — user's own orders, newest first
- `POST /api/orders/{order_id}/return` — `reason` (optional); user requests return (`Placed` → `Return Requested`)
- `GET /api/admin/orders` (admin only) — all orders with user name/email, return reason, and return status, newest first
- `POST /api/admin/orders/{order_id}/return/approve` (admin only) — `Return Requested` → `Returned`, stock back up
- `POST /api/admin/orders/{order_id}/return/reject` (admin only) — `Return Requested` → `Return Rejected`
- `POST /api/chat` (logged-in users) — `question`; returns `answer` and, for manuals, `sources` (no other new API)

## Shop Assistant
- **Shop Questions Flow:** Chat pop-up → `POST /api/chat` → Orchestrator (Groq) → Product Search, Cart, or Order agent → Neon PostgreSQL data → answer.
- **Manual Questions Flow:** Chat pop-up → `POST /api/chat` → Orchestrator (Groq) → Product Manuals agent → Chroma DB search → answer with source.
- **Preparing & Downloading Manuals:** Synthetic PDF → clean text → chunks → Chroma DB. Downloading a manual serves a plain static PDF file (no new API).
- **Agent Access Boundaries:**
  - **Product Search:** Read-only (`products`, prices, stock).
  - **Cart:** Logged-in user's own cart only (view, add).
  - **Order:** User sees own orders, own return numbers, and can request a return only when `Placed`; Admin sees all orders and all return numbers (read-only).
  - **Product Manuals:** Product manuals in Chroma DB only.

