import { useNavigate } from "react-router-dom";

export default function AdminEditProductsPage({ products }) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Edit Product</h1>
        <p className="page-subtitle">Select any product below to update its details.</p>
      </div>

      {products.length === 0 ? (
        <div className="card empty-state">
          <p className="page-subtitle" style={{ marginBottom: "14px" }}>
            No products found yet.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/admin/add-product")}
          >
            Add Product
          </button>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Picture</th>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="thumb-circle">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} />
                      ) : (
                        product.name.charAt(0).toUpperCase()
                      )}
                    </div>
                  </td>
                  <td>
                    <strong>{product.name}</strong>
                  </td>
                  <td>${Number(product.price).toFixed(2)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => navigate(`/admin/edit-product/${product.id}`)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
