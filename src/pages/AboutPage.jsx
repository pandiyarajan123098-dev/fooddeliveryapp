import { Link } from 'react-router-dom';
import { Award, ChefHat, Clock, ShieldCheck } from 'lucide-react';
import { resolveAsset } from '../utils/formatters';

export default function AboutPage() {
  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">Our Culinary Story</span>
          <h1 className="section-title">Crafted With Real Flame &amp; Honest Ingredients</h1>
          <p className="section-subtitle">
            Founded in Bengaluru in 2022, Saffron &amp; Flame brings restaurant-grade craft cooking straight to your dining table.
          </p>
        </div>
      </section>

      <section className="section">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 40,
            alignItems: 'center',
          }}
        >
          <div>
            <img
              src={resolveAsset('/images/indian-butter-chicken.jpg')}
              alt="Freshly plated Saffron & Flame Butter Chicken and Garlic Naan"
              style={{
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                width: '100%',
                aspectRatio: '4 / 3',
                objectFit: 'cover',
              }}
            />
          </div>
          <div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              Zero Shortcuts. Cooked Fresh When You Order.
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.75 }}>
              Every pizza dough ball ferments slowly for 48 hours. Our biryani handis are sealed fresh in small batches, and our smash burgers hit the cast-iron flat top only after your order arrives at the kitchen pass.
            </p>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.75 }}>
              We partner directly with spice growers in Kerala and dairy cooperatives across Karnataka so every dish balances bold flavor with clean, traceable ingredients.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/menu" className="btn btn-primary">
                Explore Full Menu
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                Contact Our Kitchen
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-peach">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 20,
            }}
          >
            {[
              { icon: ChefHat, title: 'Master Chefs', text: 'Dedicated specialists for Indian, Tandoor, Italian & Wok stations.' },
              { icon: Clock, title: 'Under 30 Mins', text: 'Optimized dispatch routes ensure hot food stays crisp and fresh.' },
              { icon: ShieldCheck, title: 'FSSAI Certified', text: '100% open-hygiene kitchen protocols and tamper-evident packaging.' },
              { icon: Award, title: '4.8★ Rated', text: 'Trusted by thousands of repeat diners across the city.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="feature-card">
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="feature-title">{item.title}</h3>
                  <p className="feature-text">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

