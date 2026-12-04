import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/foodCatalog';
import './Footer.css';

const LEGAL_COPY = {
  privacy: {
    title: 'Privacy Policy',
    body: 'Saffron & Flame respects your privacy. We collect only the contact, delivery address, and order details required to prepare and deliver your food. Payment credentials are never stored in browser storage, and user records in Supabase are strictly isolated via Row Level Security (RLS).',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'All menu prices are listed in Indian Rupees (₹) and are subject to applicable 5% restaurant GST. Orders placed using Cash on Delivery are confirmed immediately and delivered within the estimated kitchen preparation window. For order modifications, please contact our support desk immediately after checkout.',
  },
};

export default function Footer() {
  const [legalModal, setLegalModal] = useState(null);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="footer-brand">
              <span className="brand-mark">
                <Flame size={20} />
              </span>
              <span>
                Saffron <span className="brand-accent">&amp;</span> Flame
              </span>
            </Link>
            <p className="footer-about">
              Crafted fresh to order using farm-sourced spices, stone-baked sourdough, and zero artificial preservatives. Delivered hot to your doorstep in under 30 minutes.
            </p>
            <div className="footer-socials">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="Instagram"
              >
                <Instagram size={17} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="Twitter"
              >
                <Twitter size={17} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="YouTube"
              >
                <Youtube size={17} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Useful Links</h3>
            <ul className="footer-links">
              <li>
                <Link to="/" className="footer-link">Home</Link>
              </li>
              <li>
                <Link to="/menu" className="footer-link">Full Menu</Link>
              </li>
              <li>
                <Link to="/categories" className="footer-link">Food Categories</Link>
              </li>
              <li>
                <Link to="/about" className="footer-link">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="footer-link">Contact Us</Link>
              </li>
              <li>
                <Link to="/orders" className="footer-link">My Orders</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Menu Categories</h3>
            <ul className="footer-links">
              {FOOD_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/menu?category=${encodeURIComponent(cat.name)}`}
                    className="footer-link"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Contact Kitchen</h3>
            <div className="footer-contact-item">
              <MapPin size={17} />
              <span>142 Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038</span>
            </div>
            <div className="footer-contact-item">
              <Phone size={17} />
              <a href="tel:+918041239876">+91 80 4123 9876</a>
            </div>
            <div className="footer-contact-item">
              <Mail size={17} />
              <a href="mailto:hello@saffronandflame.in">hello@saffronandflame.in</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Saffron &amp; Flame Kitchens Pvt. Ltd. All rights reserved.</p>
          <div className="footer-legal">
            <button type="button" onClick={() => setLegalModal('privacy')}>
              Privacy Policy
            </button>
            <button type="button" onClick={() => setLegalModal('terms')}>
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          className="legal-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={() => setLegalModal(null)}
        >
          <div className="legal-modal" onClick={(e) => e.stopPropagation()}>
            <h3
              id="legal-modal-title"
              style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', marginBottom: 12 }}
            >
              {LEGAL_COPY[legalModal].title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 22, lineHeight: 1.7 }}>
              {LEGAL_COPY[legalModal].body}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setLegalModal(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}

