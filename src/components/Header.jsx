import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Flame,
  Headphones,
  LayoutGrid,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { CATEGORIES, formatINR } from '../config/shopConfig';
import { useStore } from '../context/StoreContext';
import ShopBrandLogo from './ShopBrandLogo';

const CATEGORY_ICONS = {
  all: LayoutGrid,
  'New Mobiles': Smartphone,
  'Old / Used Mobiles': Sparkles,
  'Mobile Accessories': Headphones,
  'Electronics & Appliances': Tv,
};

export default function Header({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  onSelectCategory,
  onOpenCart,
  onOpenAdmin,
  onSelectProduct,
  onJumpToDeals,
  onGoHome,
}) {
  const { shopConfig, cartCount, products } = useStore();
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const liveMatches =
    searchQuery.trim().length > 0
      ? products
          .filter((p) => {
            const q = searchQuery.toLowerCase();
            const matchesCat =
              selectedCategory === 'all' || p.category === selectedCategory;
            return (
              matchesCat &&
              (p.title.toLowerCase().includes(q) ||
                p.brand.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q))
            );
          })
          .slice(0, 6)
      : [];

  return (
    <header className="sticky top-0 z-40 shadow-md">
      {/* Top Deep Obsidian Header */}
      <div className="bg-[#0B1120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between gap-2 sm:gap-4 py-2.5 sm:py-3">
            {/* Graphic Brand Logo & Shop Name */}
            <button
              onClick={onGoHome}
              className="text-left group shrink-0 hover:scale-[1.02] transition-transform"
              aria-label={shopConfig.shopName}
            >
              <ShopBrandLogo
                shopName={shopConfig.shopName}
                address={shopConfig.address}
                size="md"
              />
            </button>

            {/* Location Pill (Desktop) */}
            <div className="hidden lg:flex items-center gap-1.5 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition-colors max-w-[210px] shrink-0">
              <MapPin className="w-4 h-4 text-[#F97316] shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400 leading-none">Delivering / Pickup at</div>
                <div className="text-xs font-semibold text-white truncate mt-0.5">
                  {shopConfig.address}
                </div>
              </div>
            </div>

            {/* Integrated Smart Search Bar (Desktop & Tablet) */}
            <div ref={searchBoxRef} className="hidden md:block flex-1 max-w-2xl relative">
              <div className="flex items-center bg-white rounded-lg overflow-hidden ring-2 ring-transparent focus-within:ring-[#2563EB] transition-all shadow-sm">
                {/* Category Dropdown */}
                <div className="relative bg-slate-100 border-r border-slate-200 shrink-0">
                  <select
                    aria-label="Filter category"
                    value={selectedCategory}
                    onChange={(e) => onSelectCategory(e.target.value)}
                    className="appearance-none bg-transparent text-slate-700 text-xs font-semibold pl-3 pr-7 py-2.5 focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.shortLabel}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                </div>

                {/* Search Input */}
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search iPhone, Samsung, Used Mobiles, AC, Cooler, Earbuds..."
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />

                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="p-1.5 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSearchFocused(false)}
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2.5 flex items-center justify-center transition-colors shrink-0"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              {/* Instant Live Search Dropdown */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  {liveMatches.length === 0 ? (
                    <div className="p-4 text-sm text-slate-500 text-center">
                      No products found for &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {liveMatches.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            onSelectProduct(item);
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center gap-3 p-2.5 hover:bg-blue-50/70 transition-colors text-left"
                        >
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="w-11 h-11 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-slate-900 truncate">
                              {item.title}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span>{item.category}</span>
                              {item.condition === 'Used' && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold text-[10px]">
                                  USED
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold text-[#0F172A]">
                              {formatINR(item.offerPrice)}
                            </div>
                            <div className="text-[11px] text-slate-400 line-through">
                              {formatINR(item.mrp)}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                onClick={onJumpToDeals}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F97316]/15 hover:bg-[#F97316]/25 text-[#FB923C] text-xs font-bold transition-colors border border-[#F97316]/30"
              >
                <Flame className="w-4 h-4 text-[#F97316]" />
                <span>Deals</span>
              </button>

              <button
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-semibold transition-colors"
                title="Shop Owner Admin Panel"
              >
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span className="hidden sm:inline">Admin</span>
              </button>

              <button
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold transition-colors shadow-sm"
              >
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#F97316] text-white text-[11px] font-extrabold flex items-center justify-center ring-2 ring-[#0F172A]">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden pb-3">
            <div className="flex items-center bg-white rounded-lg overflow-hidden shadow-sm">
              <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mobiles, used phones, AC, earbuds..."
                className="w-full px-2.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-2 text-slate-400"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sleek Pill Category Navigation Strip */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2.5">
            {CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id] || LayoutGrid;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive
                      ? 'bg-[#0B1120] text-white shadow-sm'
                      : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 hover:text-[#0B1120]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{cat.label}</span>
                </button>
              );
            })}

            <button
              onClick={onJumpToDeals}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap bg-[#F97316] hover:bg-[#EA580C] text-white shadow-xs transition-colors shrink-0 ml-auto"
            >
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white" />
              <span>Today&apos;s Deals</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
