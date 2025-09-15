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
      
    } catch (error) {
      console.error("Error promoting to admin:", error);
      toast({
        title: "Error",
        description: "Failed to promote to admin. Please try again.",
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
            </div>
          </div>

          {userProfile?.role === "admin" ? (
            <div className="text-center space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <ShieldCheck className="h-8 w-8 mx-auto text-green-600 mb-2" />
                <p className="text-green-800 dark:text-green-200 font-medium">
                  You already have admin access!
                </p>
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
              <p className="text-sm text-muted-foreground">
                Click the button below to promote your account to admin role.
                This will give you access to the admin dashboard.
              </p>
              
              <Button
                onClick={handlePromoteToAdmin}
                disabled={isLoading}
                className="w-full"
                size="lg"
                data-testid="button-promote-admin"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Promoting to Admin...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    Promote to Admin
                  </div>
                )}
              </Button>

              <p className="text-xs text-muted-foreground">
                After promotion, the page will refresh automatically.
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