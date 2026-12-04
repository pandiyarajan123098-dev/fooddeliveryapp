import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { FOOD_CATEGORIES, SAMPLE_PRODUCTS } from '../data/foodCatalog';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const CatalogContext = createContext(null);

function normalizeDbProduct(row, reviewsByProduct = {}) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    description: row.description,
    category: row.category_name,
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : null,
    images: Array.isArray(row.images) && row.images.length > 0 ? row.images : ['/images/hero-feast.jpg'],
    rating: Number(row.rating || 4.5),
    reviewCount: Number(row.review_count || 0),
    popularity: Number(row.review_count || 50) + (row.is_popular ? 40 : 0),
    prepTimeMins: Number(row.prep_time_mins || 20),
    isFeatured: Boolean(row.is_featured),
    isPopular: Boolean(row.is_popular),
    isLatest: Boolean(row.is_latest),
    isAvailable: Boolean(row.is_available),
    isVeg: Boolean(row.is_veg),
    spiceLevels: Array.isArray(row.spice_levels) ? row.spice_levels : ['Mild', 'Medium', 'Hot'],
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    addons: Array.isArray(row.addons) ? row.addons : [],
    reviews: reviewsByProduct[row.id] || [],
  };
}

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [categories, setCategories] = useState(FOOD_CATEGORIES);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [dataSource, setDataSource] = useState('catalog');

  const fetchCatalog = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setProducts(SAMPLE_PRODUCTS);
      setCategories(FOOD_CATEGORIES);
      setDataSource('catalog');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [{ data: catRows, error: catErr }, { data: prodRows, error: prodErr }, { data: revRows }] =
        await Promise.all([
          supabase.from('categories').select('*').order('display_order', { ascending: true }),
          supabase.from('products').select('*').eq('is_available', true),
          supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        ]);

      if (!catErr && Array.isArray(catRows) && catRows.length > 0) {
        setCategories(
          catRows.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description,
            image: c.image_url,
          }))
        );
      }

      if (!prodErr && Array.isArray(prodRows) && prodRows.length > 0) {
        const revMap = {};
        if (Array.isArray(revRows)) {
          revRows.forEach((r) => {
            if (!revMap[r.product_id]) revMap[r.product_id] = [];
            revMap[r.product_id].push({
              id: r.id,
              reviewerName: r.reviewer_name,
              rating: r.rating,
              comment: r.comment,
              createdAt: r.created_at?.slice(0, 10) || '',
            });
          });
        }
        setProducts(prodRows.map((row) => normalizeDbProduct(row, revMap)));
        setDataSource('supabase');
      } else {
        setProducts(SAMPLE_PRODUCTS);
        setDataSource('catalog');
      }
    } catch {
      setProducts(SAMPLE_PRODUCTS);
      setCategories(FOOD_CATEGORIES);
      setDataSource('catalog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const getProductBySlug = useCallback(
    (slug) => products.find((p) => p.slug === slug || p.id === slug),
    [products]
  );

  const submitReview = useCallback(
    async ({ productId, userId, reviewerName, rating, comment }) => {
      if (!isSupabaseConfigured || !supabase || !userId) {
        return {
          error: {
            message: 'Sign in with a connected Supabase account to submit verified dish reviews.',
          },
        };
      }

      const { data, error } = await supabase
        .from('reviews')
        .upsert(
          {
            product_id: productId,
            user_id: userId,
            reviewer_name: reviewerName,
            rating: Number(rating),
            comment: comment.trim(),
          },
          { onConflict: 'product_id,user_id' }
        )
        .select()
        .single();

      if (!error && data) {
        await fetchCatalog();
      }
      return { data, error };
    },
    [fetchCatalog]
  );

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        loading,
        dataSource,
        refreshCatalog: fetchCatalog,
        getProductBySlug,
        submitReview,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}

