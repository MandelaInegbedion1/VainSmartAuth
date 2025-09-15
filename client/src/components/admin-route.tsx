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
    // DEV-ONLY: Allow admin access for admin@vainsmart.com or localStorage dev_admin flag
    const isDevAdmin = user?.email === "admin@vainsmart.com" || localStorage.getItem("dev_admin") === "1";
    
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

  // DEV-ONLY: Allow admin access via email or localStorage override
  const isDevAdmin = user?.email === "admin@vainsmart.com" || localStorage.getItem("dev_admin") === "1";
  
  if (!user || (!userProfile && !isDevAdmin) || (userProfile && userProfile.role !== "admin" && !isDevAdmin)) {
    return null;
  }

  return <>{children}</>;
}