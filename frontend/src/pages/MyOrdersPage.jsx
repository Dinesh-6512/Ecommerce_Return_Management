import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatusBadge } from "../components/ProductImage.jsx";

export default function MyOrdersPage({ user, orders, loading, onLoadOrders, onRequestReturn }) {
  const navigate = useNavigate();
  const [returnTargetId, setReturnTargetId] = useState(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      onLoadOrders();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="card empty-state">
        <h1 className="page-title">Please login to view your orders</h1>
        <p className="page-subtitle" style={{ marginBottom: "18px" }}>
          Sign in to see your order history and request returns.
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
        <span>Loading your orders...</span>
      </div>
    );
  }

  async function confirmReturn() {
    setSubmitting(true);
    try {
      await onRequestReturn(returnTargetId, reason);
      setReturnTargetId(null);
      setReason("");
    } finally {
      setSubmitting(false);
    }
  }

  if (orders.length === 0) {
    return (
      <div className="card empty-state">
        <h1 className="page-title">No orders yet</h1>
        <p className="page-subtitle" style={{ marginBottom: "18px" }}>
          Place your first order from the ShopEasy store.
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
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">Track your orders and manage return requests.</p>
      </div>

      <div className="orders-list">
        {orders.map((order) => (
          <div key={order.id} className="card">
            <div className="order-header">
              <div>
                <strong>Order #{order.id}</strong>
                <div className="order-meta">{new Date(order.created_at).toLocaleDateString()}</div>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <ul className="order-items-list">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.product_name} × {item.quantity} — ${Number(item.price).toFixed(2)}
                </li>
              ))}
            </ul>

            <div className="order-meta" style={{ marginBottom: "12px" }}>
              Delivery: {order.full_name}, {order.phone}, {order.address}, {order.city}{" "}
              {order.postal_code}
            </div>

            <div className="order-footer">
              <strong>Total: ${Number(order.total).toFixed(2)}</strong>

              {order.status === "Placed" && (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setReturnTargetId(order.id)}
                >
                  Request Return
                </button>
              )}

              {order.status === "Return Requested" && (
                <span className="order-meta">Waiting for admin approval</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {returnTargetId !== null && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 className="modal-title">Request Return for Order #{returnTargetId}?</h2>
            <p className="page-subtitle" style={{ marginBottom: "12px" }}>
              Are you sure you want to request a return for this order?
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="return-reason">
                Reason (optional)
              </label>
              <textarea
                id="return-reason"
                className="form-input"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Tell us why you are returning this order..."
              />
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setReturnTargetId(null);
                  setReason("");
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-outline"
                disabled={submitting}
                onClick={confirmReturn}
              >
                {submitting ? "Submitting..." : "Confirm Return"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
