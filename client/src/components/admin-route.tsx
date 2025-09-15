import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface AdminRouteProps {
  children: React.ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Admin access options (in order of precedence):
    // 1. Environment variable admin emails (comma-separated)
    // 2. Hardcoded admin@vainsmart.com 
    // 3. localStorage dev_admin flag
    const envAdminEmails = import.meta.env.VITE_ADMIN_EMAILS?.split(',').map((email: string) => email.trim()) || [];
    const isEnvAdmin = user?.email && envAdminEmails.includes(user.email);
    const isDevAdmin = user?.email === "admin@vainsmart.com" || localStorage.getItem("dev_admin") === "1" || isEnvAdmin;
    
    if (!loading && user && (userProfile || isDevAdmin)) {
      if (!isDevAdmin && userProfile?.role !== "admin") {
        toast({
          title: "Access denied",
          description: "You don't have admin privileges to access this page.",
          variant: "destructive",
        });
        navigate("/");
      }
    } else if (!loading && !user) {
      navigate("/login");
    }
  }, [loading, user, userProfile, navigate, toast]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Admin access via multiple methods: env emails, hardcoded email, or localStorage override
  const envAdminEmails = import.meta.env.VITE_ADMIN_EMAILS?.split(',').map((email: string) => email.trim()) || [];
  const isEnvAdmin = user?.email && envAdminEmails.includes(user.email);
  const isDevAdmin = user?.email === "admin@vainsmart.com" || localStorage.getItem("dev_admin") === "1" || isEnvAdmin;
  
  if (!user || (!userProfile && !isDevAdmin) || (userProfile && userProfile.role !== "admin" && !isDevAdmin)) {
    return null;
  }

  return <>{children}</>;
}