import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
  Store,
  Truck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../config/shopConfig';
import { useStore } from '../context/StoreContext';

export default function CheckoutModal({ isOpen, onClose }) {
  const {
    cart,
    cartOfferTotal,
    cartTotalSavings,
    placeOrder,
    shopConfig,
  } = useStore();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    deliveryOption: 'Home Delivery',
    paymentMethod: 'Cash on Delivery',
  });
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const digits = form.customerPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!form.customerAddress.trim()) {
      setError('Please enter your full address or landmark.');
      return;
    }
    setError('');
    const order = placeOrder(form);
    setConfirmedOrder(order);
    setForm({
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      deliveryOption: 'Home Delivery',
      paymentMethod: 'Cash on Delivery',
    });
  };

  const whatsappConfirmUrl = confirmedOrder
    ? buildWhatsAppUrl(
        shopConfig.whatsappNumber,
        buildOrderWhatsAppMessage(confirmedOrder, shopConfig)
      )
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={handleClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <h2 className="font-extrabold text-base sm:text-lg">
            {confirmedOrder ? 'Order Confirmed!' : 'Fast Online Checkout'}
          </h2>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          {confirmedOrder ? (
            /* ================= ORDER CONFIRMATION SCREEN ================= */
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  Thank You, {confirmedOrder.customerName}!
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Your order has been received by{' '}
                  <span className="font-bold text-[#0F172A]">{shopConfig.shopName}</span>.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-sm">
                <span className="text-slate-600 font-medium">Order ID:</span>
                <span className="font-mono font-extrabold text-[#2563EB]">
                  {confirmedOrder.id}
                </span>
              </div>

              {/* Order Summary Box */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-left space-y-2.5 text-xs sm:text-sm">
                <div className="font-extrabold text-[#0F172A] border-b border-slate-200 pb-2">
                  Order Summary ({confirmedOrder.items.length} item
                  {confirmedOrder.items.length > 1 ? 's' : ''})
                </div>
                {confirmedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-2">
                    <span className="text-slate-700 truncate">
                      {item.title} <span className="font-bold">× {item.quantity}</span>
                    </span>
                    <span className="font-bold text-[#0F172A] shrink-0">
                      {formatINR(item.offerPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-slate-200 pt-2 flex justify-between font-extrabold text-base text-[#0F172A]">
                  <span>Total Amount</span>
                  <span>{formatINR(confirmedOrder.totalAmount)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400">Delivery:</span>{' '}
                    <span className="font-bold text-[#0F172A]">
                      {confirmedOrder.deliveryOption}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Payment:</span>{' '}
                    <span className="font-bold text-[#0F172A]">
                      {confirmedOrder.paymentMethod}
                    </span>
                  </div>
                </div>
              </div>

              {/* Send to Shop WhatsApp CTA */}
              <div className="pt-2 space-y-2.5">
                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm shadow-lg transition-all"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Order Summary on Shop WhatsApp</span>
                </a>
                <button
                  onClick={handleClose}
                  className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-sm"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            /* ================= CHECKOUT FORM ================= */
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Customer Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="e.g. Rajesh Kumar"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile / WhatsApp Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      maxLength={13}
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="e.g. 9876543210"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Address / Landmark *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    required
                    value={form.customerAddress}
                    onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
                    placeholder="House No., Street, Colony, City, PIN Code..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              {/* Delivery Option */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Delivery Option
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: 'Home Delivery', icon: Truck, sub: 'Fast local delivery' },
                    { value: 'Store Pickup', icon: Store, sub: 'Collect from shop' },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = form.deliveryOption === opt.value;
                    return (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() => setForm({ ...form, deliveryOption: opt.value })}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                          active
                            ? 'border-[#2563EB] bg-blue-50/70'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            active ? 'text-[#2563EB]' : 'text-slate-500'
                          }`}
                        />
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-[#0F172A]">
                            {opt.value}
                          </div>
                          <div className="text-[11px] text-slate-500">{opt.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Preference */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Payment Preference
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: 'Cash on Delivery', icon: Wallet, sub: 'Pay at delivery/pickup' },
                    { value: 'Pay via UPI', icon: CreditCard, sub: 'GPay / PhonePe / Paytm' },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = form.paymentMethod === opt.value;
                    return (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() => setForm({ ...form, paymentMethod: opt.value })}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                          active
                            ? 'border-[#2563EB] bg-blue-50/70'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            active ? 'text-[#2563EB]' : 'text-slate-500'
                          }`}
                        />
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-[#0F172A]">
                            {opt.value}
                          </div>
                          <div className="text-[11px] text-slate-500">{opt.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mini Summary */}
              <div className="bg-[#F8FAFC] rounded-xl border border-slate-200 p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">
                    {cart.reduce((s, c) => s + c.quantity, 0)} item(s) • You Save{' '}
                    <span className="text-emerald-600 font-bold">
                      {formatINR(cartTotalSavings)}
                    </span>
                  </div>
                  <div className="text-lg font-extrabold text-[#0F172A]">
                    {formatINR(cartOfferTotal)}
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-md transition-all active:scale-95"
                >
                  Place Order
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
