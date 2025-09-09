import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { CartProvider } from "@/hooks/use-cart";
import { WishlistProvider } from "@/hooks/use-wishlist";
import ProtectedRoute from "@/components/protected-route";
import Homepage from "@/pages/homepage";
import Login from "@/pages/login";
import Register from "@/pages/register";
import ResetPassword from "@/pages/reset-password";
import Dashboard from "@/pages/dashboard";
import MerchantRegister from "@/pages/merchant-register";
import MerchantDashboard from "@/pages/merchant-dashboard";
import MerchantProducts from "@/pages/merchant-products";
import MerchantProductForm from "@/pages/merchant-product-form";
import Cart from "@/pages/cart";
import AdminDashboard from "@/pages/admin-dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/merchant-register">
        <ProtectedRoute>
          <MerchantRegister />
        </ProtectedRoute>
      </Route>
      <Route path="/cart" component={Cart} />
      <Route path="/merchant" component={MerchantDashboard} />
      <Route path="/merchant/products" component={MerchantProducts} />
      <Route path="/merchant/products/new" component={MerchantProductForm} />
      <Route path="/merchant/products/:id/edit" component={MerchantProductForm} />
      <Route path="/admin">
        <ProtectedRoute>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/" component={Homepage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Router />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
