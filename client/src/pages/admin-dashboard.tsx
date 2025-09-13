import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Shield, Users, Store, Settings, Clock, CheckCircle, XCircle, UserX, Search, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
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
import { auth } from "@/lib/firebase";
import MerchantApprovalCard from "@/components/admin/merchant-approval-card";
import UsersManagement from "@/components/admin/users-management.tsx";
import MerchantsManagement from "@/components/admin/merchants-management.tsx";
import PlatformControls from "@/components/admin/platform-controls.tsx";
import PlatformWalletDashboard from "@/components/admin/platform-wallet-dashboard";
import type { Merchant, UserProfile } from "@shared/schema";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Data states
  const [pendingMerchants, setPendingMerchants] = useState<(Merchant & { uid: string })[]>([]);
  const [allMerchants, setAllMerchants] = useState<(Merchant & { uid: string })[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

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
    if (userProfile?.role === "admin") {
      loadAllData();
    }
  }, [userProfile]);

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

  if (loading || isLoadingData) {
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
  const suspendedUsers = allUsers.filter(u => (u as any).status === "suspended");
  const totalCustomers = allUsers.filter(u => u.role === "customer");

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

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{pendingMerchants.length}</div>
                <p className="text-xs text-muted-foreground">Merchant applications</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Merchants</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{approvedMerchants.length}</div>
                <p className="text-xs text-muted-foreground">Approved and active</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Good</div>
                <p className="text-xs text-muted-foreground">All systems operational</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Admin Interface */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Users
              </TabsTrigger>
              <TabsTrigger value="merchants" className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                Merchants
              </TabsTrigger>
              <TabsTrigger value="platform" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Platform
              </TabsTrigger>
              <TabsTrigger value="wallet" className="flex items-center gap-2" data-testid="tab-wallet">
                <Settings className="w-4 h-4" />
                Wallet
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Pending Merchant Applications ({pendingMerchants.length})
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
                    {pendingMerchants.slice(0, 4).map((merchant) => (
                      <MerchantApprovalCard
                        key={merchant.uid}
                        merchant={merchant}
                        onUpdate={loadAllData}
                      />
                    ))}
                  </div>
                )}
                
                {pendingMerchants.length > 4 && (
                  <div className="mt-4 text-center">
                    <Button 
                      onClick={() => setActiveTab("merchants")}
                      variant="outline"
                    >
                      View All {pendingMerchants.length} Applications
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="users">
              <UsersManagement 
                users={allUsers}
                onUpdate={loadAllData}
                currentAdminUid={user?.uid || ""}
              />
            </TabsContent>

            <TabsContent value="merchants">
              <MerchantsManagement 
                merchants={allMerchants}
                pendingMerchants={pendingMerchants}
                onUpdate={loadAllData}
                currentAdminUid={user?.uid || ""}
              />
            </TabsContent>

            <TabsContent value="platform">
              <PlatformControls />
            </TabsContent>
            
            <TabsContent value="wallet" data-testid="content-wallet">
              <PlatformWalletDashboard />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}