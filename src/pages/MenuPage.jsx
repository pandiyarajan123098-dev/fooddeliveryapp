import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import { useCatalog } from '../context/CatalogContext';
import './MenuPage.css';

const ITEMS_PER_PAGE = 8;

export default function MenuPage() {
  const { products, categories } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All Foods';
  const initialSort = searchParams.get('sort') || 'popular';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState(initialSort);
  const [vegOnly, setVegOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All Foods';
    setSelectedCategory(paramCat);
    setCurrentPage(1);
  }, [searchParams]);

  const categoryNames = useMemo(
    () => ['All Foods', ...categories.map((c) => c.name)],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const matchesCat =
        selectedCategory === 'All Foods' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesVeg = !vegOnly || item.isVeg;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      return matchesCat && matchesVeg && matchesSearch;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        break;
    }
    return sorted;
  }, [products, selectedCategory, vegOnly, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleCategoryChange = (catName) => {
    setSelectedCategory(catName);
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (catName === 'All Foods') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', catName);
    }
    setSearchParams(nextParams);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setVegOnly(false);
    setSortBy('popular');
    handleCategoryChange('All Foods');
  };

  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">Chef-Crafted Selection</span>
          <h1 className="section-title">All Foods &amp; Fresh Menu</h1>
          <p className="section-subtitle">
            Search, filter by cuisine, customize portions, and order piping hot dishes delivered to your doorstep.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container">
          <div className="menu-controls">
            <div className="menu-top-row">
              <div className="menu-search-box">
                <Search size={18} />
                <input
                  type="search"
                  className="menu-search-input"
                  placeholder="Search burgers, biryani, pizza, desserts..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Search foods by name"
                />
              </div>

              <div className="menu-filter-actions">
                <button
                  type="button"
                  className={`veg-toggle ${vegOnly ? 'active' : ''}`}
                  onClick={() => {
                    setVegOnly((prev) => !prev);
                    setCurrentPage(1);
                  }}
                  aria-pressed={vegOnly}
                >
                  <span className="veg-dot" aria-hidden="true" />
                  Pure Veg Only
                </button>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <SlidersHorizontal size={16} color="var(--text-secondary)" />
                  <select
                    className="menu-sort-select"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setCurrentPage(1);
                    }}
                    aria-label="Sort dishes"
                  >
                    <option value="popular">Sort: Popularity</option>
                    <option value="rating">Sort: Highest Rated</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="category-tabs" role="tablist" aria-label="Food Categories">
              {categoryNames.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="menu-results-meta">
            <span>
              Showing <strong>{paginatedProducts.length}</strong> of{' '}
              <strong>{filteredProducts.length}</strong> dishes
              {selectedCategory !== 'All Foods' ? ` in ${selectedCategory}` : ''}
            </span>
            {(searchQuery || vegOnly || selectedCategory !== 'All Foods') && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                Clear All Filters
              </button>
            )}
          </div>

          {paginatedProducts.length === 0 ? (
            <div className="empty-state">
              <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>
                No matching dishes found
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                Try another search term or clear your active category/veg filters.
              </p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Show All Foods
              </button>
            </div>
          ) : (
            <div className="food-grid">
              {paginatedProducts.map((product) => (
                <FoodCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Menu pagination">
              <button
                type="button"
                className="page-btn"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`page-btn ${page === safePage ? 'active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                  aria-current={page === safePage ? 'page' : undefined}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}

