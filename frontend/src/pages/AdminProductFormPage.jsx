import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ProductImage } from "../components/ProductImage.jsx";

export default function AdminProductFormPage({ products = [], onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const existing = isEdit ? products.find((p) => String(p.id) === String(id)) : null;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setName(existing.name || "");
      setDescription(existing.description || "");
      setPrice(String(existing.price ?? ""));
      setStock(String(existing.stock ?? ""));
      setImageUrl(existing.image_url || "");
    } else if (!isEdit) {
      setName("");
      setDescription("");
      setPrice("");
      setStock("");
      setImageUrl("");
    }
  }, [existing, isEdit]);

  const isPreviewEmpty = !name.trim() && !price.trim() && !imageUrl.trim();

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim() || null,
          price: Number(price),
          stock: Number(stock),
          image_url: imageUrl.trim() || null,
        },
        isEdit ? existing?.id : null
      );
      navigate("/admin/edit-product");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="product-form-card">
      <div className="page-header">
        <h1 className="page-title">{isEdit ? "Edit Product" : "Add Product"}</h1>
        <p className="page-subtitle">
          {isEdit
            ? "Update product details and preview how it looks on Home."
            : "Create a new product and preview how it looks on Home."}
        </p>
      </div>

      <div className="card">
        <div className="product-form-grid">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-name">
                Product Name
              </label>
              <input
                id="prod-name"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <span className="form-hint">Short, clear product title.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-desc">
                Description
              </label>
              <textarea
                id="prod-desc"
                className="form-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <span className="form-hint">Optional short description.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-price">
                Price
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="0.01"
                className="form-input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
              <span className="form-hint">Price in USD.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-stock">
                Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                className="form-input"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
              <span className="form-hint">Available quantity in stock.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-image">
                Image Link
              </label>
              <input
                id="prod-image"
                className="form-input"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
              <span className="form-hint">Paste a direct picture link (optional).</span>
            </div>

            <div className="form-actions-row">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate("/admin/edit-product")}
              >
                Cancel
              </button>
            </div>
          </form>

          <div>
            <p className="preview-label">Preview</p>
            <div className="product-card">
              <ProductImage name={name} imageUrl={imageUrl} emptyPreview={isPreviewEmpty} />
              <div className="product-body">
                <h2 className="product-name">{name.trim() || "Product Name"}</h2>
                <p className="product-price">
                  ${price ? Number(price).toFixed(2) : "0.00"}
                </p>
                <button type="button" className="btn btn-primary btn-pill" disabled>
                  Add to cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
