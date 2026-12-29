import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function StorefrontPage() {
  const { isAuthenticated, setCartCount } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = {};
    if (selectedCategory) params.categoryId = selectedCategory;
    if (search.trim()) params.search = search.trim();
    api.get('/products', { params }).then((r) => setProducts(r.data)).catch(() => {});
  }, [selectedCategory, search]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const addToCart = async (product) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post('/cart', { productId: product.id, quantity: 1 });
      setCartCount(data.totalItems);
      showToast(`Added "${product.name}" to cart`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add to cart');
    }
  };

  const formatINR = (v) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

  return (
    <div className="container page">
      <div className="hero">
        <h1>ShopEase Tech &amp; Essentials Store</h1>
        <p>Full-stack Spring Boot, Spring Security (JWT + RBAC), Spring Data JPA &amp; React.js e-commerce platform</p>
      </div>

      <div className="filters">
        <button className={`chip ${selectedCategory === null ? 'active' : ''}`} onClick={() => setSelectedCategory(null)}>
          All Products
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`chip ${selectedCategory === c.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(c.id)}
          >
            {c.name} ({c.productCount})
          </button>
        ))}
        <div style={{ marginLeft: 'auto', minWidth: 230 }}>
          <input
            className="input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="product-grid">
        {products.map((p) => (
          <div className="product-card" key={p.id}>
            <img
              className="product-img"
              src={p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'}
              alt={p.name}
            />
            <div className="product-body">
              <div className="cat-tag">{p.categoryName}</div>
              <div className="product-title">{p.name}</div>
              <div className="product-desc">{p.description}</div>
              <div className="product-footer">
                <div>
                  <div className="price">{formatINR(p.price)}</div>
                  <div className={`stock ${p.stockQuantity === 0 ? 'out' : p.stockQuantity < 10 ? 'low' : ''}`}>
                    {p.stockQuantity === 0 ? 'Out of stock' : `${p.stockQuantity} in stock`}
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  disabled={p.stockQuantity === 0}
                  onClick={() => addToCart(p)}
                >
                  {p.stockQuantity === 0 ? 'Sold Out' : '+ Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
