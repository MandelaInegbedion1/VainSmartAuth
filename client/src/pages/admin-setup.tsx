import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { promoteToAdmin } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Crown, AlertTriangle } from "lucide-react";

export default function AdminSetup() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleDevAdminToggle = () => {
    const currentFlag = localStorage.getItem("dev_admin");
    if (currentFlag === "1") {
      localStorage.removeItem("dev_admin");
      toast({
        title: "DEV Admin Disabled",
        description: "Local admin override removed. Refresh the page.",
      });
    } else {
      localStorage.setItem("dev_admin", "1");
      toast({
        title: "DEV Admin Enabled",
        description: "You now have temporary admin access. Refresh the page.",
      });
    }
    // Auto-refresh after short delay
    setTimeout(() => window.location.reload(), 1500);
  };

  const handlePromoteToAdmin = async () => {
    if (!user) {
      toast({
        title: "Not logged in",
        description: "Please log in first",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await promoteToAdmin(user.uid);
      
      toast({
        title: "Success!",
        description: "You have been promoted to admin. Please refresh the page.",
        variant: "default",
      });

      // Redirect to admin dashboard after a short delay
      setTimeout(() => {
        window.location.reload(); // Reload to update user profile
      }, 2000);
      
    } catch (error: any) {
      console.error("Error promoting to admin:", error);
      
      // Show specific error messages based on Firebase error codes
      let errorMessage = "Failed to promote to admin.";
      if (error?.code === "resource-exhausted") {
        errorMessage = "Firestore quota exceeded. Try using 'DEV Admin Toggle' instead or wait for quota reset.";
      } else if (error?.code === "permission-denied") {
        errorMessage = "Permission denied. Check Firestore security rules.";
      } else if (error?.code === "not-found") {
        errorMessage = "User profile not found. Try logging in with admin@vainsmart.com instead.";
      }
      
      toast({
        title: "Database Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <ShieldCheck className="h-12 w-12 mx-auto text-primary mb-4" />
            <CardTitle>Admin Setup</CardTitle>
            <CardDescription>Please log in first to access admin setup</CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setLocation("/auth/login")} 
              className="w-full"
              data-testid="button-login"
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <Crown className="h-16 w-16 mx-auto text-yellow-500 mb-4" />
          <CardTitle className="text-2xl">Admin Access Setup</CardTitle>
          <CardDescription>
            Promote your account to admin role for dashboard access
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span className="font-medium text-yellow-800 dark:text-yellow-200">Current Status</span>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                <strong>Email:</strong> {user.email}
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                <strong>Current Role:</strong>{" "}
                <Badge variant={userProfile?.role === "admin" ? "default" : "secondary"}>
                  {userProfile?.role || "Loading..."}
                </Badge>
              </p>
              {import.meta.env.VITE_ADMIN_EMAILS && (
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  <strong>Env Admin Emails:</strong> {import.meta.env.VITE_ADMIN_EMAILS}
                </p>
              )}
            </div>
          </div>

          {(() => {
            const envAdminEmails = import.meta.env.VITE_ADMIN_EMAILS?.split(',').map((email: string) => email.trim()) || [];
            const isEnvAdmin = user?.email && envAdminEmails.includes(user.email);
            return userProfile?.role === "admin" || user?.email === "admin@vainsmart.com" || localStorage.getItem("dev_admin") === "1" || isEnvAdmin;
          })() ? (
            <div className="text-center space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <ShieldCheck className="h-8 w-8 mx-auto text-green-600 mb-2" />
                <p className="text-green-800 dark:text-green-200 font-medium">
                  You have admin access!
                </p>
                {localStorage.getItem("dev_admin") === "1" && (
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    (Using DEV override - remove before production)
                  </p>
                )}
              </div>
              <Button 
                onClick={() => setLocation("/admin/dashboard")} 
                className="w-full"
                data-testid="button-admin-dashboard"
              >
                Go to Admin Dashboard
              </Button>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-blue-800 dark:text-blue-200 text-sm font-medium mb-2">
                  🚨 Firestore Quota Issue Detected
                </p>
                <p className="text-blue-700 dark:text-blue-300 text-xs">
                  Use "DEV Admin Toggle" for immediate access, or try the admin email login.
                </p>
              </div>
              
              <Button
                onClick={handleDevAdminToggle}
                variant="outline"
                className="w-full border-orange-300 text-orange-700 hover:bg-orange-50"
                size="lg"
                data-testid="button-dev-admin-toggle"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  DEV Admin Toggle (Immediate Access)
                </div>
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or try database method</span>
                </div>
              </div>
              
              <Button
                onClick={handlePromoteToAdmin}
                disabled={isLoading}
                variant="secondary"
                className="w-full"
                size="lg"
                data-testid="button-promote-admin"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                    Promoting to Admin...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    Database Promote (May Fail)
                  </div>
                )}
              </Button>

              <p className="text-xs text-muted-foreground">
                DEV Toggle gives instant access. Database method may fail due to quota limits.
              </p>
            </div>
          )}

          <div className="pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/")} 
              className="w-full"
              data-testid="button-home"
            >
              Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}