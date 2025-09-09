import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Plus, Package, ShoppingBag, BarChart3, Settings } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getMerchantByUid } from "@/lib/firestore";
import type { Merchant } from "@shared/schema";

export default function MerchantDashboard() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [isLoadingMerchant, setIsLoadingMerchant] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    } else if (!loading && userProfile?.role !== "merchant") {
      toast({
        title: "Access denied",
        description: "You need to be an approved merchant to access this dashboard.",
        variant: "destructive",
      });
      navigate("/dashboard");
    }
  }, [loading, user, userProfile, navigate, toast]);

  useEffect(() => {
    if (user && userProfile?.role === "merchant") {
      loadMerchant();
    }
  }, [user, userProfile]);

  const loadMerchant = async () => {
    if (!user) return;
    
    setIsLoadingMerchant(true);
    try {
      const merchantData = await getMerchantByUid(user.uid);
      setMerchant(merchantData);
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

  if (loading || isLoadingMerchant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || userProfile?.role !== "merchant" || !merchant) {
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
              <Badge variant={merchant.approved ? "default" : "secondary"}>
                {merchant.approved ? "Approved Merchant" : "Pending Approval"}
              </Badge>
              <Button onClick={() => navigate("/dashboard")} variant="outline">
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
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">+0 from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">+0 from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦0</div>
                <p className="text-xs text-muted-foreground">+0% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">Currently listed</p>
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
          </div>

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