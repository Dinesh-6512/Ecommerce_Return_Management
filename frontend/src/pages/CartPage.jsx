import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function CartPage({ user, cart, total, loading, onLoadCart, onAddOne }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      onLoadCart();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="card empty-state">
        <h1 className="page-title">Please login to view your cart</h1>
        <p className="page-subtitle" style={{ marginBottom: "18px" }}>
          Sign in to add products and manage your cart.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate("/login")}>
          Login
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <span>Loading cart...</span>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="card empty-state">
        <h1 className="page-title">Your cart is empty</h1>
        <p className="page-subtitle" style={{ marginBottom: "18px" }}>
          Add some products to get started.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate("/")}>
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Your Cart</h1>
        <p className="page-subtitle">Review your items before checkout.</p>
      </div>

      <div className="two-col-layout">
        <div className="card cart-list">
          {cart.map((item) => (
            <div key={item.id} className="cart-row">
              <div>
                <strong>{item.product_name}</strong>
                <div className="order-meta">
                  ${Number(item.price).toFixed(2)} each (stock: {item.stock})
                </div>
              </div>

              <div className="qty-controls">
                <span>Qty: {item.quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => onAddOne(item.product_id)}
                  disabled={item.quantity >= item.stock}
                  title="Add one more"
                >
                  +
                </button>
                <strong style={{ minWidth: "70px", textAlign: "right" }}>
                  ${Number(item.subtotal).toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Order Total</h2>
          <div className="summary-line">
            <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
            <span>${Number(total).toFixed(2)}</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>${Number(total).toFixed(2)}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
