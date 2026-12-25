import React, { Suspense, lazy } from 'react';
import { AuthProvider } from './context/AuthContext';
import { EcommerceProvider, useEcommerce } from './context/EcommerceContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { CategoryChips } from './components/CategoryChips';
import { BottomTabBar } from './components/BottomTabBar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { AuthModal } from './components/AuthModal';
import { Toast } from './components/Toast';
import { ScrollProgressBar } from './components/ScrollProgressBar';

// Keep HomePage eager for fastest first paint; lazy-load secondary routes
import { HomePage } from './pages/HomePage';

const ShopPage = lazy(() =>
  import('./pages/ShopPage').then((m) => ({ default: m.ShopPage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage').then((m) => ({
    default: m.ProductDetailsPage,
  }))
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const BuyNowCheckoutPage = lazy(() =>
  import('./pages/BuyNowCheckoutPage').then((m) => ({
    default: m.BuyNowCheckoutPage,
  }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({
    default: m.OrderConfirmationPage,
  }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);

const PageFallback: React.FC = () => (
  <div
    className="min-h-[55vh] flex items-center justify-center bg-[#FFF9F3]"
    aria-label="Loading page"
    role="status"
  >
    <div className="w-8 h-8 rounded-full border-2 border-[#F3DDD8] border-t-[#A31F4B] animate-spin" />
  </div>
);

const AppContent: React.FC = () => {
  const { activePage } = useEcommerce();

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FFF9F3] text-[#2A1418] selection:bg-[#F9D3DC] selection:text-[#8C1C45] ${
        activePage !== 'admin-login' &&
        activePage !== 'product' &&
        activePage !== 'buy-now'
          ? 'pb-16 md:pb-0'
          : ''
      }`}
    >
      <ScrollProgressBar />
      {activePage !== 'admin-login' && <AnnouncementBar />}
      {activePage !== 'admin-login' && <Header />}
      {activePage !== 'admin-login' &&
        activePage !== 'admin' &&
        activePage !== 'buy-now' && <CategoryChips />}

      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>
          {activePage === 'home' && <HomePage />}
          {activePage === 'shop' && <ShopPage />}
          {activePage === 'category' && <CategoryPage />}
          {activePage === 'product' && <ProductDetailsPage />}
          {activePage === 'cart' && <CartPage />}
          {activePage === 'checkout' && <CheckoutPage />}
          {activePage === 'buy-now' && <BuyNowCheckoutPage />}
          {activePage === 'confirmation' && <OrderConfirmationPage />}
          {activePage === 'wishlist' && <WishlistPage />}
          {activePage === 'account' && <AccountPage />}
          {activePage === 'about' && <AboutPage />}
          {activePage === 'contact' && <ContactPage />}
          {activePage === 'admin' && <AdminPage />}
          {activePage === 'admin-login' && <AdminLoginPage />}
        </Suspense>
      </main>

      {activePage !== 'admin-login' && <Footer />}
      {activePage !== 'admin-login' &&
        activePage !== 'product' &&
        activePage !== 'buy-now' && <BottomTabBar />}

      {/* Global Overlays & Modals */}
      <CartDrawer />
      <QuickViewModal />
      <AuthModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <EcommerceProvider>
        <AppContent />
      </EcommerceProvider>
    </AuthProvider>
  );
}
