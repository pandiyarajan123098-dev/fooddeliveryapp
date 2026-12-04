import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  buildCartItemKey,
  calculateCartTotals,
  sanitizeText,
  validateQuantity,
} from '../utils/formatters';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'sf_cart_v1';
const WISHLIST_STORAGE_KEY = 'sf_wishlist_v1';
const LOCAL_ORDERS_KEY = 'sf_local_orders_v1';
const COUPON_STORAGE_KEY = 'sf_coupon_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_STORAGE_KEY, []));
  const [couponCode, setCouponCode] = useState(() => readStorage(COUPON_STORAGE_KEY, ''));
  const [localOrders, setLocalOrders] = useState(() => readStorage(LOCAL_ORDERS_KEY, []));
  const [syncingCart, setSyncingCart] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(couponCode));
    } catch {
      // ignore
    }
  }, [couponCode]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(localOrders));
    } catch {
      // ignore
    }
  }, [localOrders]);

  // Sync cart with Supabase when user signs in
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user) return;

    let cancelled = false;
    setSyncingCart(true);

    (async () => {
      try {
        const { data: dbRows, error } = await supabase
          .from('cart_items')
          .select('*, products(*)')
          .eq('user_id', user.id);

        if (cancelled || error) return;

        const mappedDbItems = (dbRows || [])
          .filter((r) => r.products)
          .map((r) => ({
            itemKey: r.item_key,
            productId: r.product_id,
            slug: r.products.slug,
            name: r.products.name,
            image: r.products.images?.[0] || '/images/hero-feast.jpg',
            category: r.products.category_name,
            unitPrice: Number(r.unit_price),
            quantity: r.quantity,
            customizations: r.customizations || {},
          }));

        setItems((prevLocal) => {
          if (mappedDbItems.length === 0 && prevLocal.length > 0) {
            // Push local items to cloud cart
            prevLocal.forEach((item) => {
              supabase.from('cart_items').upsert(
                {
                  user_id: user.id,
                  product_id: item.productId,
                  item_key: item.itemKey,
                  quantity: item.quantity,
                  unit_price: item.unitPrice,
                  customizations: item.customizations || {},
                },
                { onConflict: 'user_id,item_key' }
              );
            });
            return prevLocal;
          }

          if (mappedDbItems.length > 0) {
            const mergedMap = new Map();
            mappedDbItems.forEach((item) => mergedMap.set(item.itemKey, item));
            prevLocal.forEach((item) => {
              if (!mergedMap.has(item.itemKey)) {
                mergedMap.set(item.itemKey, item);
                supabase.from('cart_items').upsert(
                  {
                    user_id: user.id,
                    product_id: item.productId,
                    item_key: item.itemKey,
                    quantity: item.quantity,
                    unit_price: item.unitPrice,
                    customizations: item.customizations || {},
                  },
                  { onConflict: 'user_id,item_key' }
                );
              }
            });
            return Array.from(mergedMap.values());
          }
          return prevLocal;
        });
      } finally {
        if (!cancelled) setSyncingCart(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addToCart = useCallback(
    async (product, quantity = 1, customizations = {}, customUnitPrice = null) => {
      const safeQty = validateQuantity(quantity) ? Number(quantity) : 1;
      const unitPrice = customUnitPrice !== null ? Number(customUnitPrice) : Number(product.price);
      const cleanCustomizations = {
        size: customizations.size || (product.sizes?.[0]?.label ?? ''),
        spiceLevel: customizations.spiceLevel || (product.spiceLevels?.[0] ?? ''),
        addons: Array.isArray(customizations.addons) ? customizations.addons : [],
        instructions: sanitizeText(customizations.instructions || ''),
      };
      const itemKey = buildCartItemKey(product.id, cleanCustomizations);

      let nextQty = safeQty;
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.itemKey === itemKey);
        if (existingIndex >= 0) {
          const updated = [...prev];
          nextQty = Math.min(20, updated[existingIndex].quantity + safeQty);
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: nextQty,
            unitPrice,
          };
          return updated;
        }
        return [
          ...prev,
          {
            itemKey,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images?.[0] || '/images/hero-feast.jpg',
            category: product.category,
            unitPrice,
            quantity: safeQty,
            customizations: cleanCustomizations,
          },
        ];
      });

      if (isSupabaseConfigured && supabase && user) {
        await supabase.from('cart_items').upsert(
          {
            user_id: user.id,
            product_id: product.id,
            item_key: itemKey,
            quantity: nextQty,
            unit_price: unitPrice,
            customizations: cleanCustomizations,
          },
          { onConflict: 'user_id,item_key' }
        );
      }
    },
    [user]
  );

  const updateQuantity = useCallback(
    async (itemKey, newQty) => {
      if (!validateQuantity(newQty)) return;
      const qty = Number(newQty);
      setItems((prev) =>
        prev.map((item) => (item.itemKey === itemKey ? { ...item, quantity: qty } : item))
      );

      if (isSupabaseConfigured && supabase && user) {
        await supabase
          .from('cart_items')
          .update({ quantity: qty })
          .eq('user_id', user.id)
          .eq('item_key', itemKey);
      }
    },
    [user]
  );

  const removeFromCart = useCallback(
    async (itemKey) => {
      setItems((prev) => prev.filter((item) => item.itemKey !== itemKey));

      if (isSupabaseConfigured && supabase && user) {
        await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id)
          .eq('item_key', itemKey);
      }
    },
    [user]
  );

  const clearCart = useCallback(async () => {
    setItems([]);
    setCouponCode('');
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    }
  }, [user]);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const totals = useMemo(
    () => calculateCartTotals(items, couponCode),
    [items, couponCode]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [items]
  );

  const placeOrder = useCallback(
    async ({ customerName, customerPhone, deliveryAddress, landmark, deliveryInstructions, paymentMethod }) => {
      if (items.length === 0) {
        return { error: { message: 'Your cart is empty.' } };
      }

      if (paymentMethod !== 'cod') {
        return {
          error: {
            message:
              'Online payment gateway is not connected in this environment. Please choose Cash on Delivery to place a valid order.',
          },
        };
      }

      // If Supabase is configured & user signed in, use server-validated RPC
      if (isSupabaseConfigured && supabase) {
        if (!user) {
          return {
            error: {
              message: 'Please sign in to your account to place an order in the live database.',
              requiresAuth: true,
            },
          };
        }

        const payloadItems = items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
          customizations: item.customizations || {},
        }));

        const { data, error } = await supabase.rpc('place_validated_order', {
          p_customer_name: sanitizeText(customerName),
          p_customer_phone: sanitizeText(customerPhone),
          p_delivery_address: sanitizeText(deliveryAddress),
          p_landmark: sanitizeText(landmark),
          p_delivery_instructions: sanitizeText(deliveryInstructions),
          p_payment_method: paymentMethod,
          p_coupon_code: couponCode.trim().toUpperCase(),
          p_items: payloadItems,
        });

        if (error) {
          return { error };
        }

        const confirmedOrder = {
          ...data,
          customer_name: sanitizeText(customerName),
          customer_phone: sanitizeText(customerPhone),
          delivery_address: sanitizeText(deliveryAddress),
          landmark: sanitizeText(landmark),
          delivery_instructions: sanitizeText(deliveryInstructions),
          payment_method: paymentMethod,
          items: [...items],
          created_at: new Date().toISOString(),
          source: 'supabase',
        };

        setItems([]);
        setCouponCode('');
        return { data: confirmedOrder, error: null };
      }

      // LocalStorage Cash-on-Delivery order persistence (when Supabase env is not yet configured)
      const orderNumber = `SF-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random()
        .toString(36)
        .slice(2, 7)
        .toUpperCase()}`;

      const newOrder = {
        id: `local-${Date.now()}`,
        order_number: orderNumber,
        customer_name: sanitizeText(customerName),
        customer_phone: sanitizeText(customerPhone),
        delivery_address: sanitizeText(deliveryAddress),
        landmark: sanitizeText(landmark),
        delivery_instructions: sanitizeText(deliveryInstructions),
        payment_method: 'cod',
        payment_status: 'cod_due',
        order_status: 'confirmed',
        subtotal: totals.subtotal,
        delivery_fee: totals.deliveryFee,
        discount_amount: totals.discount,
        tax_amount: totals.tax,
        total_amount: totals.total,
        coupon_code: totals.appliedCoupon?.code || '',
        items: items.map((item) => ({ ...item })),
        created_at: new Date().toISOString(),
        source: 'local',
      };

      setLocalOrders((prev) => [newOrder, ...prev]);
      setItems([]);
      setCouponCode('');
      return { data: newOrder, error: null };
    },
    [items, couponCode, totals, user]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        wishlist,
        couponCode,
        setCouponCode,
        totals,
        localOrders,
        syncingCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

