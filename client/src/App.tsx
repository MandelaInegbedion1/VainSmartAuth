import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { CartProvider } from "@/hooks/use-cart";
import { WishlistProvider } from "@/hooks/use-wishlist";
import { LocationProvider } from "@/hooks/use-location";
import ProtectedRoute from "@/components/protected-route";
import AdminRoute from "@/components/admin-route";
import Homepage from "@/pages/homepage";
import { checkExpiredFlashSales } from "@/lib/firestore-products";
import { checkExpiredPromotions } from "@/lib/firestore-promotions";
import Login from "@/pages/login";
import Register from "@/pages/register";
import ResetPassword from "@/pages/reset-password";
import Profile from "@/pages/profile";
import Wishlist from "@/pages/wishlist";
import Orders from "@/pages/orders";
import OrderDetail from "@/pages/order-detail";
import Help from "@/pages/help";
import TrackOrder from "@/pages/track-order";
import Returns from "@/pages/returns";
import Shipping from "@/pages/shipping";
import SizeGuide from "@/pages/size-guide";
import Category from "@/pages/category";
import ProductDetail from "@/pages/product-detail";
import Wallet from "@/pages/wallet";
import WalletTopUpPage from "@/pages/wallet-topup";
import MerchantRegister from "@/pages/merchant-register";
import MerchantDashboard from "@/pages/merchant-dashboard";
import MerchantProducts from "@/pages/merchant-products";
import MerchantProductForm from "@/pages/merchant-product-form";
import MerchantOrders from "@/pages/merchant-orders";
import MerchantWithdrawals from "@/pages/merchant-withdrawals";
import MerchantPromotions from "@/pages/merchant-promotions";
import Cart from "@/pages/cart";
import Checkout from "@/pages/checkout";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminLogin from "@/pages/admin-login";
import AdminSetup from "@/pages/admin-setup";
import MerchantStores from "@/pages/merchant-stores";
import MerchantStoreDetail from "@/pages/merchant-store-detail";
import SubcategoryProducts from "@/pages/subcategory-products";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/merchant/register" component={MerchantRegister} />
      <Route path="/cart" component={Cart} />
      <Route path="/checkout">
        <ProtectedRoute>
          <Checkout />
        </ProtectedRoute>
      </Route>
      <Route path="/profile">
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      </Route>
      <Route path="/wishlist">
        <ProtectedRoute>
          <Wishlist />
        </ProtectedRoute>
      </Route>
      <Route path="/orders">
        <ProtectedRoute>
          <Orders />
        </ProtectedRoute>
      </Route>
      <Route path="/orders/:id">
        <ProtectedRoute>
          <OrderDetail />
        </ProtectedRoute>
      </Route>
      <Route path="/wallet">
        <ProtectedRoute>
          <Wallet />
        </ProtectedRoute>
      </Route>
      <Route path="/wallet/topup">
        <ProtectedRoute>
          <WalletTopUpPage />
        </ProtectedRoute>
      </Route>
      <Route path="/help" component={Help} />
      <Route path="/track-order" component={TrackOrder} />
      <Route path="/returns" component={Returns} />
      <Route path="/shipping" component={Shipping} />
      <Route path="/size-guide" component={SizeGuide} />
      <Route path="/category/:category" component={Category} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/subcategory/:name" component={SubcategoryProducts} />
      <Route path="/vstores" component={MerchantStores} />
      <Route path="/merchant/:merchantId/store" component={MerchantStoreDetail} />
      <Route path="/electronics" component={Category} />
      <Route path="/fashion" component={Category} />
      <Route path="/home-garden" component={Category} />
      <Route path="/automotive" component={Category} />
      <Route path="/sports" component={Category} />
      <Route path="/books" component={Category} />
      <Route path="/beauty" component={Category} />
      <Route path="/food" component={Category} />
      <Route path="/health" component={Category} />
      <Route path="/services" component={Category} />
      <Route path="/merchant/dashboard">
        <ProtectedRoute>
          <MerchantDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/merchant/products">
        <ProtectedRoute>
          <MerchantProducts />
        </ProtectedRoute>
      </Route>
      <Route path="/merchant/products/new">
        <ProtectedRoute>
          <MerchantProductForm />
        </ProtectedRoute>
      </Route>
      <Route path="/merchant/products/:id/edit">
        <ProtectedRoute>
          <MerchantProductForm />
        </ProtectedRoute>
      </Route>
      <Route path="/merchant/orders">
        <ProtectedRoute>
          <MerchantOrders />
        </ProtectedRoute>
      </Route>
      <Route path="/merchant/withdrawals">
        <ProtectedRoute>
          <MerchantWithdrawals />
        </ProtectedRoute>
      </Route>
      <Route path="/merchant/promotions">
        <ProtectedRoute>
          <MerchantPromotions />
        </ProtectedRoute>
      </Route>
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/setup" component={AdminSetup} />
      <Route path="/admin/dashboard">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/users">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/merchants">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/categories">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/pending-products">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/products">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/promotions">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/orders">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/payments">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/wallets">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/transactions">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/withdrawals">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/refunds">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/disputes">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/admin/reviews">
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      </Route>
      <Route path="/" component={Homepage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Check and clear expired promotions and flash sales on app load
    // Only run if user has necessary permissions (silently fail if not)
    const checkExpiredSales = async () => {
      try {
        await Promise.all([
          checkExpiredFlashSales(),
          checkExpiredPromotions()
        ]);
        console.log("✅ Successfully checked for expired sales");
      } catch (error: any) {
        // Silently handle permission errors - expiry will be filtered client-side
        if (error?.code !== 'permission-denied' && error?.code !== 'failed-precondition') {
          console.error("Error checking expired sales:", error);
        }
      }
    };

    checkExpiredSales();

    // Also check periodically (every 10 minutes)
    const interval = setInterval(checkExpiredSales, 10 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <LocationProvider>
                <Router />
              </LocationProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
