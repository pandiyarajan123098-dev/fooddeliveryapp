import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronRight, Flame, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { itemCount } = useCart();
  const { isAuthenticated, profile, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const displayName =
    profile?.full_name?.split(' ')[0] ||
    user?.user_metadata?.username ||
    'Account';

  return (
    <header className={`navbar-wrapper ${scrolled ? 'scrolled' : ''} ${mobileOpen ? 'drawer-open' : ''}`}>
      <div className="container navbar">
        <Link to="/" className="navbar-brand" aria-label="Saffron & Flame Home">
          <span className="brand-mark">
            <Flame size={19} strokeWidth={2.4} />
          </span>
          <span className="brand-text">
            Saffron <span className="brand-accent">&amp;</span> Flame
          </span>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          <NavLink
            to={isAuthenticated ? '/profile' : '/account'}
            className={({ isActive }) => `nav-account-pill ${isActive ? 'active' : ''}`}
            aria-label={isAuthenticated ? `Profile (${displayName})` : 'Account'}
          >
            <User size={18} />
            <span className="nav-account-label">
              {isAuthenticated ? displayName : 'Account'}
            </span>
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-cart-btn ${isActive ? 'active' : ''}`}
            aria-label={`Shopping cart with ${itemCount} items`}
          >
            <ShoppingBag size={18} />
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </NavLink>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <nav id="mobile-nav-drawer" className="mobile-drawer" aria-label="Mobile navigation">
            <div className="mobile-drawer-links">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                >
                  <span>{link.label}</span>
                  <ChevronRight size={16} className="mobile-nav-arrow" />
                </NavLink>
              ))}

              <div className="mobile-drawer-divider" />

              <NavLink
                to={isAuthenticated ? '/profile' : '/account'}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                <span>{isAuthenticated ? `My Profile (${displayName})` : 'Login / Register'}</span>
                <ChevronRight size={16} className="mobile-nav-arrow" />
              </NavLink>
              <NavLink
                to="/orders"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                <span>My Orders</span>
                <ChevronRight size={16} className="mobile-nav-arrow" />
              </NavLink>
              <NavLink
                to="/cart"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                <span>Shopping Cart</span>
                <span className="mobile-cart-pill">{itemCount}</span>
              </NavLink>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
