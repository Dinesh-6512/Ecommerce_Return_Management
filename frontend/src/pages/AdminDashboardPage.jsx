import { useEffect, useState } from "react";
import { StatusBadge } from "../components/ProductImage.jsx";

export default function AdminDashboardPage({
  user,
  orders,
  loading,
  onLoadAdminOrders,
  onApproveReturn,
  onRejectReturn,
}) {
  const [confirmAction, setConfirmAction] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.isAdmin) {
      onLoadAdminOrders();
    }
  }, [user]);

  if (!user?.isAdmin) {
    return (
      <div className="card empty-state">
        <h1 className="page-title">Admin access required</h1>
        <p className="page-subtitle">Please sign in as an admin to view the Dashboard.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  const totalOrders = orders.length;
  const placedCount = orders.filter((o) => o.status === "Placed").length;
  const requestedCount = orders.filter((o) => o.status === "Return Requested").length;
  const returnedCount = orders.filter((o) => o.status === "Returned").length;

  async function handleConfirm() {
    if (!confirmAction) return;
    setSubmitting(true);
    try {
      if (confirmAction.type === "approve") {
        await onApproveReturn(confirmAction.orderId);
      } else {
        await onRejectReturn(confirmAction.orderId);
      }
      setConfirmAction(null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Overview of all customer orders and return requests.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-tile">
          <div className="stat-label">Total orders</div>
          <div className="stat-value">{totalOrders}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Placed</div>
          <div className="stat-value">{placedCount}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Return Requested</div>
          <div className="stat-value">{requestedCount}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Returned</div>
          <div className="stat-value">{returnedCount}</div>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Delivery</th>
              <th>Total</th>
              <th>Date</th>
              <th>Status</th>
              <th>Return Reason</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>
                  <strong>{order.user_name}</strong>
                  <div className="order-meta">{order.user_email}</div>
                </td>
                <td>
                  {order.items.map((item) => (
                    <div key={item.id}>
                      {item.product_name} × {item.quantity}
                    </div>
                  ))}
                </td>
                <td>
                  {order.full_name}, {order.phone}
                  <div className="order-meta">
                    {order.address}, {order.city} {order.postal_code}
                  </div>
                </td>
                <td>${Number(order.total).toFixed(2)}</td>
                <td>{new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                  <StatusBadge status={order.status} />
                </td>
                <td>{order.return_reason || "—"}</td>
                <td>
                  {order.status === "Return Requested" ? (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => setConfirmAction({ type: "approve", orderId: order.id })}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setConfirmAction({ type: "reject", orderId: order.id })}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmAction && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 className="modal-title">
              {confirmAction.type === "approve" ? "Approve Return?" : "Reject Return?"}
            </h2>
            <p className="page-subtitle">
              Are you sure you want to {confirmAction.type} the return for Order #
              {confirmAction.orderId}?
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setConfirmAction(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={
                  confirmAction.type === "approve" ? "btn btn-success" : "btn btn-danger-outline"
                }
                disabled={submitting}
                onClick={handleConfirm}
              >
                {submitting ? "Saving..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
