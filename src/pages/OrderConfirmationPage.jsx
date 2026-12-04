import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, PackageCheck } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function OrderConfirmationPage() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 10 }}>
            No Recent Order Found
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            View your past orders or start a fresh food order from our menu.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary">
              My Orders
            </Link>
            <Link to="/menu" className="btn btn-secondary">
              Browse Menu
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)',
            padding: 32,
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: 'var(--success-bg)',
                color: 'var(--success)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 14px',
              }}
            >
              <CheckCircle2 size={36} />
            </div>
            <span className="section-eyebrow">Order Confirmed</span>
            <h1 className="section-title">Thank You, {order.customer_name}!</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
              Order Number: <strong>{order.order_number}</strong> • Payment: Cash on Delivery
            </p>
          </div>

          <div
            style={{
              background: 'var(--bg-peach-soft)',
              borderRadius: 'var(--radius-md)',
              padding: 18,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginBottom: 24,
            }}
          >
            <div style={{ display: 'flex', gap: 10 }}>
              <Clock size={19} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Estimated Delivery</strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  25–30 minutes (Kitchen preparing now)
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <MapPin size={19} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Delivering To</strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {order.delivery_address}
                  {order.landmark ? ` (Near ${order.landmark})` : ''}
                </div>
              </div>
            </div>
          </div>

          {Array.isArray(order.items) && order.items.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: 12 }}>
                Items Ordered
              </h2>
              {order.items.map((item, idx) => (
                <div
                  key={item.itemKey || idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--border-light)',
                    fontSize: '0.93rem',
                  }}
                >
                  <span>
                    <strong>{item.quantity}×</strong> {item.name}
                  </span>
                  <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}
            </div>
          )}

          <div className="summary-total" style={{ marginBottom: 24 }}>
            <span>Total Due on Delivery</span>
            <span style={{ color: 'var(--accent)' }}>{formatINR(order.total_amount)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary">
              <PackageCheck size={17} /> View My Orders
            </Link>
            <Link to="/menu" className="btn btn-secondary">
              Order More Food
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

