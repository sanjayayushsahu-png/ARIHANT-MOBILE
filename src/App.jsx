import React, { useState } from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import Header from './components/Header';
import HeroSlider from './components/HeroSlider';
import DealsOfTheDay from './components/DealsOfTheDay';
import ProductCatalog from './components/ProductCatalog';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import MobileBottomNav from './components/MobileBottomNav';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';

function ToastBanner() {
  const { toast } = useStore();
  if (!toast) return null;

  const styles =
    toast.type === 'error'
      ? 'bg-red-600 text-white'
      : toast.type === 'info'
      ? 'bg-[#0F172A] text-white'
      : 'bg-emerald-600 text-white';

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[60] animate-bounce-once">
      <div
        className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-xs sm:text-sm font-bold ${styles}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

function StorefrontApp() {
  const [view, setView] = useState('store'); // 'store' | 'admin'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('home');

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setMobileTab('categories');
    setTimeout(() => scrollToSection('catalog-section'), 50);
  };

  const handleJumpToDeals = () => {
    setMobileTab('deals');
    scrollToSection('deals-section');
  };

  const handleGoHome = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setMobileTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'admin') {
    return (
      <>
        <AdminPanel onBackToStore={() => setView('store')} />
        <ToastBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={() => setView('admin')}
        onSelectProduct={setSelectedProduct}
        onJumpToDeals={handleJumpToDeals}
        onGoHome={handleGoHome}
      />

      <main className="flex-1">
        <HeroSlider onSelectCategory={handleSelectCategory} />
        <DealsOfTheDay onSelectProduct={setSelectedProduct} />
        <ProductCatalog
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onSelectProduct={setSelectedProduct}
        />
      </main>

      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenAdmin={() => setView('admin')}
      />

      <MobileBottomNav
        activeTab={mobileTab}
        onGoHome={handleGoHome}
        onOpenCategories={() => {
          setMobileTab('categories');
          scrollToSection('catalog-section');
        }}
        onJumpToDeals={handleJumpToDeals}
        onOpenCart={() => {
          setMobileTab('cart');
          setCartOpen(true);
        }}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={setSelectedProduct}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />

      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontApp />
    </StoreProvider>
  );
}
