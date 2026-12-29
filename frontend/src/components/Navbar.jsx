import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, cartCount, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">SE</span>
          <span>ShopEase</span>
        </Link>

        <nav className="nav-menu">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Storefront
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/cart" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Cart {cartCount > 0 && <span className="pill">{cartCount}</span>}
              </NavLink>
              <NavLink to="/orders" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                My Orders
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Admin Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-right">
          {isAuthenticated ? (
            <>
              <span className="user-pill">
                {user.fullName} <em>({user.role})</em>
              </span>
              <button className="btn btn-outline-sm" onClick={handleLogout}>Sign Out</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
          )}
        </div>
      </div>
    </header>
  );
}
