import React from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../config/shopConfig';
import { useStore } from '../context/StoreContext';

export default function CartDrawer({ isOpen, onClose, onProceedToCheckout }) {
  const {
    cart,
    cartCount,
    cartMrpTotal,
    cartOfferTotal,
    cartTotalSavings,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F97316]" />
            <div>
              <h2 className="font-extrabold text-base leading-tight">Your Cart</h2>
              <p className="text-xs text-slate-300">{cartCount} item(s) selected</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close cart"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Savings Highlight Banner */}
        {cartTotalSavings > 0 && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-5 py-2.5 flex items-center gap-2 text-emerald-800 text-xs font-bold shrink-0">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Awesome! You are saving{' '}
              <span className="font-extrabold">{formatINR(cartTotalSavings)}</span> on this order.
            </span>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-base font-extrabold text-[#0F172A]">Your cart is empty</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Explore New Mobiles, Certified Used Phones, Accessories &amp; Electronics to add
                items.
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-slate-200 p-3 flex gap-3 shadow-xs"
              >
                <img
                  src={product.images?.[0]}
                  alt={product.title}
                  className="w-20 h-20 rounded-lg object-cover bg-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#0F172A] line-clamp-2 leading-snug">
                      {product.title}
                    </h4>
                    <button
                      onClick={() => removeFromCart(product.id)}
                      aria-label="Remove item"
                      className="text-slate-400 hover:text-red-500 p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                    <span
                      className={`px-1.5 py-0.5 rounded font-bold ${
                        product.condition === 'Used'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-50 text-[#2563EB]'
                      }`}
                    >
                      {product.condition}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 truncate">{product.brand}</span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-extrabold text-[#0F172A]">
                        {formatINR(product.offerPrice * quantity)}
                      </span>
                      {product.mrp > product.offerPrice && (
                        <span className="ml-1.5 text-[11px] text-slate-400 line-through">
                          {formatINR(product.mrp * quantity)}
                        </span>
                      )}
                    </div>

                    {/* Qty Controls */}
                    <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                      <button
                        onClick={() => updateCartQuantity(product.id, -1)}
                        className="p-1.5 hover:bg-slate-200 text-slate-700"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-extrabold text-[#0F172A]">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(product.id, 1)}
                        className="p-1.5 hover:bg-slate-200 text-slate-700"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-4 space-y-2.5 shrink-0">
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total MRP</span>
                <span>{formatINR(cartMrpTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount Savings</span>
                <span>− {formatINR(cartTotalSavings)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className="text-emerald-600 font-bold">FREE</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-[#0F172A]">
                <span>Total Payable</span>
                <span>{formatINR(cartOfferTotal)}</span>
              </div>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm shadow-md transition-all active:scale-[0.98]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
