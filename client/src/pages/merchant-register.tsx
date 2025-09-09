import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import MerchantRegistrationForm from "@/components/merchant/merchant-registration-form";

export default function MerchantRegister() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [loading, user, navigate]);

  const handleSuccess = () => {
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Merchant Registration
            </h1>
            <p className="text-muted-foreground">
              Complete your application to start selling on VainSmart
            </p>
          </div>
          
          <MerchantRegistrationForm onSuccess={handleSuccess} />
        </div>
      </div>
    </div>
  );
}