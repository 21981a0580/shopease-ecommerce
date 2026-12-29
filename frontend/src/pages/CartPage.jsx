import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function CartPage() {
  const { setCartCount } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], totalItems: 0, subtotal: 0 });
  const [shippingAddress, setShippingAddress] = useState('Flat 402, Cyber Towers, HITEC City, Hyderabad 500081');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  const loadCart = async () => {
    const { data } = await api.get('/cart');
    setCart(data);
    setCartCount(data.totalItems);
  };

  useEffect(() => {
    loadCart().catch(() => setError('Failed to load cart'));
  }, []);

  const updateQty = async (itemId, qty) => {
    if (qty < 1) return;
    setError('');
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity: qty });
      setCart(data);
      setCartCount(data.totalItems);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    setCart(data);
    setCartCount(data.totalItems);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const { data } = await api.post('/orders/checkout', { shippingAddress });
      setCartCount(0);
      navigate('/orders', { state: { newOrder: data.orderNumber } });
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
    } finally {
      setPlacing(false);
    }
  };

  const formatINR = (v) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

  return (
    <div className="container page">
      <h1 className="page-title">Shopping Cart ({cart.totalItems} items)</h1>
      {error && <div className="alert-error">{error}</div>}

      {cart.items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: '#64748b', marginBottom: 16 }}>Your shopping cart is currently empty.</p>
          <Link to="/" className="btn btn-primary">Browse Catalog</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="card">
            {cart.items.map((item) => (
              <div className="cart-row" key={item.id}>
                <div>
                  <div style={{ fontWeight: 700 }}>{item.productName}</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    {formatINR(item.unitPrice)} each &middot; Stock: {item.availableStock}
                  </div>
                </div>
                <div className="qty-box">
                  <button className="btn btn-secondary btn-sm" onClick={() => updateQty(item.id, item.quantity - 1)}>-</button>
                  <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{item.quantity}</span>
                  <button className="btn btn-secondary btn-sm" onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                  <strong style={{ minWidth: 90, textAlign: 'right' }}>{formatINR(item.lineTotal)}</strong>
                  <button className="btn btn-danger btn-sm" onClick={() => removeItem(item.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: 18, marginBottom: 14 }}>Transactional Checkout</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>Subtotal ({cart.totalItems} items)</span>
              <strong>{formatINR(cart.subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, color: '#16a34a' }}>
              <span>Shipping</span>
              <strong>FREE</strong>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', marginBottom: 14 }} />
            <form onSubmit={handleCheckout}>
              <div className="form-group">
                <label>Shipping Address</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={placing}>
                {placing ? 'Processing Order...' : `Place Order (${formatINR(cart.subtotal)})`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
