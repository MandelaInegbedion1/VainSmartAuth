import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import AuthLayout from "@/components/auth/auth-layout";
import RegisterForm from "@/components/auth/register-form";

export default function Register() {
  const { user, loading, initialized } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (initialized && !loading && user) {
      setLocation("/dashboard");
    }
  }, [user, loading, initialized, setLocation]);

  const handleSuccess = () => {
    setLocation("/dashboard");
  };

  if (loading || !initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join VainSmart today"
    >
      <RegisterForm onSuccess={handleSuccess} />
    </AuthLayout>
  );
}
