import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Plus, Package, ShoppingBag, BarChart3, Settings, Eye, Edit, Trash2, Wallet, Tag } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getMerchantByUid } from "@/lib/firestore";
import { getProductsByMerchant, deleteProduct, seedCategoriesForCountries, getOrdersByMerchant } from "@/lib/firestore-products";
import { getWallet } from "@/lib/wallet-api";
import type { Merchant, Product, Order } from "@shared/schema";

export default function MerchantDashboard() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [isLoadingMerchant, setIsLoadingMerchant] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    // Check if merchant is approved after merchant data is loaded
    if (merchant && !merchant.approved) {
      toast({
        title: "Approval pending",
        description: "Your merchant application is still under review. You'll get access once approved.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [merchant, navigate, toast]);

  useEffect(() => {
    if (user) {
      loadMerchant();
    }
  }, [user]);

  const loadMerchant = async () => {
    if (!user) return;
    
    setIsLoadingMerchant(true);
    try {
      const merchantData = await getMerchantByUid(user.uid);
      setMerchant(merchantData);
      
      // Also load merchant's products and stats using auth.uid as merchantId
      if (merchantData) {
        loadProducts(user.uid);
        loadMerchantStats(user.uid);
      }
    } catch (error) {
      console.error("Error loading merchant data:", error);
      toast({
        title: "Error loading data",
        description: "There was an error loading your merchant information. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMerchant(false);
    }
  };

  const loadProducts = async (merchantId: string) => {
    setIsLoadingProducts(true);
    try {
      const merchantProducts = await getProductsByMerchant(merchantId);
      setProducts(merchantProducts);
    } catch (error) {
      console.error("Error loading products:", error);
      toast({
        title: "Error loading products",
        description: "There was an error loading your products.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const loadMerchantStats = async (merchantId: string) => {
    setIsLoadingStats(true);
    try {
      console.log("📊 Loading merchant stats for:", merchantId);
      
      // Load orders for this merchant
      const merchantOrders = await getOrdersByMerchant(merchantId);
      setOrders(merchantOrders);
      console.log("📦 Found merchant orders:", merchantOrders.length);
      
      // Load wallet balance
      try {
        const wallet = await getWallet(merchantId);
        if (wallet) {
          setWalletBalance(wallet.balance);
          console.log("💰 Wallet balance:", wallet.balance);
        } else {
          console.log("💰 No wallet found, setting balance to 0");
          setWalletBalance(0);
        }
      } catch (walletError) {
        console.log("💰 Wallet error, setting balance to 0:", walletError);
        setWalletBalance(0);
      }
      
    } catch (error) {
      console.error("❌ Error loading merchant stats:", error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProduct(productId);
      toast({
        title: "Product deleted",
        description: "Product has been successfully deleted.",
      });
      
      // Reload products and stats using auth.uid as merchantId
      if (merchant && user) {
        loadProducts(user.uid);
        loadMerchantStats(user.uid);
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Delete failed",
        description: "There was an error deleting the product. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      published: { label: "Published", className: "bg-green-600 text-white" },
      pending_approval: { label: "Pending Approval", className: "bg-yellow-600 text-white" },
      rejected: { label: "Rejected", className: "bg-red-600 text-white" },
      suspended: { label: "Suspended", className: "bg-orange-600 text-white" },
      draft: { label: "Draft", className: "bg-gray-400 text-white" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || { label: status, className: "bg-gray-400 text-white" };
    
    return (
      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const initializeCategories = async () => {
    try {
      console.log("🚀 Starting category initialization...");
      
      // Seed categories for key African countries
      const countries = ["Nigeria", "Ghana", "Kenya", "South Africa"];
      console.log("📍 Countries to seed:", countries);
      
      await seedCategoriesForCountries(countries);
      console.log("✅ Categories seeded successfully!");
      
      toast({
        title: "Categories initialized",
        description: "Product categories have been set up for all countries.",
      });
    } catch (error) {
      console.error("❌ Error initializing categories:", error);
      console.error("Error details:", (error as Error).message);
      toast({
        title: "Initialization failed",
        description: `Error: ${(error as Error).message || "Unknown error occurred"}`,
        variant: "destructive",
      });
    }
  };

  if (loading || isLoadingMerchant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Calculate real stats
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const activeProducts = products.filter(p => p.status === "published").length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  
  // Calculate monthly growth (orders from last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentOrders = orders.filter(order => new Date(order.createdAt) > thirtyDaysAgo);
  const monthlyOrderGrowth = recentOrders.length;

  if (!user || !merchant) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">Merchant Dashboard</h1>
                <p className="text-muted-foreground">
                  Welcome back, {merchant.contactFirstName}! Manage your products and orders.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`px-3 py-1 rounded-md text-sm font-semibold ${merchant.approved ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}>
                {merchant.approved ? "Approved Merchant" : "Pending Approval"}
              </div>
              <Button onClick={() => navigate("/")} className="bg-blue-600 text-white hover:bg-blue-700">
                Back to Dashboard
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-products">
                  {isLoadingProducts ? "-" : totalProducts}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isLoadingProducts ? "Loading..." : `${activeProducts} currently active`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-orders">
                  {isLoadingStats ? "-" : totalOrders}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isLoadingStats ? "Loading..." : `+${monthlyOrderGrowth} in last 30 days`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-wallet-balance">
                  {isLoadingStats ? "-" : `₦${walletBalance.toLocaleString()}`}
                </div>
                <p className="text-xs text-muted-foreground">Available for withdrawal</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-revenue">
                  {isLoadingStats ? "-" : `₦${totalRevenue.toLocaleString()}`}
                </div>
                <p className="text-xs text-muted-foreground">From all completed orders</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="hover-elevate cursor-pointer" onClick={() => navigate("/merchant/products/new")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Add New Product
                </CardTitle>
                <CardDescription>
                  Create a new product listing to start selling
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate cursor-pointer" onClick={() => navigate("/merchant/products")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Manage Products
                </CardTitle>
                <CardDescription>
                  View, edit, and manage your product inventory
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate cursor-pointer" onClick={() => navigate("/merchant/orders")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-primary" />
                  View Orders
                </CardTitle>
                <CardDescription>
                  Track and manage customer orders
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate cursor-pointer" onClick={() => navigate("/merchant/withdrawals")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-primary" />
                  Withdrawal Requests
                </CardTitle>
                <CardDescription>
                  Request withdrawals from your earnings
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate cursor-pointer" onClick={() => navigate("/merchant/promotions")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary" />
                  Promotions & Sales
                </CardTitle>
                <CardDescription>
                  Create flash sales and discount promotions
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate cursor-pointer" onClick={initializeCategories}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  Setup Categories
                </CardTitle>
                <CardDescription>
                  Initialize product categories for all countries
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Recent Products Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    Your Products ({products.length})
                  </CardTitle>
                  <CardDescription>
                    Recent products you've added to the marketplace
                  </CardDescription>
                </div>
                <Button onClick={() => navigate("/merchant/products/new")} className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700">
                  <Plus className="w-4 h-4" />
                  Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingProducts ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">No Products Yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start by adding your first product to the marketplace
                  </p>
                  <Button onClick={() => navigate("/merchant/products/new")} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Your First Product
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {products.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                      <div className="flex items-center gap-4">
                        <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-md"
                        />
                        <div>
                          <h4 className="font-medium">{product.name}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>₦{product.price}</span>
                            {getStatusBadge(product.status)}
                            <span>•</span>
                            <span>{product.categoryName}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost" onClick={() => navigate(`/product/${product.id}`)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => navigate(`/merchant/products/${product.id}/edit`)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {products.length > 5 && (
                    <div className="text-center pt-4">
                      <Button onClick={() => navigate("/merchant/products")} className="bg-blue-600 text-white hover:bg-blue-700">
                        View All Products ({products.length})
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Business Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                Business Information
              </CardTitle>
              <CardDescription>
                Your registered business details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Business Name</label>
                    <p className="text-sm">{merchant.businessName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Business Type</label>
                    <p className="text-sm capitalize">{merchant.businessType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Contact Person</label>
                    <p className="text-sm">{merchant.contactFirstName} {merchant.contactLastName}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="text-sm">{merchant.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <p className="text-sm">{merchant.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Registration Date</label>
                    <p className="text-sm">{new Date(merchant.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}