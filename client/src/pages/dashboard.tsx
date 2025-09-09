import { format } from "date-fns";
import { Users, TrendingUp, Clock, AlertTriangle, Plus, UserPlus, CheckCircle, Settings, Store, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { signOutUser } from "@/lib/auth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { promoteToAdmin } from "@/lib/firestore";

export default function Dashboard() {
  const { user, userProfile } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOutUser();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
        variant: "default",
      });
      setLocation("/login");
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "An error occurred while signing out.",
        variant: "destructive",
      });
    }
  };

  const handlePromoteToAdmin = async () => {
    if (!user) return;
    try {
      await promoteToAdmin(user.uid);
      toast({
        title: "Promoted to admin",
        description: "You now have admin privileges. Please refresh the page.",
        variant: "default",
      });
      window.location.reload();
    } catch (error) {
      console.error("Error promoting to admin:", error);
      toast({
        title: "Promotion failed",
        description: "There was an error promoting you to admin.",
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = user?.displayName || 'User';
  const currentTime = format(new Date(), "EEEE, MMMM do 'at' h:mm a");

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl font-bold text-primary" data-testid="text-brand">VainSmart</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground" data-testid="text-user-email">
                {user?.email}
              </span>
              <Button
                variant="outline"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Dashboard Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="md:flex md:items-center md:justify-between">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-foreground" data-testid="text-welcome">
                  Welcome back, {displayName}! 👋
                </h1>
                <p className="mt-1 text-sm text-muted-foreground" data-testid="text-last-login">
                  Last login: {currentTime}
                </p>
              </div>
              <div className="mt-4 flex md:mt-0 md:ml-4">
                <Button data-testid="button-new-item">
                  <Plus className="mr-2 h-4 w-4" />
                  New Item
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-total-users">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-users">1,234</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-growth-rate">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-secondary" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Growth Rate</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-growth-rate">+12.5%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-active-sessions">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Active Sessions</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-active-sessions">847</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-issues">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-destructive/10 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Issues</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-issues">3</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <Card data-testid="card-recent-activity">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3" data-testid="activity-new-user">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <UserPlus className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">New user registered</p>
                      <p className="text-xs text-muted-foreground">2 minutes ago</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3" data-testid="activity-backup">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-secondary" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">System backup completed</p>
                      <p className="text-xs text-muted-foreground">1 hour ago</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3" data-testid="activity-settings">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                        <Settings className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">Settings updated</p>
                      <p className="text-xs text-muted-foreground">3 hours ago</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <span className="text-primary hover:text-primary/80 cursor-pointer" data-testid="button-view-all-activity">
                    View all activity
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* User Profile Card */}
          <div className="space-y-6">
            <Card data-testid="card-profile">
              <CardHeader>
                <CardTitle>Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <Avatar className="w-12 h-12" data-testid="avatar-user">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {getInitials(displayName)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-foreground" data-testid="text-display-name">
                      {displayName}
                    </h4>
                    <p className="text-sm text-muted-foreground" data-testid="text-email">
                      {user?.email}
                    </p>
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button variant="secondary" className="w-full" data-testid="button-edit-profile">
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card data-testid="card-quick-actions">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Role-based navigation */}
                  {userProfile?.role !== "merchant" && userProfile?.role !== "admin" && (
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start hover-elevate" 
                      onClick={() => setLocation("/merchant-register")}
                      data-testid="button-become-merchant"
                    >
                      <Store className="mr-3 h-4 w-4" />
                      Become a Merchant
                    </Button>
                  )}
                  
                  {userProfile?.role === "admin" && (
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start hover-elevate" 
                      onClick={() => setLocation("/admin")}
                      data-testid="button-admin-dashboard"
                    >
                      <Shield className="mr-3 h-4 w-4" />
                      Admin Dashboard
                    </Button>
                  )}
                  
                  {/* Development: Promote to admin button (remove in production) */}
                  {userProfile?.role !== "admin" && (
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start hover-elevate" 
                      onClick={handlePromoteToAdmin}
                      data-testid="button-promote-admin"
                    >
                      <Shield className="mr-3 h-4 w-4" />
                      Promote to Admin (Dev)
                    </Button>
                  )}

                  <Button variant="ghost" className="w-full justify-start hover-elevate" data-testid="button-account-settings">
                    <Settings className="mr-3 h-4 w-4" />
                    Account Settings
                  </Button>
                  
                  <Button variant="ghost" className="w-full justify-start hover-elevate" data-testid="button-security">
                    <AlertTriangle className="mr-3 h-4 w-4" />
                    Security
                  </Button>
                  
                  <Button variant="ghost" className="w-full justify-start hover-elevate" data-testid="button-help">
                    <Users className="mr-3 h-4 w-4" />
                    Help & Support
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
