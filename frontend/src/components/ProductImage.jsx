import { useEffect, useState } from "react";

export function ProductImage({ name, imageUrl, emptyPreview = false }) {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [imageUrl]);

  if (emptyPreview) {
    return (
      <div className="product-media">
        <div className="preview-empty">
          <span style={{ fontSize: "2rem" }} aria-hidden="true">
            🖼️
          </span>
          <span>Your picture will show here</span>
        </div>
      </div>
    );
  }

  const trimmed = (imageUrl || "").trim();
  const initial = (name || "P").trim().charAt(0).toUpperCase() || "P";

  return (
    <div className="product-media">
      {trimmed && !broken ? (
        <img src={trimmed} alt={name || "Product"} onError={() => setBroken(true)} />
      ) : (
        <div className="product-fallback">{initial}</div>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Placed: "badge-placed",
    "Return Requested": "badge-requested",
    Returned: "badge-returned",
    "Return Rejected": "badge-rejected",
  };
  return <span className={`badge ${map[status] || "badge-returned"}`}>{status}</span>;
}
