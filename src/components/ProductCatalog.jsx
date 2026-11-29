import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CATEGORIES, calculateDiscountPercent } from '../config/shopConfig';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-2000', label: 'Under ₹2,000', min: 0, max: 2000 },
  { id: '2000-15000', label: '₹2,000 – ₹15,000', min: 2000, max: 15000 },
  { id: '15000-40000', label: '₹15,000 – ₹40,000', min: 15000, max: 40000 },
  { id: '40000-plus', label: '₹40,000 & Above', min: 40000, max: Infinity },
];

export default function ProductCatalog({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onSelectProduct,
}) {
  const { products } = useStore();
  const [conditionFilter, setConditionFilter] = useState('All');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [priceRangeId, setPriceRangeId] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const availableBrands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setConditionFilter('All');
    setSelectedBrands([]);
    setPriceRangeId('all');
    setSortBy('featured');
    setSearchQuery('');
  };

  const filteredProducts = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (conditionFilter !== 'All' && p.condition !== conditionFilter) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (p.offerPrice < range.min || p.offerPrice > range.max) return false;
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.category} ${p.condition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.offerPrice - b.offerPrice);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.offerPrice - a.offerPrice);
    } else if (sortBy === 'discount') {
      sorted.sort(
        (a, b) =>
          calculateDiscountPercent(b.mrp, b.offerPrice) -
          calculateDiscountPercent(a.mrp, a.offerPrice)
      );
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return sorted;
  }, [products, selectedCategory, conditionFilter, selectedBrands, priceRangeId, sortBy, searchQuery]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (conditionFilter !== 'All' ? 1 : 0) +
    selectedBrands.length +
    (priceRangeId !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const FilterPanelContent = (
    <div className="space-y-5">
      {/* Category */}
      <div>
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          Category
        </h4>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-blue-50 text-[#2563EB] font-bold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Condition (New / Used) */}
      <div className="border-t border-slate-200 pt-4">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          Condition
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          {['All', 'New', 'Used'].map((cond) => (
            <button
              key={cond}
              onClick={() => setConditionFilter(cond)}
              className={`py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                conditionFilter === cond
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              {cond}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-slate-200 pt-4">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          Price Range
        </h4>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => (
            <label
              key={range.id}
              className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer hover:text-[#2563EB]"
            >
              <input
                type="radio"
                name="price-range"
                checked={priceRangeId === range.id}
                onChange={() => setPriceRangeId(range.id)}
                className="accent-[#2563EB]"
              />
              <span className={priceRangeId === range.id ? 'font-bold text-[#0F172A]' : ''}>
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-200 pt-4">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          Brand
        </h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {availableBrands.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer hover:text-[#2563EB]"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="rounded accent-[#2563EB]"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          onClick={resetFilters}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <section id="catalog-section" className="max-w-7xl mx-auto px-3 sm:px-6 mt-6 sm:mt-8 pb-12">
      {/* Top Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
            {selectedCategory === 'all' ? 'All Products' : selectedCategory}
          </h2>
          <p className="text-xs text-slate-500">
            Showing <span className="font-bold text-[#0F172A]">{filteredProducts.length}</span>{' '}
            products
            {searchQuery.trim() ? ` for "${searchQuery}"` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Two-Column Amazon/Flipkart Layout */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Desktop Left Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-xl border border-slate-200 p-4 sticky top-[125px] shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
            <div className="flex items-center gap-2 font-extrabold text-sm text-[#0F172A]">
              <Filter className="w-4 h-4 text-[#2563EB]" />
              <span>Filters</span>
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                Clear All
              </button>
            )}
          </div>
          {FilterPanelContent}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <div className="text-lg font-extrabold text-[#0F172A]">
                No matching products found
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing some filters or searching with a different keyword.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold transition-colors"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelectProduct={onSelectProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Up Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-t-2xl max-h-[82vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200">
              <div className="font-extrabold text-base text-[#0F172A] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
                Filter Products
              </div>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">{FilterPanelContent}</div>
            <div className="p-3 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm"
              >
                Apply Filters ({filteredProducts.length} items)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
