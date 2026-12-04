import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabaseClient';
import { formatINR } from '../utils/formatters';

export default function OrdersPage() {
  const { user, isAuthenticated, isSupabaseConfigured } = useAuth();
  const { localOrders } = useCart();

  const [dbOrders, setDbOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user) return;

    let cancelled = false;
    setLoading(true);
    setErrorMsg('');

    supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setErrorMsg(error.message);
        } else {
          setDbOrders(data || []);
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isSupabaseConfigured, user]);

  const ordersToDisplay = isSupabaseConfigured ? dbOrders : localOrders;

  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">Track Your Meals</span>
          <h1 className="section-title">My Orders &amp; Order History</h1>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container" style={{ maxWidth: 880 }}>
          {isSupabaseConfigured && !isAuthenticated && (
            <div className="empty-state">
              <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 10 }}>
                Sign In to View Your Orders
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                Your order history is securely stored in Supabase and protected by Row Level Security.
              </p>
              <Link to="/account" className="btn btn-primary">
                Login / Register
              </Link>
            </div>
          )}

          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

          {loading ? (
            <div className="empty-state">Loading your orders...</div>
          ) : (
            (!isSupabaseConfigured || isAuthenticated) &&
            (ordersToDisplay.length === 0 ? (
              <div className="empty-state">
                <Package size={36} color="var(--accent)" style={{ margin: '0 auto 12px' }} />
                <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>
                  No Orders Placed Yet
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                  Once you place a food order, it will appear right here with live status updates.
                </p>
                <Link to="/menu" className="btn btn-primary">
                  Order Your First Meal
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {ordersToDisplay.map((order) => {
                  const itemsList = order.order_items || order.items || [];
                  return (
                    <article
                      key={order.id}
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-lg)',
                        padding: 22,
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                          paddingBottom: 14,
                          borderBottom: '1px solid var(--border-light)',
                          marginBottom: 14,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                            Order #{order.order_number}
                          </div>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              fontSize: '0.82rem',
                              color: 'var(--text-muted)',
                            }}
                          >
                            <Clock size={13} />
                            {new Date(order.created_at).toLocaleString('en-IN')}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span
                            style={{
                              padding: '5px 12px',
                              borderRadius: 999,
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              background: 'var(--success-bg)',
                              color: 'var(--success)',
                            }}
                          >
                            {order.order_status}
                          </span>
                          <strong style={{ fontSize: '1.15rem', color: 'var(--accent)' }}>
                            {formatINR(order.total_amount)}
                          </strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                        {itemsList.map((item, idx) => (
                          <div
                            key={item.id || item.itemKey || idx}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '0.92rem',
                            }}
                          >
                            <span>
                              <strong>{item.quantity}×</strong>{' '}
                              {item.product_name || item.name}
                            </span>
                            <span>
                              {formatINR(
                                item.line_total ?? item.unitPrice * item.quantity
                              )}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 8,
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          background: 'var(--bg-peach-soft)',
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        <MapPin size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>
                          <strong>Delivering to:</strong> {order.delivery_address}
                          {order.landmark ? ` (Near ${order.landmark})` : ''}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

