import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout wraps
import Layout from './components/layout/Layout';
import AdminLayout from './admin/AdminLayout';

// Auth guards HOC
import AdminRoute from './admin/AdminRoute';

// Lazy loading Pages
const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

// Static pages
const FAQPage = lazy(() => import('./pages/FAQPage'));
const ShippingPolicyPage = lazy(() => import('./pages/ShippingPolicyPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));

// Lazy loading Admin views
const DashboardPage = lazy(() => import('./admin/DashboardPage'));
const ProductsListPage = lazy(() => import('./admin/ProductsListPage'));
const ProductFormPage = lazy(() => import('./admin/ProductFormPage'));
const OrdersListPage = lazy(() => import('./admin/OrdersListPage'));
const OrderDetailPage = lazy(() => import('./admin/OrderDetailPage'));
const CustomersListPage = lazy(() => import('./admin/CustomersListPage'));
const CouponsPage = lazy(() => import('./admin/CouponsPage'));
const CouponFormPage = lazy(() => import('./admin/CouponFormPage'));
const InventoryPage = lazy(() => import('./admin/InventoryPage'));
const ReviewsPage = lazy(() => import('./admin/ReviewsPage'));
const BannersPage = lazy(() => import('./admin/BannersPage'));
const SalesReportPage = lazy(() => import('./admin/SalesReportPage'));

function App() {
  const loadingFallback = (
    <div className="min-h-screen flex items-center justify-center bg-brand-sand-50">
      <span className="w-8 h-8 border-4 border-brand-tan border-t-transparent rounded-full animate-spin"></span>
    </div>
  );

  return (
    <Router>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: '13px',
            borderRadius: '10px',
            color: '#2B2B2B',
            background: '#FFFFFF',
            border: '1px solid #ECECE3',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          },
        }}
      />
      <Suspense fallback={loadingFallback}>
        <Routes>
          
          {/* Storefront Layout Routes */}
          <Route
            path="/"
            element={
              <Layout>
                <HomePage />
              </Layout>
            }
          />
          <Route
            path="/shop"
            element={
              <Layout>
                <ShopPage />
              </Layout>
            }
          />
          <Route
            path="/products/:slug"
            element={
              <Layout>
                <ProductDetailPage />
              </Layout>
            }
          />
          <Route
            path="/cart"
            element={
              <Layout>
                <CartPage />
              </Layout>
            }
          />
          <Route
            path="/checkout"
            element={
              <Layout>
                <CheckoutPage />
              </Layout>
            }
          />
          <Route
            path="/order-confirmation"
            element={
              <Layout>
                <OrderConfirmationPage />
              </Layout>
            }
          />
          <Route
            path="/wishlist"
            element={
              <Layout>
                <WishlistPage />
              </Layout>
            }
          />
          <Route
            path="/search"
            element={
              <Layout>
                <SearchPage />
              </Layout>
            }
          />
          <Route
            path="/about"
            element={
              <Layout>
                <AboutPage />
              </Layout>
            }
          />
          <Route
            path="/contact"
            element={
              <Layout>
                <ContactPage />
              </Layout>
            }
          />
          <Route
            path="/login"
            element={
              <Layout>
                <LoginPage />
              </Layout>
            }
          />
          <Route
            path="/signup"
            element={
              <Layout>
                <SignupPage />
              </Layout>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <Layout>
                <ForgotPasswordPage />
              </Layout>
            }
          />
          <Route
            path="/reset-password/:token"
            element={
              <Layout>
                <ResetPasswordPage />
              </Layout>
            }
          />

          {/* Static Policies */}
          <Route path="/faqs" element={<Layout><FAQPage /></Layout>} />
          <Route path="/shipping-policy" element={<Layout><ShippingPolicyPage /></Layout>} />
          <Route path="/privacy-policy" element={<Layout><PrivacyPolicyPage /></Layout>} />
          <Route path="/terms-conditions" element={<Layout><TermsPage /></Layout>} />

          {/* Customer account dashboard (nested routes) */}
          <Route
            path="/account/*"
            element={
              <Layout>
                <AccountPage />
              </Layout>
            }
          />

          {/* Admin Portal Protected Layout Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout>
                  <DashboardPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <AdminLayout>
                  <ProductsListPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products/new"
            element={
              <AdminRoute>
                <AdminLayout>
                  <ProductFormPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products/edit/:id"
            element={
              <AdminRoute>
                <AdminLayout>
                  <ProductFormPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <AdminRoute>
                <AdminLayout>
                  <OrdersListPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/orders/:id"
            element={
              <AdminRoute>
                <AdminLayout>
                  <OrderDetailPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <AdminRoute>
                <AdminLayout>
                  <CustomersListPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <AdminRoute>
                <AdminLayout>
                  <CouponsPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/coupons/new"
            element={
              <AdminRoute>
                <AdminLayout>
                  <CouponFormPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/coupons/edit/:id"
            element={
              <AdminRoute>
                <AdminLayout>
                  <CouponFormPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/inventory"
            element={
              <AdminRoute>
                <AdminLayout>
                  <InventoryPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/reviews"
            element={
              <AdminRoute>
                <AdminLayout>
                  <ReviewsPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/banners"
            element={
              <AdminRoute>
                <AdminLayout>
                  <BannersPage />
                </AdminLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <AdminRoute>
                <AdminLayout>
                  <SalesReportPage />
                </AdminLayout>
              </AdminRoute>
            }
          />

          {/* Catch All Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
