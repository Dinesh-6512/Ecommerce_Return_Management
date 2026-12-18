import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CheckoutPage({ cart, total, onPlaceOrder }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (cart.length === 0) {
    return (
      <div className="card empty-state">
        <h1 className="page-title">Your cart is empty</h1>
        <p className="page-subtitle" style={{ marginBottom: "18px" }}>
          Add items to your cart before checking out.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate("/")}>
          Shop Now
        </button>
      </div>
    );
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (
      !form.full_name.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.postal_code.trim()
    ) {
      setError("Please fill in all delivery fields.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onPlaceOrder(form);
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Checkout</h1>
        <p className="page-subtitle">Enter your delivery details to place your order.</p>
      </div>

      <div className="two-col-layout">
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="full-name">
                Full Name
              </label>
              <input
                id="full-name"
                className="form-input"
                value={form.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
                required
              />
              <span className="form-hint">Recipient full name.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">
                Phone
              </label>
              <input
                id="phone"
                className="form-input"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                required
              />
              <span className="form-hint">Contact phone number for delivery.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="address">
                Address
              </label>
              <input
                id="address"
                className="form-input"
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                required
              />
              <span className="form-hint">Street address and apartment number.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="city">
                City
              </label>
              <input
                id="city"
                className="form-input"
                value={form.city}
                onChange={(e) => handleChange("city", e.target.value)}
                required
              />
              <span className="form-hint">Delivery city.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="postal-code">
                Postal Code
              </label>
              <input
                id="postal-code"
                className="form-input"
                value={form.postal_code}
                onChange={(e) => handleChange("postal_code", e.target.value)}
                required
              />
              <span className="form-hint">ZIP or postal code.</span>
            </div>

            <div className="form-actions-row">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Placing Order..." : "Place Order"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate("/cart")}>
                Cancel
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Order Summary</h2>
          {cart.map((item) => (
            <div key={item.id} className="summary-line">
              <span>
                {item.product_name} × {item.quantity}
              </span>
              <span>${Number(item.subtotal).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-total">
            <span>Total</span>
            <span>${Number(total).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
