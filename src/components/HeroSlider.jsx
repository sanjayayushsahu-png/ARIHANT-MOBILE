import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { HERO_SLIDES } from '../data/sampleData';

export default function HeroSlider({ onSelectCategory }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  const slide = HERO_SLIDES[activeIndex];

  const handlePrev = () =>
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
      {/* Flipkart / Amazon Studio Launch Hero Banner */}
      <div
        className={`relative rounded-[28px] bg-gradient-to-br ${slide.outerBg} p-2.5 sm:p-4 shadow-md border border-slate-200/70 transition-all duration-500`}
      >
        {/* Top-Left Brand Pill Badge (like MI badge in reference) */}
        <div className="mb-2 sm:mb-0 sm:absolute sm:top-3.5 sm:left-6 z-30 inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#0B1120] text-white text-xs font-black tracking-wider shadow-md">
          {slide.brandBadge}
        </div>

        {/* Inner Framed Studio Card */}
        <div
          className={`relative rounded-[22px] overflow-hidden bg-gradient-to-r ${slide.cardBg} border-2 border-white/90 shadow-inner`}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 items-center min-h-[280px] sm:min-h-[340px] lg:min-h-[365px]">
            {/* Left Copy + Iconic Orange Price Ribbon */}
            <div className="md:col-span-6 lg:col-span-6 py-6 sm:py-10 pr-5 flex flex-col justify-center z-20">
              <div className="pl-5 sm:pl-8 lg:pl-10">
                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-[#0B1120] leading-[1.1] tracking-tight">
                  {slide.title}
                </h1>

                <p className="mt-3 text-sm sm:text-lg font-medium text-[#1E293B] whitespace-pre-line leading-snug">
                  {slide.subtitle}
                </p>
              </div>

              {/* Iconic Flush-Left Orange Price Bar (exact match to reference!) */}
              <div className="mt-5 sm:mt-6 pr-4">
                <button
                  onClick={() => onSelectCategory(slide.targetCategory)}
                  className="group w-full sm:w-auto sm:min-w-[300px] inline-flex items-center justify-between gap-4 pl-5 sm:pl-8 lg:pl-10 pr-5 py-3 sm:py-3.5 rounded-r-2xl bg-[#F97316] hover:bg-[#EA580C] text-[#0B1120] shadow-lg shadow-orange-500/25 transition-all active:scale-[0.99]"
                >
                  <span className="text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight">
                    {slide.priceLabel}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#0B1120] text-white flex items-center justify-center group-hover:translate-x-0.5 transition-transform shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </button>
              </div>

              {/* Footnote + Quick CTA */}
              <div className="pl-5 sm:pl-8 lg:pl-10 mt-3 flex flex-wrap items-center gap-3">
                <span className="text-[11px] sm:text-xs font-semibold text-slate-700/90">
                  {slide.footnote}
                </span>
              </div>
            </div>

            {/* Right Studio Arch + Pedestal + Product Visual + Spec Card */}
            <div className="md:col-span-6 lg:col-span-6 relative h-full flex items-end justify-center px-4 sm:px-6 pt-4 pb-6 md:pt-8">
              {/* Architectural Studio Arch */}
              <div
                className={`absolute bottom-6 left-1/2 -translate-x-1/2 w-[260px] sm:w-[340px] h-[220px] sm:h-[285px] rounded-t-full bg-gradient-to-b ${slide.archBg} border border-white/60 pointer-events-none`}
              />

              {/* Product Showcase + Floating Dark Spec Phone Card */}
              <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-3 mb-3">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-[155px] sm:w-[200px] lg:w-[225px] h-[195px] sm:h-[245px] lg:h-[265px] object-cover rounded-[22px] shadow-2xl ring-4 ring-[#0B1120] transition-transform duration-500"
                />

                {/* Sleek Dark Spec Display Card (like the right screen in reference) */}
                <div className="hidden sm:flex flex-col justify-between w-[165px] lg:w-[185px] h-[230px] lg:h-[250px] rounded-[22px] bg-[#0B1120] text-white p-4 shadow-2xl ring-4 ring-slate-800">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-white/10 text-[#FACC15] text-[10px] font-extrabold tracking-wider">
                      {slide.specBadgeTitle}
                    </span>
                    <div className="mt-3 space-y-2.5">
                      {slide.specPoints.map((pt) => (
                        <div key={pt} className="flex items-start gap-1.5 text-xs font-bold leading-snug text-slate-100">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#F97316] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => onSelectCategory(slide.targetCategory)}
                    className="w-full py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[11px] font-extrabold text-white transition-colors"
                  >
                    {slide.ctaText}
                  </button>
                </div>
              </div>

              {/* 3D Studio Pedestal Base */}
              <div
                className={`absolute bottom-3 left-1/2 -translate-x-1/2 w-[84%] max-w-[420px] h-7 rounded-2xl bg-gradient-to-b ${slide.pedestalBg} shadow-[0_10px_25px_rgba(15,23,42,0.14)] border border-white`}
              />
            </div>
          </div>

          {/* Left / Right Controls & Dots */}
          <div className="absolute bottom-3 left-5 sm:left-8 flex items-center gap-1.5 z-30">
            {HERO_SLIDES.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex ? 'w-7 bg-[#0B1120]' : 'w-2 bg-[#0B1120]/25 hover:bg-[#0B1120]/50'
                }`}
              />
            ))}
          </div>

          <div className="hidden sm:flex absolute bottom-3 right-4 items-center gap-1.5 z-30">
            <button
              onClick={handlePrev}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#0B1120] shadow flex items-center justify-center transition-all active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full bg-[#0B1120] hover:bg-[#2563EB] text-white shadow flex items-center justify-center transition-all active:scale-95"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Cohesive Trust Highlights Strip */}
      <div className="mt-3.5 sm:mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {[
          {
            icon: BadgeCheck,
            title: '100% Genuine Products',
            sub: 'GST Bill & Brand Warranty',
            iconColor: 'text-[#2563EB] bg-blue-50',
          },
          {
            icon: ShieldCheck,
            title: 'Certified Used Mobiles',
            sub: '3–6 Months Shop Warranty',
            iconColor: 'text-[#0B1120] bg-slate-100',
          },
          {
            icon: Truck,
            title: 'Fast Local Delivery',
            sub: 'Home Delivery / Pickup',
            iconColor: 'text-[#F97316] bg-orange-50',
          },
          {
            icon: MessageCircle,
            title: 'WhatsApp Ordering',
            sub: 'COD & UPI Accepted',
            iconColor: 'text-emerald-600 bg-emerald-50',
          },
        ].map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.title}
              className="flex items-center gap-3 bg-white rounded-2xl px-3.5 py-3 border border-slate-200/80 shadow-xs"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badge.iconColor}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                  {badge.title}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{badge.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
