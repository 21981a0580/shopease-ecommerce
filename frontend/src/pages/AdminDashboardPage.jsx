import React, { useEffect, useState } from 'react';
import api from '../api/axiosClient';

const emptyProduct = { name: '', description: '', price: '', stockQuantity: '', imageUrl: '', categoryId: '', active: true };
const emptyCategory = { name: '', description: '' };

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('products');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [prodModal, setProdModal] = useState(false);
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodForm, setProdForm] = useState(emptyProduct);
  const [catForm, setCatForm] = useState(emptyCategory);
  const [error, setError] = useState('');

  const loadAll = async () => {
    const [s, p, c, o] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/products'),
      api.get('/categories'),
      api.get('/admin/orders'),
    ]);
    setStats(s.data);
    setProducts(p.data);
    setCategories(c.data);
    setOrders(o.data);
  };

  useEffect(() => {
    loadAll().catch((err) => setError(err.response?.data?.message || 'Admin access required.'));
  }, []);

  const openAddProduct = () => {
    setEditingProdId(null);
    setProdForm({ ...emptyProduct, categoryId: categories[0]?.id || '' });
    setProdModal(true);
  };

  const openEditProduct = (p) => {
    setEditingProdId(p.id);
    setProdForm({
      name: p.name, description: p.description || '', price: p.price,
      stockQuantity: p.stockQuantity, imageUrl: p.imageUrl || '',
      categoryId: p.categoryId, active: p.active,
    });
    setProdModal(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...prodForm,
      price: Number(prodForm.price),
      stockQuantity: Number(prodForm.stockQuantity),
      categoryId: Number(prodForm.categoryId),
    };
    try {
      if (editingProdId) {
        await api.put(`/admin/products/${editingProdId}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      setProdModal(false);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    }
  };

  const deactivateProduct = async (id) => {
    if (!window.confirm('Archive this product from storefront?')) return;
    await api.delete(`/admin/products/${id}`);
    await loadAll();
  };

  const createCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/categories', catForm);
      setCatForm(emptyCategory);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category');
    }
  };

  const deleteCategory = async (id) => {
    setError('');
    try {
      await api.delete(`/admin/categories/${id}`);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete category');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    await api.patch(`/admin/orders/${orderId}/status`, { status });
    await loadAll();
  };

  const formatINR = (v) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

  return (
    <div className="container page">
      <h1 className="page-title">Admin Dashboard (ROLE_ADMIN)</h1>
      {error && <div className="alert-error">{error}</div>}

      {stats && (
        <div className="kpi-grid">
          <div className="card"><div className="kpi-label">Products</div><div className="kpi-value">{stats.totalProducts}</div></div>
          <div className="card"><div className="kpi-label">Categories</div><div className="kpi-value">{stats.totalCategories}</div></div>
          <div className="card"><div className="kpi-label">Total Orders</div><div className="kpi-value">{stats.totalOrders}</div></div>
          <div className="card"><div className="kpi-label">Gross Revenue</div><div className="kpi-value" style={{ color: '#16a34a' }}>{formatINR(stats.totalRevenue)}</div></div>
        </div>
      )}

      <div className="tabs">
        <button className={`chip ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>Products</button>
        <button className={`chip ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>Categories</button>
        <button className={`chip ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>Orders</button>
      </div>

      {tab === 'products' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontSize: 17 }}>Product Catalog Management</h2>
            <button className="btn btn-primary btn-sm" onClick={openAddProduct}>+ Add Product</button>
          </div>
          <table>
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.categoryName}</td>
                  <td>{formatINR(p.price)}</td>
                  <td>{p.stockQuantity}</td>
                  <td><span className="badge">{p.active ? 'ACTIVE' : 'ARCHIVED'}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEditProduct(p)}>Edit</button>
                    {p.active && <button className="btn btn-danger btn-sm" onClick={() => deactivateProduct(p.id)}>Archive</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'categories' && (
        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 12 }}>Manage Categories</h2>
          <form onSubmit={createCategory} style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <input className="input" style={{ flex: 1 }} placeholder="Category name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
            <input className="input" style={{ flex: 2 }} placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
            <button className="btn btn-primary" type="submit">Add Category</button>
          </form>
          <table>
            <thead><tr><th>Name</th><th>Slug</th><th>Products</th><th>Action</th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.slug}</td>
                  <td>{c.productCount}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => deleteCategory(c.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 12 }}>All Customer Orders</h2>
          <table>
            <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{o.customerName}<div style={{ fontSize: 12, color: '#64748b' }}>{o.customerEmail}</div></td>
                  <td>{o.items.length}</td>
                  <td>{formatINR(o.totalAmount)}</td>
                  <td>
                    <select className="select" value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)}>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {prodModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2 style={{ marginBottom: 14 }}>{editingProdId ? 'Edit Product' : 'Add Product'}</h2>
            <form onSubmit={saveProduct}>
              <div className="form-group">
                <label>Product Name</label>
                <input className="input" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} required />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Price (INR)</label>
                  <input className="input" type="number" min="1" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input className="input" type="number" min="0" value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Category</label>
                <select className="select" value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })} required>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input className="input" value={prodForm.imageUrl} onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="textarea" rows={3} value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setProdModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
