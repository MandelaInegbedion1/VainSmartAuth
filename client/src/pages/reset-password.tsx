import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import AuthLayout from "@/components/auth/auth-layout";
import ResetPasswordForm from "@/components/auth/reset-password-form";

export default function ResetPassword() {
  const { user, loading, initialized } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (initialized && !loading && user) {
      setLocation("/dashboard");
    }
  }, [user, loading, initialized, setLocation]);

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
      title="Reset your password"
      subtitle="Enter your email to receive reset instructions"
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
