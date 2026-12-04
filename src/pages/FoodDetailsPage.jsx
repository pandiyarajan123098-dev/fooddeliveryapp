import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import RatingStars from '../components/RatingStars';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { calculateUnitPrice, formatINR, resolveAsset, sanitizeText, validateQuantity } from '../utils/formatters';
import './FoodDetailsPage.css';

export default function FoodDetailsPage() {
  const { slug } = useParams();
  const { products, getProductBySlug, submitReview } = useCatalog();
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const { user, profile, isAuthenticated, isSupabaseConfigured } = useAuth();
  const { showToast } = useToast();

  const product = getProductBySlug(slug);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedSpice, setSelectedSpice] = useState('');
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [instructions, setInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedBanner, setAddedBanner] = useState(false);
  const [qtyError, setQtyError] = useState('');

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!product) return;
    setSelectedImage(0);
    setSelectedSize(product.sizes?.[0]?.label || '');
    setSelectedSpice(product.spiceLevels?.[0] || '');
    setSelectedAddons([]);
    setInstructions('');
    setQuantity(1);
    setAddedBanner(false);
    setQtyError('');
  }, [product]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    return calculateUnitPrice(
      product.price,
      product.sizes,
      selectedSize,
      product.addons,
      selectedAddons
    );
  }, [product, selectedSize, selectedAddons]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 10 }}>
            Dish Not Found
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
            We couldn&apos;t find the dish you requested. It may have been rotated off today&apos;s menu.
          </p>
          <Link to="/menu" className="btn btn-primary">
            Back to Full Menu
          </Link>
        </div>
      </section>
    );
  }

  const isWishlisted = wishlist.includes(product.id);

  const toggleAddon = (addonName) => {
    setSelectedAddons((prev) =>
      prev.includes(addonName)
        ? prev.filter((name) => name !== addonName)
        : [...prev, addonName]
    );
  };

  const handleQtyChange = (nextVal) => {
    if (!validateQuantity(nextVal)) {
      setQtyError('Quantity must be between 1 and 20.');
      return;
    }
    setQtyError('');
    setQuantity(nextVal);
  };

  const handleAddToCart = () => {
    if (!validateQuantity(quantity)) {
      setQtyError('Please select a valid quantity between 1 and 20.');
      return;
    }
    if (product.sizes?.length > 0 && !selectedSize) {
      setQtyError('Please select a portion size.');
      return;
    }

    addToCart(
      product,
      quantity,
      {
        size: selectedSize,
        spiceLevel: selectedSpice,
        addons: selectedAddons,
        instructions: sanitizeText(instructions),
      },
      unitPrice
    );
    setAddedBanner(true);
    showToast(`${quantity} × ${product.name} added to cart`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      setReviewFeedback({ type: 'error', message: 'Please write at least 5 characters for your review.' });
      return;
    }
    const { error } = await submitReview({
      productId: product.id,
      userId: user?.id,
      reviewerName: profile?.full_name || user?.email?.split('@')[0] || 'Guest',
      rating: reviewRating,
      comment: reviewComment,
    });
    if (error) {
      setReviewFeedback({ type: 'error', message: error.message });
    } else {
      setReviewFeedback({ type: 'success', message: 'Thank you! Your review has been published.' });
      setReviewComment('');
    }
  };

  return (
    <div>
      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container">
          <div style={{ marginBottom: 20 }}>
            <Link to="/menu" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
              <ArrowLeft size={16} /> Back to Menu
            </Link>
          </div>

          <div className="details-layout">
            {/* Gallery */}
            <div className="details-gallery">
              <div className="details-main-img">
                <img
                  src={resolveAsset(product.images?.[selectedImage] || product.images?.[0])}
                  alt={`${product.name} view ${selectedImage + 1}`}
                />
              </div>
              {product.images?.length > 1 && (
                <div className="details-thumbs">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      className={`details-thumb-btn ${selectedImage === idx ? 'active' : ''}`}
                      onClick={() => setSelectedImage(idx)}
                      aria-label={`View thumbnail ${idx + 1}`}
                    >
                      <img src={resolveAsset(img)} alt={`${product.name} thumbnail ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info & Customizations */}
            <div className="details-info-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                  {product.category}
                </span>
                <span className="veg-badge">
                  <span className={`veg-dot ${product.isVeg ? '' : 'nonveg'}`} aria-hidden="true" />
                  {product.isVeg ? 'Pure Veg' : 'Non-Veg'}
                </span>
                <span className="prep-time">
                  <Clock size={14} /> Prep: {product.prepTimeMins} mins
                </span>
              </div>

              <h1 className="details-title">{product.name}</h1>
              <RatingStars rating={product.rating} count={product.reviewCount} size={16} />

              <div className="details-price-row">
                <span className="details-price">{formatINR(unitPrice * quantity)}</span>
                {quantity > 1 && (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    ({formatINR(unitPrice)} each)
                  </span>
                )}
                {product.originalPrice && (
                  <span className="food-original-price" style={{ fontSize: '1rem' }}>
                    {formatINR(product.originalPrice)}
                  </span>
                )}
              </div>

              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {product.description}
              </p>

              {/* Size Options */}
              {product.sizes?.length > 0 && (
                <div className="option-group">
                  <span className="option-label">Choose Portion / Size</span>
                  <div className="option-pills">
                    {product.sizes.map((size) => (
                      <button
                        key={size.label}
                        type="button"
                        className={`option-pill ${selectedSize === size.label ? 'active' : ''}`}
                        onClick={() => setSelectedSize(size.label)}
                      >
                        {size.label}
                        {size.extraPrice > 0 ? ` (+${formatINR(size.extraPrice)})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Spice Level */}
              {product.spiceLevels?.length > 0 && (
                <div className="option-group">
                  <span className="option-label">Spice / Taste Preference</span>
                  <div className="option-pills">
                    {product.spiceLevels.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`option-pill ${selectedSpice === lvl ? 'active' : ''}`}
                        onClick={() => setSelectedSpice(lvl)}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add-ons */}
              {product.addons?.length > 0 && (
                <div className="option-group">
                  <span className="option-label">Extra Toppings &amp; Add-ons</span>
                  {product.addons.map((addon) => {
                    const checked = selectedAddons.includes(addon.name);
                    return (
                      <label key={addon.name} className={`addon-row ${checked ? 'checked' : ''}`}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.name)}
                          />
                          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{addon.name}</span>
                        </span>
                        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent)' }}>
                          +{formatINR(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Special Instructions */}
              <div className="option-group">
                <label htmlFor="dish-instructions" className="option-label">
                  Special Kitchen Instructions (Optional)
                </label>
                <textarea
                  id="dish-instructions"
                  rows={2}
                  maxLength={180}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Less oil, no onions, extra mint chutney on the side"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                    resize: 'vertical',
                  }}
                />
              </div>

              {qtyError && (
                <div className="alert alert-error" style={{ marginTop: 14 }}>
                  {qtyError}
                </div>
              )}

              {addedBanner && (
                <div className="alert alert-success" style={{ marginTop: 14, alignItems: 'center' }}>
                  <CheckCircle2 size={18} />
                  <span>
                    Added to cart!{' '}
                    <Link to="/cart" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                      View Cart &amp; Checkout
                    </Link>
                  </span>
                </div>
              )}

              <div className="details-buy-row">
                <div className="qty-stepper" aria-label="Quantity selector">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => handleQtyChange(quantity - 1)}
                  >
                    <Minus size={16} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= 20}
                    onClick={() => handleQtyChange(quantity + 1)}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  style={{ flex: 1 }}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={18} /> Add to Cart • {formatINR(unitPrice * quantity)}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  onClick={() => {
                    toggleWishlist(product.id);
                    showToast(
                      isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist'
                    );
                  }}
                >
                  <Heart
                    size={18}
                    color={isWishlisted ? 'var(--accent)' : 'currentColor'}
                    fill={isWishlisted ? 'var(--accent)' : 'none'}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Customer Reviews */}
          <div style={{ marginTop: 56 }}>
            <h2 className="section-title" style={{ marginBottom: 20 }}>
              Customer Ratings &amp; Reviews
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: 20,
              }}
            >
              {(product.reviews || []).length === 0 ? (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: 20,
                    color: 'var(--text-secondary)',
                  }}
                >
                  No written reviews yet for this dish. Be the first after trying it!
                </div>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="testimonial-card">
                    <RatingStars rating={rev.rating} size={14} />
                    <p className="testimonial-quote">&ldquo;{rev.comment}&rdquo;</p>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                      {rev.reviewerName}{' '}
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        • {rev.createdAt}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {isSupabaseConfigured && isAuthenticated && (
              <form
                onSubmit={handleReviewSubmit}
                style={{
                  marginTop: 24,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: 20,
                  maxWidth: 540,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Leave a Verified Review</h3>
                {reviewFeedback.message && (
                  <div
                    className={`alert ${
                      reviewFeedback.type === 'error' ? 'alert-error' : 'alert-success'
                    }`}
                  >
                    {reviewFeedback.message}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <label htmlFor="rev-rating" style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                    Rating:
                  </label>
                  <select
                    id="rev-rating"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="menu-sort-select"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how it tasted..."
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-medium)',
                  }}
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Submit Review
                </button>
              </form>
            )}
          </div>

          {/* Related Foods */}
          <div style={{ marginTop: 64 }}>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Pairs Well With</span>
                <h2 className="section-title">Related Food Items</h2>
              </div>
              <Link to="/menu" className="btn btn-ghost">
                Browse All
              </Link>
            </div>
            <div className="food-grid">
              {relatedProducts.map((rel) => (
                <FoodCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

