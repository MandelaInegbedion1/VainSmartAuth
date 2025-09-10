import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Shield, Users, Clock, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getPendingMerchants, getAllMerchants } from "@/lib/firestore";
import { auth } from "@/lib/firebase";
import MerchantApprovalCard from "@/components/admin/merchant-approval-card";
import type { Merchant } from "@shared/schema";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [pendingMerchants, setPendingMerchants] = useState<(Merchant & { uid: string })[]>([]);
  const [allMerchants, setAllMerchants] = useState<(Merchant & { uid: string })[]>([]);
  const [isLoadingMerchants, setIsLoadingMerchants] = useState(true);

  useEffect(() => {
    // Check if user is logged in and has admin role
    if (!loading && (!user || userProfile?.role !== "admin")) {
      toast({
        title: "Access denied",
        description: "You don't have admin privileges to access this page.",
        variant: "destructive",
      });
      navigate("/admin");
      return;
    }
  }, [loading, user, userProfile, navigate, toast]);

  useEffect(() => {
    console.log("🔐 Admin Dashboard - userProfile effect triggered");
    console.log("👤 User:", user?.uid);
    console.log("📋 UserProfile:", userProfile);
    console.log("🎯 Role:", userProfile?.role);
    
    if (userProfile?.role === "admin") {
      console.log("✅ Admin role confirmed - loading merchants");
      loadMerchants();
    } else {
      console.log("❌ Not admin role or userProfile not loaded yet");
    }
  }, [userProfile]);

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
          isPending: !merchant.approved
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

  if (!user || userProfile?.role !== "admin") {
    return null;
  }

  const approvedMerchants = allMerchants.filter(m => m.approved);
  const rejectedMerchants = allMerchants.filter(m => false); // Simplified - no rejection tracking in current schema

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
                onClick={async () => {
                  console.log("🔧 DEBUG BUTTON CLICKED");
                  console.log("👤 Current user:", user);
                  console.log("📋 Current userProfile:", userProfile);
                  console.log("🎯 Admin role?", userProfile?.role === "admin");
                  
                  // Test merchant loading
                  try {
                    const [pending, all] = await Promise.all([
                      getPendingMerchants(),
                      getAllMerchants()
                    ]);
                    
                    console.log("📊 MANUAL TEST RESULTS:");
                    console.log("- All merchants:", all.length, all);
                    console.log("- Pending merchants:", pending.length, pending);
                    
                    toast({
                      title: "Debug Complete",
                      description: `Found ${all.length} total, ${pending.length} pending merchants. Check console for details.`,
                    });
                  } catch (error) {
                    console.error("❌ Manual test failed:", error);
                    toast({
                      title: "Debug Failed",
                      description: "Check console for error details",
                      variant: "destructive",
                    });
                  }
                }} 
                variant="secondary"
                size="sm"
              >
                🔧 Debug Merchants
              </Button>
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
                      key={merchant.uid}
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