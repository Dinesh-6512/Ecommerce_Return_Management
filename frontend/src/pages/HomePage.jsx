import { ProductImage } from "../components/ProductImage.jsx";

export default function HomePage({ products, loading, onAddToCart }) {
  function scrollToProducts() {
    const el = document.getElementById("products-grid");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div>
      <section className="hero-banner">
        <div>
          <h1 className="hero-title">Shop smart. Shop easy.</h1>
          <p className="hero-subtitle">Simple everyday essentials with fast, clear order returns.</p>
        </div>
        <button type="button" className="btn btn-primary btn-pill" onClick={scrollToProducts}>
          Shop Now
        </button>
      </section>

      {loading ? (
        <div className="spinner-wrap">
          <div className="spinner" />
          <span>Loading products...</span>
        </div>
      ) : (
        <div id="products-grid" className="product-grid">
          {products.map((product) => (
            <div key={product.id} className="product-card">
              <ProductImage name={product.name} imageUrl={product.image_url} />
              <div className="product-body">
                <h2 className="product-name">{product.name}</h2>
                <p className="product-price">${Number(product.price).toFixed(2)}</p>
                <span className="product-stock">In stock: {product.stock}</span>
                <button
                  type="button"
                  className="btn btn-primary btn-pill"
                  style={{ marginTop: "auto" }}
                  disabled={product.stock <= 0}
                  onClick={() => onAddToCart(product)}
                >
                  {product.stock > 0 ? "Add to cart" : "Out of stock"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
