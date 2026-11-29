import React from 'react';
import { Flame, Home, LayoutGrid, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function MobileBottomNav({
  activeTab,
  onGoHome,
  onOpenCategories,
  onJumpToDeals,
  onOpenCart,
}) {
  const { cartCount } = useStore();

  const items = [
    { id: 'home', label: 'Home', icon: Home, onClick: onGoHome },
    { id: 'categories', label: 'Categories', icon: LayoutGrid, onClick: onOpenCategories },
    { id: 'deals', label: 'Deals', icon: Flame, onClick: onJumpToDeals },
    { id: 'cart', label: 'Cart', icon: ShoppingCart, onClick: onOpenCart, badge: cartCount },
  ];

  return (
    <div className="md:hidden fixed bottom-3 left-3 right-3 z-40">
      <nav className="glass-panel rounded-full border border-white/90 shadow-[0_10px_30px_rgba(15,23,42,0.16)] px-2 py-1.5">
        <div className="grid grid-cols-4 gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-full transition-all ${
                  isActive
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-4 h-4 ${
                      item.id === 'deals' && isActive ? 'text-[#FB923C]' : ''
                    }`}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-extrabold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
