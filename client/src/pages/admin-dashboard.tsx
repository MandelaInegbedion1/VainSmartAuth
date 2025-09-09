import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Shield, Users, Clock, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getPendingMerchants, getAllMerchants } from "@/lib/firestore";
import MerchantApprovalCard from "@/components/admin/merchant-approval-card";
import type { Merchant } from "@shared/schema";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [pendingMerchants, setPendingMerchants] = useState<Merchant[]>([]);
  const [allMerchants, setAllMerchants] = useState<Merchant[]>([]);
  const [isLoadingMerchants, setIsLoadingMerchants] = useState(true);

  useEffect(() => {
    // Check admin access without delay on dashboard
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    const adminLoginTime = localStorage.getItem("adminLoginTime");
    
    console.log("Admin dashboard access check:", { adminLoggedIn, adminLoginTime });
    
    if (!adminLoggedIn || adminLoggedIn !== "true") {
      console.log("No admin session found, redirecting to login");
      toast({
        title: "Access denied",
        description: "Please sign in as admin to access this page.",
        variant: "destructive",
      });
      navigate("/admin");
      return;
    }
    
    // Check if session is expired (24 hours)
    if (adminLoginTime) {
      const loginTime = new Date(adminLoginTime);
      const now = new Date();
      const hoursDiff = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60);
      
      if (hoursDiff > 24) {
        console.log("Admin session expired");
        localStorage.removeItem("adminLoggedIn");
        localStorage.removeItem("adminLoginTime");
        toast({
          title: "Session expired",
          description: "Your admin session has expired. Please sign in again.",
          variant: "destructive",
        });
        navigate("/admin");
        return;
      }
    }
    
    console.log("Admin access granted, loading merchants");
  }, [navigate, toast]);

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn");
    if (adminLoggedIn === "true") {
      loadMerchants();
    }
  }, []);

  const loadMerchants = async () => {
    setIsLoadingMerchants(true);
    try {
      console.log("🔍 Loading merchants...");
      
      const [pending, all] = await Promise.all([
        getPendingMerchants(),
        getAllMerchants()
      ]);
      
      console.log("📊 Merchant data loaded:");
      console.log("- All merchants:", all.length, all);
      console.log("- Pending merchants:", pending.length, pending);
      
      // Debug each merchant status
      all.forEach((merchant, index) => {
        console.log(`Merchant ${index + 1}:`, {
          businessName: merchant.businessName,
          approved: merchant.approved,
          rejectedAt: merchant.rejectedAt,
          isPending: !merchant.approved && !merchant.rejectedAt
        });
      });
      
      setPendingMerchants(pending);
      setAllMerchants(all);
    } catch (error) {
      console.error("❌ Error loading merchants:", error);
      toast({
        title: "Error loading data",
        description: "There was an error loading merchant data. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMerchants(false);
    }
  };

  if (loading || isLoadingMerchants) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const adminLoggedIn = localStorage.getItem("adminLoggedIn");
  if (adminLoggedIn !== "true") {
    return null;
  }

  const approvedMerchants = allMerchants.filter(m => m.approved);
  const rejectedMerchants = allMerchants.filter(m => m.rejectedAt);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage merchant applications and approvals</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={() => {
                  localStorage.removeItem("adminLoggedIn");
                  localStorage.removeItem("adminLoginTime");
                  toast({
                    title: "Logged out",
                    description: "You have been successfully logged out from admin panel.",
                  });
                  navigate("/admin");
                }} 
                variant="outline"
                data-testid="button-admin-logout"
              >
                Logout
              </Button>
              <Button onClick={() => navigate("/")} variant="outline">
                Back to Homepage
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{pendingMerchants.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Merchants</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{approvedMerchants.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rejected Applications</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{rejectedMerchants.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{allMerchants.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Pending Applications */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Pending Applications ({pendingMerchants.length})
              </h2>
              
              {pendingMerchants.length === 0 ? (
                <Card>
                  <CardContent className="py-8">
                    <div className="text-center text-muted-foreground">
                      <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No pending merchant applications at this time.</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {pendingMerchants.map((merchant) => (
                    <MerchantApprovalCard
                      key={merchant.id}
                      merchant={merchant}
                      onUpdate={loadMerchants}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}