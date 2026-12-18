import { useEffect, useState } from "react";
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { apiRequest } from "./api.js";
import ShopAssistant from "./components/ShopAssistant.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AdminEditProductsPage from "./pages/AdminEditProductsPage.jsx";
import AdminProductFormPage from "./pages/AdminProductFormPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyOrdersPage from "./pages/MyOrdersPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

function getStoredUser() {
  const token = localStorage.getItem("token");
  const name = localStorage.getItem("name");
  const isAdmin = localStorage.getItem("is_admin") === "true";
  if (!token || !name) return null;
  return { name, isAdmin };
}

function Layout({
  user,
  products,
  productsLoading,
  cart,
  cartTotal,
  cartLoading,
  orders,
  ordersLoading,
  adminOrders,
  adminOrdersLoading,
  toast,
  showToast,
  onAuthSuccess,
  onLogout,
  onAddToCart,
  onLoadCart,
  onAddOneToCart,
  onPlaceOrder,
  onLoadOrders,
  onRequestReturn,
  onLoadAdminOrders,
  onApproveReturn,
  onRejectReturn,
  onSaveProduct,
}) {
  const navigate = useNavigate();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function handleLogoutClick() {
    onLogout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <NavLink to="/" className="brand-logo">
            <span className="brand-dot" />
            <span>ShopEasy</span>
          </NavLink>

          <nav className="nav-links">
            <NavLink to="/" end className="nav-link">
              Products
            </NavLink>
            <NavLink to="/cart" className="nav-link">
              Cart <span className="cart-badge">{cartCount}</span>
            </NavLink>
            <NavLink to="/orders" className="nav-link">
              My Orders
            </NavLink>

            {user?.isAdmin && (
              <>
                <NavLink to="/admin/dashboard" className="nav-link">
                  Dashboard
                </NavLink>
                <NavLink to="/admin/add-product" className="nav-link">
                  Add Product
                </NavLink>
                <NavLink to="/admin/edit-product" className="nav-link">
                  Edit Product
                </NavLink>
              </>
            )}

            {!user ? (
              <>
                <NavLink to="/login" className="nav-link">
                  Login
                </NavLink>
                <NavLink to="/register" className="nav-link">
                  Register
                </NavLink>
              </>
            ) : (
              <button type="button" className="nav-link" onClick={handleLogoutClick}>
                Logout
              </button>
            )}

            {user && (
              <div className="user-chip" aria-label="Logged in user">
                <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
                <span>{user.name}</span>
                <span className="user-role">({user.isAdmin ? "Admin" : "User"})</span>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                products={products}
                loading={productsLoading}
                onAddToCart={(product) => onAddToCart(product, navigate)}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                user={user}
                cart={cart}
                total={cartTotal}
                loading={cartLoading}
                onLoadCart={onLoadCart}
                onAddOne={onAddOneToCart}
              />
            }
          />
          <Route
            path="/checkout"
            element={<CheckoutPage cart={cart} total={cartTotal} onPlaceOrder={onPlaceOrder} />}
          />
          <Route
            path="/orders"
            element={
              <MyOrdersPage
                user={user}
                orders={orders}
                loading={ordersLoading}
                onLoadOrders={onLoadOrders}
                onRequestReturn={onRequestReturn}
              />
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <AdminDashboardPage
                user={user}
                orders={adminOrders}
                loading={adminOrdersLoading}
                onLoadAdminOrders={onLoadAdminOrders}
                onApproveReturn={onApproveReturn}
                onRejectReturn={onRejectReturn}
              />
            }
          />
          <Route
            path="/admin/add-product"
            element={<AdminProductFormPage products={products} onSave={onSaveProduct} />}
          />
          <Route
            path="/admin/edit-product"
            element={<AdminEditProductsPage products={products} />}
          />
          <Route
            path="/admin/edit-product/:id"
            element={<AdminProductFormPage products={products} onSave={onSaveProduct} />}
          />
          <Route
            path="/login"
            element={<LoginPage onAuthSuccess={onAuthSuccess} showToast={showToast} />}
          />
          <Route
            path="/register"
            element={<RegisterPage onAuthSuccess={onAuthSuccess} showToast={showToast} />}
          />
        </Routes>
      </main>

      {toast && (
        <div className={`toast ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
          {toast.message}
        </div>
      )}

      <ShopAssistant user={user} />

      <footer className="site-footer">ShopEasy</footer>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminOrdersLoading, setAdminOrdersLoading] = useState(false);
  const [toast, setToast] = useState(null);

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function loadProducts() {
    setProductsLoading(true);
    try {
      const data = await apiRequest("/products");
      setProducts(data);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setProductsLoading(false);
    }
  }

  async function loadCart() {
    if (!localStorage.getItem("token")) return;
    setCartLoading(true);
    try {
      const data = await apiRequest("/cart");
      setCart(data.items || []);
      setCartTotal(data.total || 0);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setCartLoading(false);
    }
  }

  async function loadOrders() {
    if (!localStorage.getItem("token")) return;
    setOrdersLoading(true);
    try {
      const data = await apiRequest("/orders");
      setOrders(data);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setOrdersLoading(false);
    }
  }

  async function loadAdminOrders() {
    if (!localStorage.getItem("token")) return;
    setAdminOrdersLoading(true);
    try {
      const data = await apiRequest("/admin/orders");
      setAdminOrders(data);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setAdminOrdersLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    if (localStorage.getItem("token")) {
      loadCart();
    }
  }, []);

  function handleAuthSuccess(authData) {
    localStorage.setItem("token", authData.access_token);
    localStorage.setItem("is_admin", String(Boolean(authData.is_admin)));
    localStorage.setItem("name", authData.name);
    setUser({ name: authData.name, isAdmin: Boolean(authData.is_admin) });
    loadCart();
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("is_admin");
    localStorage.removeItem("name");
    setUser(null);
    setCart([]);
    setCartTotal(0);
    setOrders([]);
    setAdminOrders([]);
    showToast("Logged out.");
  }

  async function handleAddToCart(product, navigate) {
    if (!user) {
      showToast("Please login to add items to your cart.", "error");
      navigate("/login");
      return;
    }
    try {
      const data = await apiRequest("/cart", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id, quantity: 1 }),
      });
      setCart(data.items || []);
      setCartTotal(data.total || 0);
      showToast(`${product.name} added to cart.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleAddOneToCart(productId) {
    try {
      const data = await apiRequest("/cart", {
        method: "POST",
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      setCart(data.items || []);
      setCartTotal(data.total || 0);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handlePlaceOrder(delivery) {
    try {
      const newOrder = await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify(delivery),
      });
      setCart([]);
      setCartTotal(0);
      setOrders((prev) => [newOrder, ...prev]);
      await loadProducts();
      showToast("Order placed successfully!");
    } catch (err) {
      showToast(err.message, "error");
      throw err;
    }
  }

  async function handleRequestReturn(orderId, reason) {
    try {
      const updated = await apiRequest(`/orders/${orderId}/return`, {
        method: "POST",
        body: JSON.stringify({ reason: reason.trim() || null }),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Return requested for Order #${orderId}.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleApproveReturn(orderId) {
    try {
      const updated = await apiRequest(`/admin/orders/${orderId}/return/approve`, {
        method: "POST",
      });
      setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      await loadProducts();
      showToast(`Return approved for Order #${orderId}.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleRejectReturn(orderId) {
    try {
      const updated = await apiRequest(`/admin/orders/${orderId}/return/reject`, {
        method: "POST",
      });
      setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Return rejected for Order #${orderId}.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleSaveProduct(data, editId) {
    try {
      if (editId) {
        const updated = await apiRequest(`/products/${editId}`, {
          method: "PUT",
          body: JSON.stringify(data),
        });
        setProducts((prev) => prev.map((p) => (p.id === editId ? updated : p)));
        showToast("Product updated!");
      } else {
        const created = await apiRequest("/products", {
          method: "POST",
          body: JSON.stringify(data),
        });
        setProducts((prev) => [...prev, created]);
        showToast("Product added!");
      }
    } catch (err) {
      showToast(err.message, "error");
      throw err;
    }
  }

  return (
    <BrowserRouter>
      <Layout
        user={user}
        products={products}
        productsLoading={productsLoading}
        cart={cart}
        cartTotal={cartTotal}
        cartLoading={cartLoading}
        orders={orders}
        ordersLoading={ordersLoading}
        adminOrders={adminOrders}
        adminOrdersLoading={adminOrdersLoading}
        toast={toast}
        showToast={showToast}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onAddToCart={handleAddToCart}
        onLoadCart={loadCart}
        onAddOneToCart={handleAddOneToCart}
        onPlaceOrder={handlePlaceOrder}
        onLoadOrders={loadOrders}
        onRequestReturn={handleRequestReturn}
        onLoadAdminOrders={loadAdminOrders}
        onApproveReturn={handleApproveReturn}
        onRejectReturn={handleRejectReturn}
        onSaveProduct={handleSaveProduct}
      />
    </BrowserRouter>
  );
}
