import React, { useEffect, useState } from 'react';
import { Clock, Flame } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

function getSecondsUntilMidnight() {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(23, 59, 59, 999);
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

function formatCountdown(totalSeconds) {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return { hrs, mins, secs };
}

export default function DealsOfTheDay({ onSelectProduct }) {
  const { products } = useStore();
  const [secondsLeft, setSecondsLeft] = useState(getSecondsUntilMidnight);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : getSecondsUntilMidnight()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const dealProducts = products.filter((p) => p.isDealOfTheDay);
  if (dealProducts.length === 0) return null;

  const { hrs, mins, secs } = formatCountdown(secondsLeft);

  return (
    <section id="deals-section" className="max-w-7xl mx-auto px-3 sm:px-6 mt-6 sm:mt-8">
      <div className="bg-white rounded-[28px] border border-slate-200/90 shadow-md overflow-hidden">
        {/* Sleek Obsidian Deals Header */}
        <div className="bg-gradient-to-r from-[#0B1120] via-[#111C33] to-[#1E293B] px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-lg shadow-orange-500/30 shrink-0">
              <Flame className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  Deals of the Day
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#EF4444] text-[10px] font-extrabold uppercase tracking-wider">
                  LIVE NOW
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Handpicked daily price drops on Mobiles, Used iPhones &amp; Electronics
              </p>
            </div>
          </div>

          {/* Live Countdown Timer */}
          <div className="flex items-center gap-2 bg-black/30 px-3.5 py-2 rounded-xl border border-white/10">
            <Clock className="w-4 h-4 text-[#FB923C]" />
            <span className="text-xs text-slate-300 font-medium hidden sm:inline">
              Ends in
            </span>
            <div className="flex items-center gap-1 font-mono font-extrabold text-sm">
              <span className="bg-[#F97316] text-white px-2 py-0.5 rounded">{hrs}</span>
              <span className="text-orange-300">:</span>
              <span className="bg-[#F97316] text-white px-2 py-0.5 rounded">{mins}</span>
              <span className="text-orange-300">:</span>
              <span className="bg-[#F97316] text-white px-2 py-0.5 rounded">{secs}</span>
            </div>
          </div>
        </div>

        {/* Deals Product Grid */}
        <div className="p-4 sm:p-6 bg-[#F8FAFC]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {dealProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
