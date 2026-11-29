import React from 'react';
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  FileText,
  Heart,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { calculateDiscountPercent, formatINR } from '../config/shopConfig';
import { useStore } from '../context/StoreContext';

// Cohesive luxury tech gallery backdrops (clean, subtle, unified)
const CATEGORY_PASTELS = {
  'New Mobiles': 'from-[#EEF2F7] to-[#F8FAFC]',
  'Old / Used Mobiles': 'from-[#EDF4F2] to-[#F8FAFC]',
  'Mobile Accessories': 'from-[#F1F3F9] to-[#F8FAFC]',
  'Electronics & Appliances': 'from-[#F3F4F6] to-[#F8FAFC]',
};

export default function ProductCard({ product, onSelectProduct, compact = false }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const discount = calculateDiscountPercent(product.mrp, product.offerPrice);
  const savings = Math.max(0, product.mrp - product.offerPrice);
  const isOutOfStock = product.stockStatus === 'Out of Stock';
  const isWishlisted = wishlist.includes(product.id);
  const pastelGradient =
    CATEGORY_PASTELS[product.category] || 'from-[#E2F1FE] to-[#F1F8FF]';

  return (
    <div className="group bg-white rounded-[26px] border border-slate-200/90 hover:border-[#2563EB]/45 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden h-full">
      {/* Large Pastel Showcase Image Area */}
      <div
        onClick={() => onSelectProduct(product)}
        className={`relative bg-gradient-to-br ${pastelGradient} h-60 sm:h-64 overflow-hidden cursor-pointer p-3 flex items-center justify-center`}
      >
        {/* Subtle Brand Watermark behind product */}
        <span className="pointer-events-none select-none absolute bottom-1 right-3 text-4xl sm:text-5xl font-black uppercase tracking-tighter text-[#0F172A]/[0.06] leading-none">
          {product.brand}
        </span>

        <img
          src={product.images?.[0]}
          alt={product.title}
          loading="lazy"
          className="relative z-10 w-full h-full object-cover rounded-2xl shadow-md group-hover:scale-[1.04] transition-transform duration-300"
        />

        {/* Top Left Discount Pill */}
        {discount > 0 && (
          <span className="absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#EF4444] text-white text-xs font-extrabold shadow-md">
            {discount}% OFF
          </span>
        )}

        {/* Top Right Condition Pill */}
        <span
          className={`absolute top-3.5 right-3.5 z-20 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide shadow-md ${
            product.condition === 'Used'
              ? 'bg-amber-500 text-white'
              : 'bg-[#0F172A]/90 text-white backdrop-blur-sm'
          }`}
        >
          {product.condition === 'Used'
            ? `USED • ${product.usedDetails?.conditionGrade || 'Checked'}`
            : 'NEW'}
        </span>

        {/* Deal Tag */}
        {product.isDealOfTheDay && (
          <span className="absolute bottom-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#F97316] text-white text-[11px] font-extrabold shadow-md">
            Deal of the Day
          </span>
        )}

        {/* Multi-photo indicator pill */}
        {product.images?.length > 1 && (
          <span className="absolute bottom-3.5 right-3.5 z-20 px-2.5 py-0.5 rounded-full bg-[#0B1120]/80 backdrop-blur-sm text-white text-[10px] font-bold shadow">
            {product.images.length} Photos
          </span>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-30 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white text-red-600 text-xs font-extrabold shadow">
              OUT OF STOCK
            </span>
          </div>
        )}
      </div>

      {/* Spacious White Content Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Brand + Star Rating */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-[#2563EB] uppercase tracking-wider truncate">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-xs shrink-0">
            {product.rating || 4.6}
            <Star className="w-3 h-3 fill-white" />
          </span>
        </div>

        {/* Larger Product Title */}
        <h3
          onClick={() => onSelectProduct(product)}
          className="mt-2 text-base sm:text-[17px] font-extrabold text-[#0F172A] line-clamp-2 cursor-pointer group-hover:text-[#2563EB] transition-colors leading-snug"
        >
          {product.title}
        </h3>

        {/* Special Used Mobile Badges */}
        {product.condition === 'Used' && product.usedDetails && !compact && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-bold">
              <BatteryCharging className="w-3.5 h-3.5" />
              {product.usedDetails.batteryHealth.split('•')[0].trim()}
            </span>
            {(product.usedDetails.boxAvailable || product.usedDetails.billAvailable) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-xs font-bold">
                {product.usedDetails.boxAvailable && <Package className="w-3.5 h-3.5" />}
                {product.usedDetails.billAvailable && <FileText className="w-3.5 h-3.5" />}
                {product.usedDetails.boxAvailable && product.usedDetails.billAvailable
                  ? 'Box & Bill'
                  : product.usedDetails.billAvailable
                  ? 'Bill Yes'
                  : 'Box Yes'}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              {product.usedDetails.shopWarranty}
            </span>
          </div>
        )}

        {/* New product key highlight pills */}
        {product.condition !== 'Used' && !compact && product.highlights?.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.highlights.slice(0, 2).map((h) => (
              <span
                key={h}
                className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold truncate max-w-full"
              >
                {h}
              </span>
            ))}
          </div>
        )}

        {/* Pricing + Tactile Action Dock */}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline flex-wrap gap-2">
            <span className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              {formatINR(product.offerPrice)}
            </span>
            {product.mrp > product.offerPrice && (
              <span className="text-sm text-slate-400 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 mt-1">
            {savings > 0 ? (
              <span className="text-xs sm:text-sm font-bold text-emerald-600">
                Save {formatINR(savings)}
              </span>
            ) : (
              <span className="text-xs text-slate-500">Best Shop Price</span>
            )}
            <span
              className={`text-xs font-bold ${
                product.stockStatus === 'Limited Stock'
                  ? 'text-[#F97316]'
                  : isOutOfStock
                  ? 'text-red-600'
                  : 'text-emerald-600'
              }`}
            >
              {product.stockStatus === 'In Stock' ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> In Stock
                </span>
              ) : (
                product.stockStatus
              )}
            </span>
          </div>

          {/* Larger Tactile Action Bar */}
          <div className="mt-3.5 flex items-center justify-between gap-2.5">
            <div className="inline-flex items-center rounded-full bg-[#F1F5F9] p-1 border border-slate-200/90 shadow-xs">
              <button
                disabled={isOutOfStock}
                onClick={() => addToCart(product)}
                title="Add to Cart"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-xs active:scale-95'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 hover:bg-white transition-colors ml-1"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isWishlisted ? 'fill-[#EF4444] text-[#EF4444]' : 'text-slate-500'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={() => onSelectProduct(product)}
              aria-label="View product details"
              className="w-11 h-11 rounded-full bg-[#0F172A] hover:bg-[#2563EB] text-white flex items-center justify-center shadow-md transition-all active:scale-95 shrink-0"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
