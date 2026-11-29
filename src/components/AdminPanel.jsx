import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Edit3,
  Flame,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ADMIN_CREDENTIALS,
  buildWhatsAppUrl,
  calculateDiscountPercent,
  CATEGORIES,
  formatINR,
} from '../config/shopConfig';
import { useStore } from '../context/StoreContext';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Delivered', 'Cancelled'];

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-red-100 text-red-700 border-red-200',
};

const EMPTY_PRODUCT_FORM = {
  title: '',
  brand: '',
  category: 'New Mobiles',
  condition: 'New',
  mrp: '',
  offerPrice: '',
  stockStatus: 'In Stock',
  isDealOfTheDay: false,
  warranty: '1 Year Brand Warranty',
  images: [],
  imageUrlInput: '',
  highlightsText: '',
  specsText: '',
  conditionGrade: 'Mint',
  batteryHealth: '90% Health • 8 Months Old',
  boxAvailable: true,
  billAvailable: true,
  shopWarranty: '3 Months Shop Warranty',
};

/**
 * Compress uploaded image file to keep multi-photo uploads fast & LocalStorage-safe
 */
function compressImageFile(file, maxDim = 900, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export default function AdminPanel({ onBackToStore }) {
  const {
    products,
    orders,
    shopConfig,
    isAdminAuthenticated,
    setIsAdminAuthenticated,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleDealOfTheDay,
    updateOrderStatus,
    updateShopConfig,
    resetDemoData,
  } = useStore();

  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState('overview'); // overview | products | orders | settings
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Product Form Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);

  // Shop Settings Form
  const [settingsForm, setSettingsForm] = useState(shopConfig);

  const handleLogin = (e) => {
    e.preventDefault();
    if (
      username.trim() === ADMIN_CREDENTIALS.username &&
      password === ADMIN_CREDENTIALS.password
    ) {
      setIsAdminAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid username or password. Use admin / admin123');
    }
  };

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const todaysDeals = products.filter((p) => p.isDealOfTheDay).length;
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    return { totalProducts, totalOrders, pendingOrders, todaysDeals, totalRevenue };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (q) {
        return `${p.title} ${p.brand} ${p.category} ${p.condition}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, productSearch, productCatFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  // Open Add / Edit Modal
  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT_FORM);
    setFormOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    const specsLines = product.specs
      ? Object.entries(product.specs)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n')
      : '';
    setForm({
      title: product.title || '',
      brand: product.brand || '',
      category: product.category || 'New Mobiles',
      condition: product.condition || 'New',
      mrp: String(product.mrp || ''),
      offerPrice: String(product.offerPrice || ''),
      stockStatus: product.stockStatus || 'In Stock',
      isDealOfTheDay: Boolean(product.isDealOfTheDay),
      warranty: product.warranty || '',
      images: Array.isArray(product.images) ? [...product.images] : [],
      imageUrlInput: '',
      highlightsText: (product.highlights || []).join(', '),
      specsText: specsLines,
      conditionGrade: product.usedDetails?.conditionGrade || 'Mint',
      batteryHealth: product.usedDetails?.batteryHealth || '90% Health • 8 Months Old',
      boxAvailable: product.usedDetails?.boxAvailable ?? true,
      billAvailable: product.usedDetails?.billAvailable ?? true,
      shopWarranty: product.usedDetails?.shopWarranty || '3 Months Shop Warranty',
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const compressedList = await Promise.all(files.map((file) => compressImageFile(file)));
    const validImages = compressedList.filter(Boolean);
    if (validImages.length > 0) {
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...validImages],
      }));
    }
    // Reset input so same files can be selected again if needed
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const url = form.imageUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, url],
      imageUrlInput: '',
    }));
  };

  const handleRemoveImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSetMainImage = (indexToPromote) => {
    setForm((prev) => {
      if (indexToPromote <= 0 || indexToPromote >= prev.images.length) return prev;
      const next = [...prev.images];
      const [selected] = next.splice(indexToPromote, 1);
      next.unshift(selected);
      return { ...prev, images: next };
    });
  };

  const handleProductSubmit = (e) => {
    e.preventDefault();
    const mrpNum = Number(form.mrp) || 0;
    const offerNum = Number(form.offerPrice) || mrpNum;

    const pendingUrl = form.imageUrlInput.trim();
    const collectedImages = [...form.images, ...(pendingUrl ? [pendingUrl] : [])].filter(Boolean);
    const images =
      collectedImages.length > 0
        ? collectedImages
        : [
            'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
          ];

    const highlights = form.highlightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const specs = {};
    form.specsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          specs[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      });

    const isUsed = form.condition === 'Used' || form.category === 'Old / Used Mobiles';
    const payload = {
      title: form.title.trim(),
      brand: form.brand.trim() || 'Generic',
      category: form.category,
      condition: isUsed ? 'Used' : 'New',
      mrp: mrpNum,
      offerPrice: offerNum,
      stockStatus: form.stockStatus,
      isDealOfTheDay: form.isDealOfTheDay,
      warranty: isUsed ? form.shopWarranty : form.warranty.trim() || '1 Year Brand Warranty',
      images,
      highlights,
      specs,
      usedDetails: isUsed
        ? {
            conditionGrade: form.conditionGrade,
            batteryHealth: form.batteryHealth.trim(),
            boxAvailable: form.boxAvailable,
            billAvailable: form.billAvailable,
            shopWarranty: form.shopWarranty.trim(),
          }
        : null,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setFormOpen(false);
  };

  const previewDiscount = calculateDiscountPercent(form.mrp, form.offerPrice);
  const previewSavings = Math.max(0, (Number(form.mrp) || 0) - (Number(form.offerPrice) || 0));

  /* ================= ADMIN LOGIN SCREEN ================= */
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] p-6 text-white">
            <button
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs text-blue-200 hover:text-white mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Storefront
            </button>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#2563EB] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold">Shop Owner Login</h1>
                <p className="text-xs text-blue-200 truncate max-w-[260px]">
                  {shopConfig.shopName}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-md transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Sign In to Admin Panel</span>
            </button>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 text-center">
              Demo Credentials: <span className="font-mono font-bold text-[#0F172A]">admin</span>{' '}
              /{' '}
              <span className="font-mono font-bold text-[#0F172A]">admin123</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  /* ================= AUTHENTICATED ADMIN DASHBOARD ================= */
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-[#0F172A] text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-base truncate">
                Admin Dashboard
              </div>
              <div className="text-[11px] text-blue-300 truncate">{shopConfig.shopName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">View Storefront</span>
            </button>
            <button
              onClick={() => setIsAdminAuthenticated(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-bold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="bg-[#1E293B] border-t border-slate-700/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'products', label: `Products (${products.length})`, icon: Package },
              {
                id: 'orders',
                label: `Orders (${orders.length})`,
                icon: ShoppingBag,
                badge: stats.pendingOrders,
              },
              { id: 'settings', label: 'Shop Settings', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#F97316] text-white'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#F97316] text-white text-[10px] font-extrabold">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {/* ================= OVERVIEW TAB ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              {[
                {
                  label: 'Total Products',
                  value: stats.totalProducts,
                  icon: Package,
                  color: 'bg-blue-50 text-[#2563EB]',
                },
                {
                  label: 'Total Orders',
                  value: stats.totalOrders,
                  icon: ShoppingBag,
                  color: 'bg-indigo-50 text-indigo-600',
                },
                {
                  label: 'Pending Orders',
                  value: stats.pendingOrders,
                  icon: Clock,
                  color: 'bg-amber-50 text-amber-600',
                },
                {
                  label: "Today's Deals",
                  value: stats.todaysDeals,
                  icon: Flame,
                  color: 'bg-orange-50 text-[#F97316]',
                },
                {
                  label: 'Order Revenue',
                  value: formatINR(stats.totalRevenue),
                  icon: IndianRupee,
                  color: 'bg-emerald-50 text-emerald-600',
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-2 text-2xl font-extrabold text-[#0F172A]">
                      {kpi.value}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions + Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h3 className="font-extrabold text-base text-[#0F172A]">Quick Actions</h3>
                <button
                  onClick={() => {
                    setActiveTab('products');
                    openAddModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add New Product
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-bold text-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Manage Incoming Orders
                </button>
                <button
                  onClick={() => {
                    setSettingsForm(shopConfig);
                    setActiveTab('settings');
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-bold text-sm"
                >
                  <Settings className="w-4 h-4" />
                  Edit Shop Name / WhatsApp
                </button>
              </div>

              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-extrabold text-base text-[#0F172A]">Recent Orders</h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-[#2563EB] hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {orders.slice(0, 4).map((order) => (
                    <div
                      key={order.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <div className="font-bold text-[#0F172A]">
                          {order.customerName}{' '}
                          <span className="font-mono text-xs text-slate-500">({order.id})</span>
                        </div>
                        <div className="text-xs text-slate-500">
                          {order.items.length} item(s) • {order.deliveryOption} •{' '}
                          {order.paymentMethod}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-[#0F172A]">
                          {formatINR(order.totalAmount)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            STATUS_BADGE[order.status] || 'bg-slate-100'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PRODUCTS TAB ================= */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products by title or brand..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <select
                  value={productCatFilter}
                  onChange={(e) => setProductCatFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-extrabold">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category / Tag</th>
                      <th className="px-4 py-3">Pricing</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3 text-center">Deal of the Day</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((product) => {
                      const disc = calculateDiscountPercent(product.mrp, product.offerPrice);
                      return (
                        <tr key={product.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3 max-w-xs">
                              <img
                                src={product.images?.[0]}
                                alt={product.title}
                                className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-[#0F172A] truncate">
                                  {product.title}
                                </div>
                                <div className="text-xs text-slate-500">{product.brand}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs font-semibold text-slate-700">
                              {product.category}
                            </div>
                            <span
                              className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                product.condition === 'Used'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-50 text-[#2563EB]'
                              }`}
                            >
                              {product.condition === 'Used'
                                ? `USED • ${product.usedDetails?.conditionGrade || 'Good'}`
                                : 'NEW'}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-extrabold text-[#0F172A]">
                              {formatINR(product.offerPrice)}
                            </div>
                            <div className="text-xs text-slate-400">
                              <span className="line-through">{formatINR(product.mrp)}</span>
                              {disc > 0 && (
                                <span className="ml-1.5 text-[#EF4444] font-bold">
                                  {disc}% OFF
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                product.stockStatus === 'In Stock'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : product.stockStatus === 'Limited Stock'
                                  ? 'bg-orange-50 text-[#F97316]'
                                  : 'bg-red-50 text-red-600'
                              }`}
                            >
                              {product.stockStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleDealOfTheDay(product.id)}
                              aria-label="Toggle Deal of the Day"
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                product.isDealOfTheDay ? 'bg-[#F97316]' : 'bg-slate-300'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${
                                  product.isDealOfTheDay ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => openEditModal(product)}
                                className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563EB]"
                                title="Edit Product"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(`Delete "${product.title}"?`)) {
                                    deleteProduct(product.id);
                                  }
                                }}
                                className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= ORDERS TAB ================= */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {['All', ...ORDER_STATUSES].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    orderStatusFilter === st
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
                No orders found in this status.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-extrabold text-sm text-[#2563EB]">
                            {order.id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                              STATUS_BADGE[order.status] || 'bg-slate-100'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(order.createdAt).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-[#0F172A]">
                          {order.customerName} •{' '}
                          <span className="text-slate-600 font-semibold">
                            {order.customerPhone}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          📍 {order.customerAddress} | 🚚 {order.deliveryOption} | 💳{' '}
                          {order.paymentMethod}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={buildWhatsAppUrl(
                            order.customerPhone,
                            `Hello ${order.customerName}, update on your order ${order.id} from ${shopConfig.shopName}: Status is now ${order.status}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>

                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold text-[#0F172A] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              Set: {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Items list */}
                    <div className="space-y-1.5 text-xs sm:text-sm">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${order.id}-${idx}`}
                          className="flex justify-between gap-2 text-slate-700"
                        >
                          <span>
                            {item.title}{' '}
                            <span className="text-xs font-bold text-slate-500">
                              ({item.condition}) × {item.quantity}
                            </span>
                          </span>
                          <span className="font-bold text-[#0F172A] shrink-0">
                            {formatINR(item.offerPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
                      <span className="text-xs text-emerald-600 font-bold">
                        Customer Savings: {formatINR(order.totalSavings || 0)}
                      </span>
                      <span className="font-extrabold text-base text-[#0F172A]">
                        Total: {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= SHOP SETTINGS TAB ================= */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">Shop Details &amp; WhatsApp</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Update your Shop Name, WhatsApp Order Number, and Address. Changes apply instantly
                across the storefront.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateShopConfig(settingsForm);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Shop Name</label>
                <input
                  type="text"
                  value={settingsForm.shopName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, shopName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp Order Number (with 91 country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Shop Address / Location
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Store Hours</label>
                <input
                  type="text"
                  value={settingsForm.storeHours}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, storeHours: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm"
                >
                  Save Shop Details
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Restore all demo products, orders, and default settings?')) {
                      resetDemoData();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Demo Data
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* ================= ADD / EDIT PRODUCT MODAL ================= */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <h3 className="font-extrabold text-base">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Apple iPhone 15 (128GB, Black)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="Apple, Samsung, Voltas, boAt..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setForm({
                        ...form,
                        category: cat,
                        condition: cat === 'Old / Used Mobiles' ? 'Used' : form.condition,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Condition Tag
                  </label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="New">New</option>
                    <option value="Used">Used / Second-Hand</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock Status
                  </label>
                  <select
                    value={form.stockStatus}
                    onChange={(e) => setForm({ ...form, stockStatus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Limited Stock">Limited Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                {/* Pricing + Auto Discount Calculator */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    placeholder="e.g. 79900"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Discounted / Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.offerPrice}
                    onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
                    placeholder="e.g. 64999"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              {/* Auto-Calculated Discount Preview */}
              {(Number(form.mrp) > 0 || Number(form.offerPrice) > 0) && (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  <span>Auto-Calculated Discount: {previewDiscount}% OFF</span>
                  <span>Customer Saves: {formatINR(previewSavings)}</span>
                </div>
              )}

              {/* Used Mobile Specific Details */}
              {(form.condition === 'Used' || form.category === 'Old / Used Mobiles') && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                    Used / Second-Hand Mobile Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Condition Grade
                      </label>
                      <select
                        value={form.conditionGrade}
                        onChange={(e) => setForm({ ...form, conditionGrade: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm"
                      >
                        <option value="Mint">Mint (Like New)</option>
                        <option value="Good">Good (Minor Marks)</option>
                        <option value="Fair">Fair (Visible Usage)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Battery Health / Age
                      </label>
                      <input
                        type="text"
                        value={form.batteryHealth}
                        onChange={(e) => setForm({ ...form, batteryHealth: e.target.value })}
                        placeholder="e.g. 89% Health • 10 Months Old"
                        className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Shop Warranty
                      </label>
                      <input
                        type="text"
                        value={form.shopWarranty}
                        onChange={(e) => setForm({ ...form, shopWarranty: e.target.value })}
                        placeholder="e.g. 3 Months Shop Warranty"
                        className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-4 pt-4">
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.boxAvailable}
                          onChange={(e) => setForm({ ...form, boxAvailable: e.target.checked })}
                          className="accent-[#2563EB]"
                        />
                        Box Available
                      </label>
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.billAvailable}
                          onChange={(e) => setForm({ ...form, billAvailable: e.target.checked })}
                          className="accent-[#2563EB]"
                        />
                        Bill Available
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Multi-Photo Upload & URL Gallery Manager */}
              <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-extrabold text-[#0F172A]">
                      Product Photos ({form.images.length} added)
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Ek saath ek ya usse adhik photo select karke upload kar sakte hain (Front, Back, Box, Bill)
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer shadow-xs transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>+ Upload Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Add via URL */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.imageUrlInput}
                    onChange={(e) => setForm({ ...form, imageUrlInput: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    placeholder="Ya yahan Image URL paste karein (https://...)"
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold shrink-0"
                  >
                    Add URL
                  </button>
                </div>

                {/* Uploaded Photos Preview Grid */}
                {form.images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                    {form.images.map((imgSrc, idx) => (
                      <div
                        key={`${idx}-${imgSrc.slice(0, 24)}`}
                        className={`relative group rounded-xl overflow-hidden border-2 bg-white aspect-square ${
                          idx === 0 ? 'border-[#2563EB]' : 'border-slate-200'
                        }`}
                      >
                        <img
                          src={imgSrc}
                          alt={`Product ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {idx === 0 ? (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2563EB] text-white text-[9px] font-extrabold shadow">
                            MAIN
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetMainImage(idx)}
                            className="absolute bottom-1.5 left-1.5 right-1.5 py-1 rounded-lg bg-[#0F172A]/85 hover:bg-[#2563EB] text-white text-[10px] font-bold transition-colors"
                          >
                            Set Main
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label="Remove photo"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Highlights & Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Key Highlights (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.highlightsText}
                    onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                    placeholder="8GB/128GB, 50MP OIS, 5000mAh"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Warranty</label>
                  <input
                    type="text"
                    value={form.warranty}
                    onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                    placeholder="1 Year Brand Warranty"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Specifications (one per line as &ldquo;Key: Value&rdquo;)
                </label>
                <textarea
                  rows={3}
                  value={form.specsText}
                  onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                  placeholder={'RAM / Storage: 8GB / 128GB\nDisplay: 6.7" 120Hz AMOLED\nBattery: 5000mAh'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>

              {/* Deal of the Day Switch */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-orange-50 border border-orange-200 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#F97316]" />
                  <div>
                    <div className="text-xs font-extrabold text-[#0F172A]">
                      Feature in &ldquo;Deals of the Day&rdquo;
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Show this product in the countdown deals banner on the homepage
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.isDealOfTheDay}
                  onChange={(e) => setForm({ ...form, isDealOfTheDay: e.target.checked })}
                  className="w-5 h-5 accent-[#F97316]"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-extrabold shadow-sm"
                >
                  {editingId ? 'Save Changes' : 'Add Product to Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
