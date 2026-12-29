import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('customer@shopease.com');
  const [password, setPassword] = useState('Customer@123');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await login(email, password);
      navigate(data.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1 style={{ fontSize: 22, marginBottom: 4 }}>Sign in to ShopEase</h1>
        <p style={{ color: '#64748b', fontSize: 13, marginBottom: 18 }}>Role-based JWT auth (Customer / Admin)</p>
        {error && <div className="alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="btn btn-primary btn-full" type="submit">Sign In</button>
        </form>

        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-full"
            onClick={() => { setEmail('customer@shopease.com'); setPassword('Customer@123'); }}
          >
            Fill Customer Demo
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-full"
            onClick={() => { setEmail('admin@shopease.com'); setPassword('Admin@123'); }}
          >
            Fill Admin Demo
          </button>
        </div>

        <p style={{ marginTop: 14, fontSize: 13, textAlign: 'center', color: '#64748b' }}>
          New shopper? <Link to="/register" style={{ color: '#4f46e5', fontWeight: 600 }}>Create Account</Link>
        </p>
      </div>
    </div>
  );
}
