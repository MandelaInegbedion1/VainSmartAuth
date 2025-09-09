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
    if (!loading && user && userProfile) {
      if (userProfile.role !== "admin") {
        toast({
          title: "Access denied",
          description: "You don't have admin privileges to access this page.",
          variant: "destructive",
        });
        navigate("/dashboard");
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

  if (!user || !userProfile || userProfile.role !== "admin") {
    return null;
  }

  return <>{children}</>;
}