import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";
import { Shield } from "lucide-react";

export default function AdminLogin() {
  const { user, userProfile, loading, initialized } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [checkingRole, setCheckingRole] = useState(false);

  useEffect(() => {
    if (initialized && !loading && user && userProfile) {
      setCheckingRole(true);
      
      // Check if user has admin role
      if (userProfile.role === "admin") {
        toast({
          title: "Welcome back, Admin!",
          description: "Redirecting to admin dashboard...",
        });
        setLocation("/admin");
      } else {
        toast({
          title: "Access Denied",
          description: "You don't have admin privileges to access this area.",
          variant: "destructive",
        });
        setLocation("/");
      }
      
      setCheckingRole(false);
    }
  }, [user, userProfile, loading, initialized, setLocation, toast]);

  const handleSuccess = () => {
    // The useEffect above will handle the role check and redirect
    setCheckingRole(true);
  };

  if (loading || !initialized || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          {checkingRole && (
            <p className="text-sm text-muted-foreground">Verifying admin privileges...</p>
          )}
        </div>
      </div>
    );
  }

  // If user is already logged in and verified as admin, don't show login form
  if (user && userProfile?.role === "admin") {
    return null;
  }

  return (
    <AuthLayout
      title="Admin Access"
      subtitle="Sign in with your administrator account"
    >
      <div className="space-y-4">
        <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-md">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">
              Administrator Login Required
            </p>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            Only users with admin privileges can access this area.
          </p>
        </div>
        
        <LoginForm onSuccess={handleSuccess} />
      </div>
    </AuthLayout>
  );
}