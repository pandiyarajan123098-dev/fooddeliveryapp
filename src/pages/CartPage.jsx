import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR, resolveAsset } from '../utils/formatters';
import './CartPage.css';

export default function CartPage() {
  const {
    items,
    totals,
    couponCode,
    setCouponCode,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState(couponCode);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponCode(couponInput.trim().toUpperCase());
  };

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container empty-state">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--bg-peach)',
              color: 'var(--accent)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px',
            }}
          >
            <ShoppingBag size={28} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>
            Your Shopping Cart is Empty
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            Add freshly prepared burgers, pizzas, biryani, or desserts from our menu to get started.
          </p>
          <Link to="/menu" className="btn btn-primary btn-lg">
            Explore Menu <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">Review Your Feast</span>
          <h1 className="section-title">Shopping Cart</h1>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container cart-layout">
          <div>
            {totals.freeDeliveryRemaining > 0 ? (
              <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                Add <strong>{formatINR(totals.freeDeliveryRemaining)}</strong> more to unlock{' '}
                <strong>FREE Delivery</strong>!
              </div>
            ) : (
              <div className="alert alert-success" style={{ marginBottom: 16 }}>
                You unlocked <strong>FREE Delivery</strong> on this order!
              </div>
            )}

            <div className="cart-list">
              {items.map((item) => {
                const c = item.customizations || {};
                return (
                  <article key={item.itemKey} className="cart-item-card">
                    <Link to={`/food/${item.slug}`}>
                      <img src={resolveAsset(item.image)} alt={item.name} className="cart-item-img" />
                    </Link>

                    <div>
                      <Link
                        to={`/food/${item.slug}`}
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: '1.08rem',
                        }}
                      >
                        {item.name}
                      </Link>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {formatINR(item.unitPrice)} per item
                      </div>

                      <div className="cart-item-custom">
                        {c.size && <span className="cart-custom-tag">{c.size}</span>}
                        {c.spiceLevel && <span className="cart-custom-tag">Spice: {c.spiceLevel}</span>}
                        {Array.isArray(c.addons) &&
                          c.addons.map((a) => (
                            <span key={a} className="cart-custom-tag">
                              + {a}
                            </span>
                          ))}
                        {c.instructions && (
                          <span className="cart-custom-tag">Note: {c.instructions}</span>
                        )}
                      </div>
                    </div>

                    <div className="cart-item-controls">
                      <div style={{ fontWeight: 800, fontSize: '1.08rem' }}>
                        {formatINR(item.unitPrice * item.quantity)}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="qty-stepper" style={{ height: 34 }}>
                          <button
                            type="button"
                            style={{ width: 32, height: 32 }}
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                            aria-label="Decrease item quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span style={{ fontSize: '0.88rem' }}>{item.quantity}</span>
                          <button
                            type="button"
                            style={{ width: 32, height: 32 }}
                            disabled={item.quantity >= 20}
                            onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                            aria-label="Increase item quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            removeFromCart(item.itemKey);
                            showToast(`Removed ${item.name}`);
                          }}
                          aria-label={`Remove ${item.name} from cart`}
                          style={{ color: 'var(--error)', padding: 6 }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 20,
              }}
            >
              <Link to="/menu" className="btn btn-secondary">
                Continue Shopping
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  clearCart();
                  showToast('Cart cleared');
                }}
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* Summary Card */}
          <aside className="summary-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginBottom: 16 }}>
              Order Summary
            </h2>

            <form
              onSubmit={handleApplyCoupon}
              style={{ display: 'flex', gap: 8, marginBottom: 12 }}
            >
              <div style={{ position: 'relative', flex: 1 }}>
                <Tag
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 11,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (FRESH20)"
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 34px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                    textTransform: 'uppercase',
                    fontSize: '0.88rem',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-secondary btn-sm">
                Apply
              </button>
            </form>

            {totals.couponMessage && (
              <div
                className={`alert ${totals.appliedCoupon ? 'alert-success' : 'alert-error'}`}
                style={{ marginBottom: 14, padding: '8px 12px', fontSize: '0.84rem' }}
              >
                {totals.couponMessage}
              </div>
            )}

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatINR(totals.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery Charge</span>
              <strong>
                {totals.deliveryFee === 0 ? (
                  <span style={{ color: 'var(--success)' }}>FREE</span>
                ) : (
                  formatINR(totals.deliveryFee)
                )}
              </strong>
            </div>
            {totals.discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Promo Discount ({totals.appliedCoupon?.code})</span>
                <strong>−{formatINR(totals.discount)}</strong>
              </div>
            )}
            <div className="summary-row">
              <span>GST &amp; Restaurant Taxes (5%)</span>
              <strong>{formatINR(totals.tax)}</strong>
            </div>

            <div className="summary-total">
              <span>Final Total</span>
              <span>{formatINR(totals.total)}</span>
            </div>

            <Link
              to="/checkout"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 20 }}
            >
              Proceed to Checkout <ArrowRight size={17} />
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}

