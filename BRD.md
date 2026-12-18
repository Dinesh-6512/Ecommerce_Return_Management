# Business Requirements Document (BRD) — ShopEasy

## 1. Goal & Users
**ShopEasy** is a simple e-commerce web application for browsing products, placing orders, and managing order returns.
- **User (Customer):** Browses products, manages cart, places orders, views order history, and requests returns.
- **Admin (Store Manager):** Adds and edits products, views all orders on a dashboard, and approves or rejects return requests.

## 2. Core Features
- **Header:** Displays the currently logged-in user's name and role (`User` or `Admin`).
- **User Features:** Register, Login, View products (with product images), Add to cart, View cart, Checkout (full name, phone, address, city, postal code), Place order, View my orders, and Request a return.
- **Admin Features:** Add product (with an image link), Edit product (a list of all products with an Edit button), and Dashboard (see all orders and approve or reject return requests).
- **Demo Logins (Learning Only):** `user@shop.com` / `User@123` and `admin@shop.com` / `Admin@123`, with two buttons on the Login page to auto-fill them.

## 3. Out of Scope (Not Included)
Online payment, search, product details page, categories, delete product, remove from cart, cancel order, refunds or money back, exchange, partial return, and manually changing an order status by hand (the admin can only approve or reject a return).

## 4. Main User & Admin Journey
- **User:** Register → Login → View products → Add to cart → View cart → Checkout → Place order → View my orders → Request a return.
- **Admin:** Add product → Edit product → Dashboard → Approve or Reject the return.

## 5. Order Status & Return Data
- **Order Status Flow:** `Placed` (on order placement) → `Return Requested` (user submits return) → `Returned` (admin approves) or `Return Rejected` (admin rejects). The admin sees every order's status on the Dashboard.
- **Return Data:** Every return request is saved in the database with order reference, user reference, reason, status, and dates, enabling the Shop Assistant chat to later answer questions (e.g., how many products were returned).

## 6. Success Rules
- Users can register, log in, add products to cart, complete checkout, place orders, view their orders, and request returns.
- Admins can add and edit products, view all orders with statuses on the Dashboard, and approve or reject return requests, updating order and return statuses accurately in the database.
- The header always reflects the logged-in user's name and role, and demo login buttons populate the Login form correctly.

## 7. Shop Assistant (Chat & Agentic RAG)
- **5 Agents:** (1) **Orchestrator** (routes questions, never reads DB); (2) **Product Search** (reads products, prices, stock); (3) **Cart** (logged-in user's cart: view, add); (4) **Order** (user: own orders, `Placed` return requests, own return numbers; admin: all orders and return numbers, read-only); (5) **Product Manuals** (answers usage, troubleshooting, warranty, and return policy strictly from synthetic PDF manuals with source + download link).
- **Allowed:** Product/price/stock questions; own cart (view, add); own orders (view, status, request return when `Placed`, own return numbers); admin read-only all orders/return counts (e.g., how many products were returned); manual questions answered only from manuals (explicitly states when not found).
- **Not Allowed:** Placing orders (use Checkout), modifying/removing cart items, cancelling orders, approving/rejecting returns in chat (use Dashboard), or viewing other users' data as a normal user.
- **User Flow:** Click the round chat button at the bottom right → ask a question → receive an answer (manual answers include source and a download link).
- **Success Rules:** Questions route to the right agent, role boundaries are enforced, off-topic/disallowed requests are refused politely, and manual answers cite the PDF source or state when not found.

