import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Shield, Users, Store, Home, BarChart3, Package, CreditCard, Wallet, MessageSquare, Star, Tags, ShoppingCart, AlertTriangle, RefreshCw, ClipboardCheck, Percent } from "lucide-react";

// Custom Naira Icon Component
const NairaIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <text x="50%" y="70%" textAnchor="middle" fontSize="16" fontWeight="bold" fill="currentColor" stroke="none">₦</text>
  </svg>
);
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { 
  getPendingMerchants, 
  getAllMerchants, 
  getAllUsers, 
  suspendUser, 
  reactivateUser, 
  suspendMerchant,
  searchUsers 
} from "@/lib/firestore";
import { getAllProducts, getAllOrders, getPendingProducts, getPendingProductsCount } from "@/lib/firestore-products";
import { auth } from "@/lib/firebase";
import MerchantApprovalCard from "@/components/admin/merchant-approval-card";
import UsersManagement from "@/components/admin/users-management";
import MerchantsManagement from "@/components/admin/merchants-management";
import PlatformControls from "@/components/admin/platform-controls";
import PlatformWalletDashboard from "@/components/admin/platform-wallet-dashboard";
import CategoriesManagement from "@/components/admin/categories-management";
import OrdersManagement from "@/components/admin/orders-management";
import WalletsManagement from "@/components/admin/wallets-management";
import DisputesReviewsManagement from "@/components/admin/disputes-reviews-management";
import ProductsManagement from "@/components/admin/products-management";
import PendingProductsManagement from "@/components/admin/pending-products-management";
import PromotionsManagement from "@/components/admin/promotions-management";
import WithdrawalsManagement from "@/components/admin/withdrawals-management";
import { RefundsManagement } from "@/components/admin/refunds-management";
import type { Merchant, UserProfile, Product, Order } from "@shared/schema";

export default function AdminDashboard() {
  const [location, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  
  // Get current section from URL path
  const getCurrentSection = () => {
    const path = location.split('/').pop();
    return path || 'dashboard';
  };
  
  const [activeSection, setActiveSection] = useState(getCurrentSection());
  
  // Data states
  const [pendingMerchants, setPendingMerchants] = useState<(Merchant & { uid: string })[]>([]);
  const [allMerchants, setAllMerchants] = useState<(Merchant & { uid: string })[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [pendingProductsCount, setPendingProductsCount] = useState(0);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Update active section when URL changes
  useEffect(() => {
    setActiveSection(getCurrentSection());
  }, [location]);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoadingData(true);
    try {
      const [pending, merchants, users] = await Promise.all([
        getPendingMerchants(),
        getAllMerchants(),
        getAllUsers()
      ]);
      
      setPendingMerchants(pending);
      setAllMerchants(merchants);
      setAllUsers(users);

      // Load products and orders
      try {
        const [products, orders, pendingCount] = await Promise.all([
          getAllProducts(),
          getAllOrders(),
          getPendingProductsCount()
        ]);
        setAllProducts(products);
        setAllOrders(orders);
        setPendingProductsCount(pendingCount);
      } catch (error) {
        console.error("Error loading products/orders:", error);
      }
      
    } catch (error) {
      console.error("❌ Error loading admin data:", error);
      toast({
        title: "Error loading data",
        description: "There was an error loading admin data. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  // Refresh pending products count only
  const loadPendingProductsCount = async () => {
    try {
      const count = await getPendingProductsCount();
      setPendingProductsCount(count);
    } catch (error) {
      console.error("Error loading pending products count:", error);
    }
  };

  const renderDashboardOverview = () => {
    const approvedMerchants = allMerchants.filter(m => m.approved);
    const suspendedUsers = allUsers.filter(u => (u as any).status === "suspended");
    const totalCustomers = allUsers.filter(u => u.role === "customer");

    return (
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allUsers.length}</div>
              <p className="text-xs text-muted-foreground">
                {totalCustomers.length} customers, {suspendedUsers.length} suspended
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Merchants</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{approvedMerchants.length}</div>
              <p className="text-xs text-muted-foreground">
                {pendingMerchants.length} pending approval
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allProducts.length}</div>
              <p className="text-xs text-muted-foreground">
                Active products
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allOrders.length}</div>
              <p className="text-xs text-muted-foreground">
                Total orders
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Merchant Applications</CardTitle>
              <CardDescription>
                {pendingMerchants.length} merchants awaiting approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingMerchants.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No pending applications
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingMerchants.slice(0, 3).map((merchant) => (
                    <div key={merchant.uid} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{merchant.businessName}</p>
                        <p className="text-sm text-muted-foreground">{merchant.email}</p>
                      </div>
                      <Badge variant="secondary">Pending</Badge>
                    </div>
                  ))}
                  {pendingMerchants.length > 3 && (
                    <Link href="/admin/merchants">
                      <Button variant="outline" className="w-full">
                        View All {pendingMerchants.length} Applications
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>
                Latest {allOrders.length} customer orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              {allOrders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No recent orders
                </div>
              ) : (
                <div className="space-y-4">
                  {allOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">Order #{order.id?.slice(-8)}</p>
                        <p className="text-sm text-muted-foreground">₦{order.totalAmount}</p>
                      </div>
                      <Badge 
                        variant={order.orderStatus === 'delivered' ? 'default' : 'secondary'} 
                        className={order.orderStatus === 'delivered' ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}
                      >
                        {order.orderStatus}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderMainContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return renderDashboardOverview();
      case 'users':
        return (
          <UsersManagement 
            users={allUsers}
            onUpdate={loadAllData}
            currentAdminUid={user?.uid || ""}
          />
        );
      case 'merchants':
        return (
          <MerchantsManagement 
            merchants={allMerchants}
            pendingMerchants={pendingMerchants}
            onUpdate={loadAllData}
            currentAdminUid={user?.uid || ""}
          />
        );
      case 'categories':
        return <CategoriesManagement />;
      case 'pending-products':
        return <PendingProductsManagement onCountChange={loadPendingProductsCount} />;
      case 'products':
        return <ProductsManagement />;
      case 'promotions':
        return <PromotionsManagement />;
      case 'wallets':
        return <PlatformWalletDashboard />;
      case 'orders':
        return <OrdersManagement />;
      case 'payments':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Payment Management</CardTitle>
              <CardDescription>View and manage payment transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">
                      {allOrders.filter(o => o.paymentStatus === 'paid').length}
                    </div>
                    <p className="text-sm text-muted-foreground">Paid Orders</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-yellow-600">
                      {allOrders.filter(o => o.paymentStatus === 'pending').length}
                    </div>
                    <p className="text-sm text-muted-foreground">Pending Payments</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-red-600">
                      {allOrders.filter(o => o.paymentStatus === 'failed').length}
                    </div>
                    <p className="text-sm text-muted-foreground">Failed Payments</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">
                      {allOrders.filter(o => o.paymentStatus === 'refunded').length}
                    </div>
                    <p className="text-sm text-muted-foreground">Refunds</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        );
      case 'transactions':
        return <WalletsManagement />;
      case 'withdrawals':
        return <WithdrawalsManagement />;
      case 'refunds':
        return <RefundsManagement />;
      case 'disputes':
        return <DisputesReviewsManagement />;
      case 'reviews':
        return <DisputesReviewsManagement />;
      default:
        return renderDashboardOverview();
    }
  };

  if (loading || isLoadingData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
                <p className="text-muted-foreground">Comprehensive platform management</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={async () => {
                  try {
                    await auth.signOut();
                    toast({
                      title: "Logged out",
                      description: "You have been successfully logged out from admin panel.",
                    });
                    navigate("/admin");
                  } catch (error) {
                    console.error("Logout error:", error);
                  }
                }} 
                className="!bg-blue-600 hover:!bg-blue-700 !text-white"
                data-testid="button-admin-logout"
              >
                Logout
              </Button>
              <Button 
                onClick={() => navigate("/")} 
                className="!bg-blue-600 hover:!bg-blue-700 !text-white"
              >
                Back to Homepage
              </Button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex gap-6">
            {/* Sidebar Navigation */}
            <div className="w-64 flex-shrink-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Admin Navigation</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <nav className="space-y-1">
                    {[
                      { path: 'dashboard', label: 'Dashboard', icon: Home },
                      { path: 'users', label: 'User Management', icon: Users },
                      { path: 'merchants', label: 'Merchants', icon: Store },
                      { path: 'categories', label: 'Categories', icon: Tags },
                      { path: 'pending-products', label: 'Pending Products', icon: ClipboardCheck, badge: pendingProductsCount },
                      { path: 'products', label: 'Products', icon: Package },
                      { path: 'promotions', label: 'Promotions', icon: Percent },
                      { path: 'orders', label: 'Orders', icon: ShoppingCart },
                      { path: 'payments', label: 'Payments', icon: CreditCard },
                      { path: 'wallets', label: 'Wallets', icon: Wallet },
                      { path: 'transactions', label: 'Transactions', icon: BarChart3 },
                      { path: 'withdrawals', label: 'Withdrawals', icon: NairaIcon },
                      { path: 'refunds', label: 'Refunds', icon: RefreshCw },
                      { path: 'disputes', label: 'Disputes', icon: AlertTriangle },
                      { path: 'reviews', label: 'Reviews', icon: Star },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isActive = activeSection === item.path;
                      return (
                        <Link key={item.path} href={`/admin/${item.path}`}>
                          <a className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors hover-elevate ${
                            isActive 
                              ? 'bg-blue-600 text-white' 
                              : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                          }`} data-testid={`nav-${item.path}`}>
                            <div className="flex items-center gap-3">
                              <Icon className="w-5 h-5" />
                              <span className="font-medium">{item.label}</span>
                            </div>
                            {item.badge !== undefined && item.badge > 0 && (
                              <Badge variant="destructive" className="ml-auto">
                                {item.badge}
                              </Badge>
                            )}
                          </a>
                        </Link>
                      );
                    })}
                  </nav>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="flex-1 space-y-6">
              {renderMainContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}