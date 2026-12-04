import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Clock,
  HeartHandshake,
  IndianRupee,
  Leaf,
  Truck,
} from 'lucide-react';
import FoodCard from '../components/FoodCard';
import RatingStars from '../components/RatingStars';
import { useCatalog } from '../context/CatalogContext';
import { SPECIAL_OFFERS, TESTIMONIALS } from '../data/foodCatalog';
import { resolveAsset } from '../utils/formatters';
import './HomePage.css';

const WHY_CHOOSE_US = [
  {
    icon: Leaf,
    title: 'Fresh Ingredients',
    text: 'Farm-sourced produce, single-origin spices, and zero artificial colors.',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    text: 'Thermal-sealed insulated bags keep every dish steaming hot in under 30 mins.',
  },
  {
    icon: Award,
    title: 'Quality Food',
    text: '48-hour fermented dough, hand-ground masalas, and chef-tested recipes.',
  },
  {
    icon: IndianRupee,
    title: 'Affordable Prices',
    text: 'Honest menu pricing in ₹ with generous portions and free delivery above ₹499.',
  },
  {
    icon: HeartHandshake,
    title: 'Customer Satisfaction',
    text: 'Rated 4.8★ across 2,400+ local orders with dedicated support.',
  },
];

export default function HomePage() {
  const { products, categories } = useCatalog();

  const featuredFoods = products.filter((p) => p.isFeatured).slice(0, 4);
  const popularFoods = products.filter((p) => p.isPopular).slice(0, 4);
  const latestFoods = products.filter((p) => p.isLatest).slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="animate-fade-up">
            <h1 className="hero-title">
              Handcrafted Flavors, <span>Piping Hot</span> at Your Door.
            </h1>
            <p className="hero-description">
              From smoky smash burgers and wood-fired sourdough pizzas to aromatic Hyderabadi saffron dum biryani — cooked fresh to order and delivered in under 30 minutes.
            </p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-primary btn-lg">
                Order Now <ArrowRight size={18} />
              </Link>
              <Link to="/categories" className="btn btn-secondary btn-lg">
                Explore Menu
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">25 min</div>
                <div className="hero-stat-label">Avg. Delivery Time</div>
              </div>
              <div>
                <div className="hero-stat-value">4.8 ★</div>
                <div className="hero-stat-label">2,400+ Happy Diners</div>
              </div>
              <div>
                <div className="hero-stat-value">100%</div>
                <div className="hero-stat-label">Freshly Cooked to Order</div>
              </div>
            </div>
          </div>

          <div className="hero-visual animate-fade-up">
            <div className="hero-image-frame">
              <img
                src={resolveAsset('/images/hero-feast.jpg')}
                alt="Gourmet double smash cheeseburger and wood-fired Margherita pizza"
              />
            </div>
            <div className="hero-float-card">
              <div className="hero-float-icon">
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Express Kitchen Dispatch</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Free delivery on orders ₹499+ • Code: FRESH20
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Strip */}
      <section className="section" style={{ paddingBottom: 32 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Explore Cuisines</span>
              <h2 className="section-title">Browse by Category</h2>
            </div>
            <Link to="/categories" className="btn btn-ghost">
              View All Categories <ArrowRight size={16} />
            </Link>
          </div>
          <div className="category-strip">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/menu?category=${encodeURIComponent(cat.name)}`}
                className="category-chip-card"
              >
                <img src={resolveAsset(cat.image)} alt={cat.name} loading="lazy" />
                <div className="category-chip-name">{cat.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Foods */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Chef&apos;s Signature Picks</span>
              <h2 className="section-title">Featured Foods</h2>
              <p className="section-subtitle">
                Our highest-rated signature creations loved across the city.
              </p>
            </div>
            <Link to="/menu" className="btn btn-secondary btn-sm">
              See Full Menu <ArrowRight size={15} />
            </Link>
          </div>
          <div className="food-grid">
            {featuredFoods.map((product) => (
              <FoodCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="section section-peach">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Limited-Time Deals</span>
              <h2 className="section-title">Special Offers &amp; Combos</h2>
              <p className="section-subtitle">
                Unlock instant savings on chef combos and family feasts.
              </p>
            </div>
          </div>
          <div className="offers-grid">
            {SPECIAL_OFFERS.map((offer) => (
              <article key={offer.id} className="offer-card">
                <div className="offer-image-wrap">
                  <img src={resolveAsset(offer.image)} alt={offer.title} loading="lazy" />
                  <span className="offer-badge">{offer.badge}</span>
                </div>
                <div className="offer-body">
                  <h3 className="offer-title">{offer.title}</h3>
                  <p className="offer-desc">{offer.description}</p>
                  <div className="offer-footer">
                    <span className="offer-code">Code: {offer.code}</span>
                    <Link
                      to={`/menu?category=${encodeURIComponent(offer.targetCategory)}`}
                      className="btn btn-primary btn-sm"
                    >
                      Order Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Foods */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Crowd Favorites</span>
              <h2 className="section-title">Popular Foods</h2>
              <p className="section-subtitle">
                Most-reordered dishes from Saffron &amp; Flame this week.
              </p>
            </div>
            <Link to="/menu?sort=popular" className="btn btn-ghost">
              Explore Popular <ArrowRight size={16} />
            </Link>
          </div>
          <div className="food-grid">
            {popularFoods.map((product) => (
              <FoodCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Latest Foods */}
      <section className="section section-peach">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Fresh From Our Kitchen</span>
              <h2 className="section-title">Latest Additions</h2>
              <p className="section-subtitle">
                Newly crafted seasonal bowls, sliders, and artisan desserts.
              </p>
            </div>
            <Link to="/menu" className="btn btn-secondary btn-sm">
              View All Dishes <ArrowRight size={15} />
            </Link>
          </div>
          <div className="food-grid">
            {latestFoods.map((product) => (
              <FoodCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section">
        <div className="container">
          <div className="section-header" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <span className="section-eyebrow">Our Promise</span>
              <h2 className="section-title">Why Choose Saffron &amp; Flame</h2>
            </div>
          </div>
          <div className="features-grid">
            {WHY_CHOOSE_US.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="feature-card">
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="feature-title">{feat.title}</h3>
                  <p className="feature-text">{feat.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="section section-peach">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Verified Diner Love</span>
              <h2 className="section-title">What Our Customers Say</h2>
            </div>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <article key={t.id} className="testimonial-card">
                <RatingStars rating={t.rating} size={15} />
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar" aria-hidden="true">
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {t.role} • Ordered {t.dish}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

