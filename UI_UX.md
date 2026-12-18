# UI/UX Specification — ShopEasy

## 1. Global Header & Look and Feel
- **Header (all pages):** Dark navy (`#0F172A`) with white text. Shows **ShopEasy** logo, navigation menu, and after login, `Login`/`Register` links are replaced by `Logout` plus a non-clickable user chip on the right (round initial avatar, name, and role `User` or `Admin`).
- **Palette & Style:** Primary teal `#0F766E` (hover `#115E59`), accent amber `#F59E0B`, success green `#16A34A`, page background `#F1F5F9`, text `#0F172A`, white cards with rounded corners, soft shadows, subtle hover lift, readable system font, responsive on desktop, tablet, and mobile.
- **Buttons & Badges:** Main buttons filled teal; secondary buttons outlined; `Request Return` red outline; `Approve` green; `Reject` red outline. Status badges: `Placed` = green, `Return Requested` = amber, `Returned` = gray, `Return Rejected` = red.
- **Product Images:** 4:3 aspect ratio with rounded top corners; missing or broken image links show a colorful gradient with the product's first letter.
- **Forms & States:** Page title + short subtitle, centered max-width card, clear labels with hints, big `Save` button + outlined `Cancel` button. Empty states include a short message and action button (e.g., *"Your cart is empty"* → `Shop Now`), plus loading spinners and small success/error toast popups.

## 2. Screens (What You See, Do & Where You Go Next)
- **Home / Product List:** Navy-to-teal gradient banner (*"Shop smart. Shop easy."* + `Shop Now` button) above a grid of product cards (image, name, price, `Add to cart` button). Next: add items and go to **Cart** (or **Login** if not signed in).
- **Cart:** Lists added items (name, quantity, price), total amount, and `Proceed to Checkout` (or empty state → **Home**). Next: **Checkout**.
- **Checkout:** Centered form for delivery details (full name, phone, address, city, postal code), order summary, and `Place Order`. Next: shows success message and navigates to **My Orders**.
- **My Orders:** Lists user's orders with items, delivery details, total, date, and status badge. `Placed` orders show `Request Return` (optional reason + confirm prompt); `Return Requested` shows *"Waiting for admin approval"*; `Returned` and `Return Rejected` show status only.
- **Login & Register:** Centered auth cards with email/password (and name on Register). **Login** includes `Use demo user` and `Use demo admin` buttons that auto-fill the demo credentials. Next: **Home** (or **Dashboard** for Admin).
- **Dashboard (Admin):** Four summary tiles (`Total orders`, `Placed`, `Return Requested`, `Returned`) and a table of all orders (order number, user name/email, items, delivery details, total, date, status, return reason). `Return Requested` rows have `Approve` and `Reject` buttons with a confirm prompt.
- **Add Product & Edit Product (Admin):** `Edit Product` (menu link) shows a table of all products (thumbnail, name, price, stock) with an `Edit` button per row that opens the **Edit Form**. Both `Add Product` (menu link) and **Edit Form** (pre-filled) use a 2-column desktop / 1-column mobile layout: fields (`name`, `description`, `price`, `stock`, `image link`, `Save`, `Cancel`) on the left, and a live `Preview` card on the right matching Home cards (shows picture icon + *"Your picture will show here"* when empty, or letter gradient if no image link). Saving returns to the **Edit Product** table.

## 3. Shop Assistant (Chat Pop-up)
- **Trigger & Placement:** Round teal chat button at the bottom right of every page after login (hidden on **Login** and **Register**; no Chat link in the menu).
- **Window & Style:** Single unified chat (~380 × 520 px on desktop, full screen on mobile), rounded corners, soft shadow, teal header (*"ShopEasy Assistant"* + close button), scrollable chat bubbles, message input, `Send` button, and loading indicator (*"Thinking..."*). No second chat and no mode selector.
- **Manual Sources & Downloads:** Manual answers display the source (manual name, section, and a `Download manual` link), plus a small `Download manuals` list inside the popup.
- **Edge & Error Messages:** Clear friendly replies for no matching shop data, not found in the manuals, unclear questions, politely refused off-topic/disallowed requests, and network/server errors.

