import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axiosClient';

export default function OrdersPage() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const newOrder = location.state?.newOrder;

  useEffect(() => {
    api.get('/orders/my').then((r) => setOrders(r.data)).catch(() => {});
  }, []);

  const formatINR = (v) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

  return (
    <div className="container page">
      <h1 className="page-title">My Orders</h1>
      {newOrder && (
        <div className="alert-success">
          Order <strong>{newOrder}</strong> placed successfully! Inventory was updated atomically and your cart was cleared.
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card">No orders placed yet.</div>
      ) : (
        orders.map((order) => (
          <div className="card" key={order.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <div>
                <strong>{order.orderNumber}</strong>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  {new Date(order.createdAt).toLocaleString()} &middot; Ship to: {order.shippingAddress}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="badge">{order.status}</span>
                <div style={{ fontWeight: 800, marginTop: 4 }}>{formatINR(order.totalAmount)}</div>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.productName}</td>
                    <td>{formatINR(item.unitPrice)}</td>
                    <td>{item.quantity}</td>
                    <td>{formatINR(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}
