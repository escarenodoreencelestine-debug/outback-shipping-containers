import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import SiteLayout from '@/components/layout/SiteLayout';

// Page imports
import Home from '@/pages/Home';
import Shop from '@/pages/Shop';
import ProductDetail from '@/pages/ProductDetail';
import Cart from '@/pages/Cart';
import Checkout from '@/pages/Checkout';
import About from '@/pages/About';
import Financing from '@/pages/Financing';
import Delivery from '@/pages/Delivery';
import ContainerCustomization from '@/pages/ContainerCustomization';
import Contact from '@/pages/Contact';
import Blog from '@/pages/Blog';
import BlogPost from '@/pages/BlogPost';
import Reviews from '@/pages/Reviews';
import FAQPage from '@/pages/FAQPage';
import Wishlist from '@/pages/Wishlist';
import Compare from '@/pages/Compare';
import HelpCenter from '@/pages/HelpCenter';
import PolicyPage from '@/pages/PolicyPage';
import OrderConfirmation from '@/pages/OrderConfirmation';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminAudit from '@/pages/admin/AdminAudit';
import AdminProducts from '@/pages/admin/AdminProducts';
import AdminInventory from '@/pages/admin/AdminInventory';
import AdminOrders from '@/pages/admin/AdminOrders';
import AdminPaymentSettings from '@/pages/admin/AdminPaymentSettings';
import AdminReviews from '@/pages/admin/AdminReviews';
import AdminBlog from '@/pages/admin/AdminBlog';
import AdminFAQs from '@/pages/admin/AdminFAQs';
import AdminCoupons from '@/pages/admin/AdminCoupons';
import AdminCategories from '@/pages/admin/AdminCategories';
import AdminContacts from '@/pages/admin/AdminContacts';
import AdminSubscribers from '@/pages/admin/AdminSubscribers';
import AdminFinderSubmissions from '@/pages/admin/AdminFinderSubmissions';
import AdminQuotes from '@/pages/admin/AdminQuotes';
import AdminBrochures from '@/pages/admin/AdminBrochures';
import AdminInvoices from '@/pages/admin/AdminInvoices';
import AdminProposals from '@/pages/admin/AdminProposals';
import AdminCompanyProfiles from '@/pages/admin/AdminCompanyProfiles';
import AdminAssistant from '@/pages/admin/AdminAssistant';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-outback-concrete">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-outback-red rounded-sm flex items-center justify-center">
            <span className="text-white font-heading font-black text-xl tracking-tighter">OC</span>
          </div>
          <div className="w-8 h-8 border-4 border-outback-charcoal/10 border-t-outback-red rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/about" element={<About />} />
        <Route path="/financing" element={<Financing />} />
        <Route path="/delivery" element={<Delivery />} />
        <Route path="/customization" element={<ContainerCustomization />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/help" element={<HelpCenter />} />
        <Route path="/privacy-policy" element={<PolicyPage />} />
        <Route path="/terms-of-service" element={<PolicyPage />} />
        <Route path="/refund-policy" element={<PolicyPage />} />
        <Route path="/shipping-policy" element={<PolicyPage />} />
        <Route path="/cookie-policy" element={<PolicyPage />} />
        <Route path="/payment-policy" element={<PolicyPage />} />
        <Route path="/sales-tax-policy" element={<PolicyPage />} />
        <Route path="/warranty-policy" element={<PolicyPage />} />
        <Route path="/accessibility-statement" element={<PolicyPage />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="payment-settings" element={<AdminPaymentSettings />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="faqs" element={<AdminFAQs />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="contacts" element={<AdminContacts />} />
        <Route path="subscribers" element={<AdminSubscribers />} />
        <Route path="finder-leads" element={<AdminFinderSubmissions />} />
        <Route path="quotes" element={<AdminQuotes />} />
        <Route path="brochures" element={<AdminBrochures />} />
        <Route path="invoices" element={<AdminInvoices />} />
        <Route path="proposals" element={<AdminProposals />} />
        <Route path="company-profiles" element={<AdminCompanyProfiles />} />
        <Route path="assistant" element={<AdminAssistant />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App