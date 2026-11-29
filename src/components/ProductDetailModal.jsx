import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BatteryCharging,
  CheckCircle2,
  FileText,
  Heart,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import {
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  calculateDiscountPercent,
  formatINR,
} from '../config/shopConfig';
import { useStore } from '../context/StoreContext';

const CATEGORY_PASTELS = {
  'New Mobiles': 'from-[#EEF2F7] via-[#F4F7FB] to-[#FFFFFF]',
  'Old / Used Mobiles': 'from-[#EEF5F2] via-[#F4F9F7] to-[#FFFFFF]',
  'Mobile Accessories': 'from-[#F1F3F9] via-[#F6F8FC] to-[#FFFFFF]',
  'Electronics & Appliances': 'from-[#F3F4F6] via-[#F8F9FB] to-[#FFFFFF]',
};

export default function ProductDetailModal({ product, onClose, onSelectProduct }) {
  const { addToCart, wishlist, toggleWishlist, shopConfig, products } = useStore();
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setActiveImage(0);
  }, [product?.id]);

  if (!product) return null;

  const images = product.images?.length ? product.images : [''];
  const discount = calculateDiscountPercent(product.mrp, product.offerPrice);
  const savings = Math.max(0, product.mrp - product.offerPrice);
  const isOutOfStock = product.stockStatus === 'Out of Stock';
  const isWishlisted = wishlist.includes(product.id);
  const pastelBg =
    CATEGORY_PASTELS[product.category] || 'from-[#DCEEFF] via-[#EAF4FF] to-[#F5FAFF]';

  const whatsappUrl = buildWhatsAppUrl(
    shopConfig.whatsappNumber,
    buildSingleProductWhatsAppMessage(product, shopConfig)
  );

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`bg-gradient-to-b ${pastelBg} w-full max-w-5xl rounded-[28px] shadow-2xl overflow-hidden max-h-[93vh] flex flex-col my-auto border border-white/60`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Floating Navigation Bar (Back + Title + Wishlist Heart like Reference Screen 1) */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-2 shrink-0 relative z-20">
          <button
            onClick={onClose}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#0F172A] shadow-sm flex items-center justify-center transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center px-3 min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
              Product Details
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {product.category} • {product.brand}
            </div>
          </div>

          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label="Save to wishlist"
            className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#0F172A] shadow-sm flex items-center justify-center transition-all active:scale-95"
          >
            <Heart
              className={`w-5 h-5 ${
                isWishlisted ? 'fill-[#EF4444] text-[#EF4444]' : 'text-slate-700'
              }`}
            />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-3 sm:px-6 pb-6 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Left: Pastel Product Showcase with Giant Watermark Typography */}
            <div className="md:col-span-5 relative">
              <div className="relative rounded-[24px] overflow-hidden aspect-square flex items-center justify-center p-4 bg-white/50 backdrop-blur-sm border border-white/80 shadow-inner">
                {/* Giant Subtle Watermark (like "Headphone" in Reference Screen 1) */}
                <span className="pointer-events-none select-none absolute inset-x-0 top-6 text-center text-5xl sm:text-6xl font-black uppercase tracking-tighter text-[#0F172A]/[0.07] leading-none truncate px-2">
                  {product.brand}
                </span>

                <img
                  src={images[activeImage] || images[0]}
                  alt={product.title}
                  className="relative z-10 w-full h-full object-cover rounded-2xl shadow-lg"
                />

                {discount > 0 && (
                  <span className="absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#EF4444] text-white text-xs font-extrabold shadow">
                    {discount}% OFF
                  </span>
                )}
                <span
                  className={`absolute top-3.5 right-3.5 z-20 px-3 py-1 rounded-full text-xs font-extrabold uppercase shadow ${
                    product.condition === 'Used'
                      ? 'bg-amber-500 text-white'
                      : 'bg-[#0F172A] text-white'
                  }`}
                >
                  {product.condition === 'Used' ? 'Certified Used' : 'Brand New'}
                </span>
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-16 h-16 rounded-2xl overflow-hidden border-2 shrink-0 transition-all bg-white ${
                        activeImage === idx
                          ? 'border-[#2563EB] ring-2 ring-blue-200 scale-105'
                          : 'border-white opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Frosted Glassmorphism Description & Specs Sheet */}
            <div className="md:col-span-7 glass-panel rounded-[26px] border border-white/90 shadow-xl p-5 sm:p-6 space-y-4">
              {/* Top pill handle accent like mobile bottom sheet */}
              <div className="w-10 h-1 rounded-full bg-slate-300/80 mx-auto md:hidden" />

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                    {product.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                    {product.rating || 4.6}
                    <Star className="w-3 h-3 fill-white" />
                  </span>
                  <span className="text-xs text-slate-500">
                    ({product.reviewsCount || 42} ratings)
                  </span>
                  <span
                    className={`ml-auto px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      product.stockStatus === 'In Stock'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : product.stockStatus === 'Limited Stock'
                        ? 'bg-orange-50 text-[#F97316] border border-orange-200'
                        : 'bg-red-50 text-red-600 border border-red-200'
                    }`}
                  >
                    {product.stockStatus}
                  </span>
                </div>

                <h1 className="mt-2 text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                  {product.title}
                </h1>
              </div>

              {/* Price & Savings Strip */}
              <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                <div className="flex items-baseline flex-wrap gap-2.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                    {formatINR(product.offerPrice)}
                  </span>
                  {product.mrp > product.offerPrice && (
                    <>
                      <span className="text-base text-slate-400 line-through">
                        {formatINR(product.mrp)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#EA580C] text-xs font-extrabold">
                        {discount}% OFF
                      </span>
                    </>
                  )}
                </div>
                {savings > 0 && (
                  <div className="mt-1 text-sm font-bold text-emerald-600">
                    You Save {formatINR(savings)} on this order!
                  </div>
                )}
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#2563EB]" />
                    Free Home Delivery / Store Pickup
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    {product.warranty || 'Shop Verified Warranty'}
                  </span>
                </div>
              </div>

              {/* Signature Pill CTA Dock (Dark Pill "Add to Cart | ₹Price" + WhatsApp Green Pill) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  disabled={isOutOfStock}
                  onClick={() => addToCart(product)}
                  className={`inline-flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-full font-extrabold text-sm shadow-lg transition-all ${
                    isOutOfStock
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-[#0F172A] hover:bg-[#2563EB] text-white active:scale-[0.98]'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                  <span className="text-white/40">|</span>
                  <span>{formatINR(product.offerPrice)}</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm shadow-lg transition-all active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>

              {/* Special Used Mobile Quality Check Card */}
              {product.condition === 'Used' && product.usedDetails && (
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/85 p-4">
                  <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm mb-2.5">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>Certified Pre-Owned / Used Phone Report</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="bg-white rounded-xl p-2.5 border border-amber-200/80">
                      <div className="text-slate-500">Condition Grade</div>
                      <div className="font-extrabold text-[#0F172A] mt-0.5">
                        {product.usedDetails.conditionGrade} Condition
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-amber-200/80">
                      <div className="text-slate-500 flex items-center gap-1">
                        <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" />
                        Battery / Age
                      </div>
                      <div className="font-extrabold text-[#0F172A] mt-0.5">
                        {product.usedDetails.batteryHealth}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-amber-200/80">
                      <div className="text-slate-500 flex items-center gap-1">
                        <Package className="w-3.5 h-3.5 text-[#2563EB]" />
                        Box &amp; Bill
                      </div>
                      <div className="font-extrabold text-[#0F172A] mt-0.5 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        {product.usedDetails.boxAvailable ? 'Box Yes' : 'No Box'} •{' '}
                        {product.usedDetails.billAvailable ? 'Bill Yes' : 'No Bill'}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-amber-200/80">
                      <div className="text-slate-500 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Shop Warranty
                      </div>
                      <div className="font-extrabold text-emerald-700 mt-0.5">
                        {product.usedDetails.shopWarranty}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Highlights */}
              {product.highlights?.length > 0 && (
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] mb-2">Key Highlights</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {product.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Full Specifications Table */}
              {product.specs && Object.keys(product.specs).length > 0 && (
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] mb-2">
                    Full Specifications
                  </h3>
                  <div className="border border-slate-200/90 rounded-2xl overflow-hidden divide-y divide-slate-200/80 text-xs sm:text-sm bg-white">
                    {Object.entries(product.specs).map(([key, value]) => (
                      <div key={key} className="grid grid-cols-12">
                        <div className="col-span-5 sm:col-span-4 px-3 py-2.5 bg-slate-50/90 font-semibold text-slate-600">
                          {key}
                        </div>
                        <div className="col-span-7 sm:col-span-8 px-3 py-2.5 font-medium text-[#0F172A]">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Similar Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-300/60">
              <h3 className="text-sm font-extrabold text-[#0F172A] mb-3">
                Similar Products You May Like
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {relatedProducts.map((rel) => (
                  <button
                    key={rel.id}
                    onClick={() => onSelectProduct(rel)}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-white hover:border-[#2563EB] shadow-xs transition-all text-left"
                  >
                    <img
                      src={rel.images[0]}
                      alt={rel.title}
                      className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] line-clamp-2">
                        {rel.title}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-[#2563EB]">
                          {formatINR(rel.offerPrice)}
                        </span>
                        <span className="text-[10px] text-slate-400 line-through">
                          {formatINR(rel.mrp)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
