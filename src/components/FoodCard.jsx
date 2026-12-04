import { Link } from 'react-router-dom';
import { Clock, Eye, Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR, resolveAsset } from '../utils/formatters';
import RatingStars from './RatingStars';
import './FoodCard.css';

export default function FoodCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const { showToast } = useToast();
  const isWishlisted = wishlist.includes(product.id);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, {
      size: product.sizes?.[0]?.label || '',
      spiceLevel: product.spiceLevels?.[0] || '',
      addons: [],
      instructions: '',
    });
    showToast(`${product.name} added to cart`);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    showToast(
      isWishlisted
        ? `Removed ${product.name} from wishlist`
        : `Saved ${product.name} to wishlist`
    );
  };

  return (
    <article className="food-card">
      <div className="food-card-media">
        <Link to={`/food/${product.slug}`} aria-label={`View ${product.name}`}>
          <img
            src={resolveAsset(product.images?.[0])}
            alt={product.name}
            loading="lazy"
          />
        </Link>
        <span className="food-card-category-pill">{product.category}</span>
        <button
          type="button"
          className={`food-card-wishlist ${isWishlisted ? 'active' : ''}`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={handleToggleWishlist}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="food-card-body">
        <div className="food-card-meta-row">
          <span className="veg-badge">
            <span className={`veg-dot ${product.isVeg ? '' : 'nonveg'}`} aria-hidden="true" />
            {product.isVeg ? 'Pure Veg' : 'Non-Veg'}
          </span>
          <span className="prep-time">
            <Clock size={13} />
            {product.prepTimeMins} mins
          </span>
        </div>

        <Link to={`/food/${product.slug}`} className="food-card-title">
          {product.name}
        </Link>

        <p className="food-card-desc">{product.shortDescription}</p>

        <div className="food-card-rating-row">
          <RatingStars rating={product.rating} count={product.reviewCount} size={14} />
        </div>

        <div className="food-card-footer">
          <div className="food-price-group">
            <span className="food-price">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <span className="food-original-price">{formatINR(product.originalPrice)}</span>
            )}
          </div>

          <div className="food-card-actions">
            <Link
              to={`/food/${product.slug}`}
              className="food-details-icon-link"
              title="View Details"
              aria-label={`View details for ${product.name}`}
            >
              <Eye size={16} />
            </Link>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleQuickAdd}
            >
              <ShoppingBag size={14} />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

