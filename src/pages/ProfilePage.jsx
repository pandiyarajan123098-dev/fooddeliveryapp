import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Package, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { formatINR, resolveAsset, sanitizeText, validateIndianPhone } from '../utils/formatters';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, isAuthenticated, loading, updateProfile, logout } = useAuth();
  const { wishlist } = useCart();
  const { products } = useCatalog();

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    default_address: '',
    default_landmark: '',
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/account', { replace: true });
    }
  }, [loading, isAuthenticated, navigate]);

  useEffect(() => {
    if (profile || user) {
      setForm({
        full_name: profile?.full_name || user?.user_metadata?.full_name || '',
        phone: profile?.phone || user?.user_metadata?.phone || '',
        default_address: profile?.default_address || '',
        default_landmark: profile?.default_landmark || '',
      });
    }
  }, [profile, user]);

  if (loading) {
    return (
      <section className="section">
        <div className="container empty-state">Loading profile...</div>
      </section>
    );
  }

  if (!isAuthenticated) return null;

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (sanitizeText(form.full_name).length < 2) {
      setFeedback({ type: 'error', message: 'Full name must be at least 2 characters.' });
      return;
    }
    if (form.phone && !validateIndianPhone(form.phone)) {
      setFeedback({ type: 'error', message: 'Enter a valid 10-digit Indian mobile number.' });
      return;
    }

    setSaving(true);
    const { error } = await updateProfile(form);
    setSaving(false);

    if (error) {
      setFeedback({ type: 'error', message: error.message });
    } else {
      setFeedback({ type: 'success', message: 'Profile and default delivery address saved!' });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div>
      <section className="menu-header">
        <div
          className="container"
          style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}
        >
          <div>
            <span className="section-eyebrow">Member Dashboard</span>
            <h1 className="section-title">
              Hello, {profile?.full_name || user?.email?.split('@')[0]}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/orders" className="btn btn-secondary">
              <Package size={16} /> My Orders
            </Link>
            <button type="button" className="btn btn-primary" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 28,
          }}
        >
          <form
            onSubmit={handleSave}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: 26,
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={20} color="var(--accent)" /> Account &amp; Delivery Profile
            </h2>

            {feedback.message && (
              <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                {feedback.message}
              </div>
            )}

            <div className="auth-field">
              <label>Email</label>
              <input type="email" className="auth-input" value={user?.email || ''} disabled />
            </div>

            <div className="auth-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                className="auth-input"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="prof-phone">Mobile Number</label>
              <input
                id="prof-phone"
                type="tel"
                maxLength={10}
                className="auth-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="prof-address">Default Delivery Address</label>
              <textarea
                id="prof-address"
                rows={3}
                className="auth-input"
                value={form.default_address}
                onChange={(e) => setForm({ ...form, default_address: e.target.value })}
                placeholder="Save your default home or office address"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="prof-landmark">Landmark</label>
              <input
                id="prof-landmark"
                type="text"
                className="auth-input"
                value={form.default_landmark}
                onChange={(e) => setForm({ ...form, default_landmark: e.target.value })}
              />
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: 26,
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Heart size={20} color="var(--accent)" /> Saved Wishlist ({wishlistedProducts.length})
            </h2>

            {wishlistedProducts.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>
                Tap the heart icon on any dish to save your favorites here.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {wishlistedProducts.map((dish) => (
                  <Link
                    key={dish.id}
                    to={`/food/${dish.slug}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 10,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <img
                      src={resolveAsset(dish.images?.[0])}
                      alt={dish.name}
                      style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{dish.name}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 700 }}>
                        {formatINR(dish.price)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

