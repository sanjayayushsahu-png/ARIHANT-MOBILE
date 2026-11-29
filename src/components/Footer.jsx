import React from 'react';
import {
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { buildWhatsAppUrl, CATEGORIES } from '../config/shopConfig';
import { useStore } from '../context/StoreContext';
import ShopBrandLogo from './ShopBrandLogo';

export default function Footer({ onSelectCategory, onOpenAdmin }) {
  const { shopConfig } = useStore();

  const chatUrl = buildWhatsAppUrl(
    shopConfig.whatsappNumber,
    `Hello ${shopConfig.shopName}! I have a query regarding mobiles/electronics.`
  );

  return (
    <footer className="bg-[#0B1120] text-slate-300 mt-8 pb-24 md:pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <ShopBrandLogo
              shopName={shopConfig.shopName}
              address={shopConfig.address}
              size="lg"
            />
            <div className="text-xs text-yellow-300/90 font-semibold">{shopConfig.tagline}</div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md">
              Your trusted local destination for Brand New 5G Smartphones, Certified Second-Hand
              Mobiles with Shop Warranty, Genuine Accessories, Split ACs, Air Coolers &amp; Audio
              Systems.
            </p>
            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Categories */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
              Shop Categories
            </h4>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-white transition-colors"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Contact */}
          <div className="md:col-span-4 space-y-2.5 text-sm">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
              Store Details
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <span>{shopConfig.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>WhatsApp / Call: {shopConfig.whatsappNumber}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{shopConfig.storeHours}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} {shopConfig.shopName}. All rights reserved. Prices in INR
            (₹).
          </div>
          <button
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-semibold"
          >
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Shop Owner Admin Panel</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
