import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Lock, ShieldAlert, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR, sanitizeText, validateIndianPhone } from '../utils/formatters';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totals, placeOrder } = useCart();
  const { profile, user, isAuthenticated, isSupabaseConfigured } = useAuth();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
    landmark: '',
    deliveryInstructions: '',
    paymentMethod: 'cod',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile || user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || profile?.full_name || user?.user_metadata?.full_name || '',
        customerPhone: prev.customerPhone || profile?.phone || user?.user_metadata?.phone || '',
        deliveryAddress: prev.deliveryAddress || profile?.default_address || '',
        landmark: prev.landmark || profile?.default_landmark || '',
      }));
    }
  }, [profile, user]);

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 10 }}>
            Nothing to Checkout Yet
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            Your cart is currently empty. Pick your favorite dishes before proceeding to checkout.
          </p>
          <Link to="/menu" className="btn btn-primary">
            Browse Menu
          </Link>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const name = sanitizeText(form.customerName);
    const phone = sanitizeText(form.customerPhone);
    const address = sanitizeText(form.deliveryAddress);

    if (name.length < 2) {
      setErrorMsg('Please enter the recipient full name.');
      return;
    }
    if (!validateIndianPhone(phone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (address.length < 10) {
      setErrorMsg('Please enter a complete delivery street address (at least 10 characters).');
      return;
    }
    if (form.paymentMethod !== 'cod') {
      setErrorMsg(
        'Online payment gateway is integration-ready and requires live Razorpay/Stripe server keys. Please select Cash on Delivery to place a verified order.'
      );
      return;
    }

    setSubmitting(true);
    const { data, error } = await placeOrder({
      customerName: name,
      customerPhone: phone,
      deliveryAddress: address,
      landmark: form.landmark,
      deliveryInstructions: form.deliveryInstructions,
      paymentMethod: form.paymentMethod,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message || 'Unable to place order. Please review your details.');
      return;
    }

    navigate('/order-confirmation', { state: { order: data } });
  };

  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">Almost There</span>
          <h1 className="section-title">Delivery &amp; Checkout</h1>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container cart-layout">
          <form
            onSubmit={handleSubmit}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: 28,
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
              Delivery Details
            </h2>

            {isSupabaseConfigured && !isAuthenticated && (
              <div className="alert alert-warning">
                <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  You are connected to Supabase. Please{' '}
                  <Link to="/account" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                    sign in or register
                  </Link>{' '}
                  before placing your order so it saves to your order history.
                </div>
              </div>
            )}

            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div>
                <label htmlFor="chk-name" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                  Customer Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Full name"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="chk-phone" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                  Mobile Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  maxLength={10}
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value.replace(/\D/g, '') })}
                  placeholder="10-digit mobile (e.g. 9876543210)"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                  }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-addr" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                Delivery Address *
              </label>
              <textarea
                id="chk-addr"
                rows={3}
                required
                value={form.deliveryAddress}
                onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                placeholder="Flat/House No., Building Name, Street, Area, PIN Code"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-medium)',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div>
                <label htmlFor="chk-landmark" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                  Landmark (Optional)
                </label>
                <input
                  id="chk-landmark"
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                  placeholder="Near Metro Station / Park"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="chk-note" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                  Delivery Instructions (Optional)
                </label>
                <input
                  id="chk-note"
                  type="text"
                  value={form.deliveryInstructions}
                  onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
                  placeholder="Leave at gate / Ring doorbell"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                  }}
                />
              </div>
            </div>

            <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-light)' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: 12 }}>
                Payment Method
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label
                  className={`addon-row ${form.paymentMethod === 'cod' ? 'checked' : ''}`}
                  style={{ marginBottom: 0 }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={form.paymentMethod === 'cod'}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    />
                    <Truck size={18} color="var(--accent)" />
                    <span>
                      <strong>Cash on Delivery (COD)</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Pay via cash or UPI QR when your hot order arrives.
                      </div>
                    </span>
                  </span>
                </label>

                <label
                  className={`addon-row ${form.paymentMethod === 'online_pending' ? 'checked' : ''}`}
                  style={{ marginBottom: 0 }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online_pending"
                      checked={form.paymentMethod === 'online_pending'}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    />
                    <CreditCard size={18} color="var(--text-secondary)" />
                    <span>
                      <strong>Online Payment (UPI / Cards — Gateway Integration Ready)</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Requires live payment gateway server keys (never simulates fake card payments).
                      </div>
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-lg"
              style={{ marginTop: 8 }}
            >
              <Lock size={17} />
              {submitting ? 'Placing Order...' : `Place Order • ${formatINR(totals.total)}`}
            </button>
          </form>

          <aside className="summary-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: 14 }}>
              Order Summary ({items.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {items.map((item) => (
                <div
                  key={item.itemKey}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    fontSize: '0.9rem',
                  }}
                >
                  <span>
                    <strong>{item.quantity}×</strong> {item.name}
                    {item.customizations?.size ? ` (${item.customizations.size})` : ''}
                  </span>
                  <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatINR(totals.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <strong>{totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</strong>
            </div>
            {totals.discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Discount</span>
                <strong>−{formatINR(totals.discount)}</strong>
              </div>
            )}
            <div className="summary-row">
              <span>Taxes (5% GST)</span>
              <strong>{formatINR(totals.tax)}</strong>
            </div>
            <div className="summary-total">
              <span>Total Payable</span>
              <span>{formatINR(totals.total)}</span>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

