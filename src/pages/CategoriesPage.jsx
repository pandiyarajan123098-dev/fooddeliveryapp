import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { resolveAsset } from '../utils/formatters';

export default function CategoriesPage() {
  const { categories, products } = useCatalog();

  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">Curated Cuisines</span>
          <h1 className="section-title">Food Categories</h1>
          <p className="section-subtitle">
            Explore seven culinary kitchens under one roof — from stone-fired Neapolitan pizza to slow-cooked Hyderabadi biryani.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
              gap: 24,
            }}
          >
            {categories.map((cat) => {
              const count = products.filter(
                (p) => p.category.toLowerCase() === cat.name.toLowerCase()
              ).length;

              return (
                <Link
                  key={cat.id}
                  to={`/menu?category=${encodeURIComponent(cat.name)}`}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 240ms ease, box-shadow 240ms ease',
                  }}
                >
                  <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                    <img
                      src={resolveAsset(cat.image)}
                      alt={cat.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                  </div>
                  <div style={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 8,
                      }}
                    >
                      <h2
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '1.3rem',
                          fontWeight: 700,
                        }}
                      >
                        {cat.name}
                      </h2>
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: 'var(--accent)',
                          background: 'var(--bg-peach)',
                          padding: '4px 10px',
                          borderRadius: 999,
                        }}
                      >
                        {count} {count === 1 ? 'Dish' : 'Dishes'}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
                      {cat.description}
                    </p>
                    <span
                      style={{
                        marginTop: 'auto',
                        color: 'var(--accent)',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      Browse {cat.name} <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

