import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_SHOP_CONFIG } from '../config/shopConfig';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/sampleData';

const STORAGE_KEYS = {
  PRODUCTS: 'mes_products_v1',
  ORDERS: 'mes_orders_v1',
  CART: 'mes_cart_v1',
  WISHLIST: 'mes_wishlist_v1',
  SHOP_CONFIG: 'mes_shop_config_v2',
  ADMIN_AUTH: 'mes_admin_auth_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => readStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS));
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.WISHLIST, []));
  const [shopConfig, setShopConfig] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.SHOP_CONFIG, DEFAULT_SHOP_CONFIG);
    if (
      !saved?.shopName ||
      saved.shopName.includes('[APNI SHOP') ||
      !saved?.address ||
      saved.address.includes('[APNI SHOP')
    ) {
      return DEFAULT_SHOP_CONFIG;
    }
    return saved;
  });

  // Auto-sync if old placeholder state lingers during Vite HMR
  useEffect(() => {
    if (
      shopConfig?.shopName?.includes('[APNI SHOP') ||
      shopConfig?.address?.includes('[APNI SHOP')
    ) {
      setShopConfig(DEFAULT_SHOP_CONFIG);
    }
  }, [shopConfig]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    readStorage(STORAGE_KEYS.ADMIN_AUTH, false)
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from wishlist', 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to wishlist ♥');
      return [...prev, productId];
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHOP_CONFIG, JSON.stringify(shopConfig));
      document.title = `${shopConfig.shopName} — Mobiles & Electronics Store`;
    } catch {}
  }, [shopConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(isAdminAuthenticated));
    } catch {}
  }, [isAdminAuthenticated]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // ---------------- Cart Operations ----------------
  const addToCart = (product, quantity = 1) => {
    if (product.stockStatus === 'Out of Stock') {
      showToast('This product is currently out of stock.', 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity,
        },
      ];
    });
    showToast(`Added "${product.title.slice(0, 34)}..." to cart`);
  };

  const updateCartQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => setCart([]);

  // Hydrate cart items with live product prices/titles
  const hydratedCart = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      return {
        ...entry,
        product,
      };
    })
    .filter(Boolean);

  const cartCount = hydratedCart.reduce((sum, item) => sum + item.quantity, 0);
  const cartMrpTotal = hydratedCart.reduce(
    (sum, item) => sum + item.product.mrp * item.quantity,
    0
  );
  const cartOfferTotal = hydratedCart.reduce(
    (sum, item) => sum + item.product.offerPrice * item.quantity,
    0
  );
  const cartTotalSavings = Math.max(0, cartMrpTotal - cartOfferTotal);

  // ---------------- Order Operations ----------------
  const placeOrder = (checkoutData) => {
    const orderId = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: checkoutData.customerName.trim(),
      customerPhone: checkoutData.customerPhone.trim(),
      customerAddress: checkoutData.customerAddress.trim(),
      deliveryOption: checkoutData.deliveryOption,
      paymentMethod: checkoutData.paymentMethod,
      status: 'Pending',
      items: hydratedCart.map(({ product, quantity }) => ({
        productId: product.id,
        title: product.title,
        condition: product.condition,
        quantity,
        mrp: product.mrp,
        offerPrice: product.offerPrice,
      })),
      totalAmount: cartOfferTotal,
      totalSavings: cartTotalSavings,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`Order ${orderId} placed successfully!`);
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
    );
    showToast(`Order ${orderId} marked as ${newStatus}`);
  };

  // ---------------- Admin Product CRUD ----------------
  const addProduct = (productData) => {
    const newProduct = {
      ...productData,
      id: `prod-${Date.now()}`,
      rating: productData.rating || 4.6,
      reviewsCount: productData.reviewsCount || 1,
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast('New product added to storefront!');
  };

  const updateProduct = (productId, updatedData) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updatedData } : p))
    );
    showToast('Product updated successfully!');
  };

  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
    showToast('Product deleted', 'info');
  };

  const toggleDealOfTheDay = (productId) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, isDealOfTheDay: !p.isDealOfTheDay } : p
      )
    );
  };

  const updateShopConfig = (nextConfig) => {
    setShopConfig((prev) => ({ ...prev, ...nextConfig }));
    showToast('Shop settings saved!');
  };

  const resetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setShopConfig(DEFAULT_SHOP_CONFIG);
    setCart([]);
    showToast('Demo data restored!', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        cart: hydratedCart,
        wishlist,
        toggleWishlist,
        cartCount,
        cartMrpTotal,
        cartOfferTotal,
        cartTotalSavings,
        shopConfig,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        toast,
        showToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleDealOfTheDay,
        updateShopConfig,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
