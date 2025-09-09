import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import AuthLayout from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Eye, EyeOff } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getUserProfile, createAdminProfile } from "@/lib/firestore";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, userProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Always show admin login form - don't auto-redirect
  useEffect(() => {
    console.log("Admin login page loaded");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("🔥 Firebase Auth successful! User:", { uid: user.uid, email: user.email });

      // Get user profile to check admin role
      console.log("🔍 Checking for user profile in Firestore...");
      let profile = await getUserProfile(user.uid);
      console.log("📄 User profile found:", profile);
      
      // If no profile exists and this is the admin email, create admin profile
      if (!profile && email === "admin@vainsmart.com") {
        console.log("🚀 Creating admin profile for:", email);
        try {
          await createAdminProfile(user.uid, email);
          console.log("✅ Admin profile created successfully!");
          profile = await getUserProfile(user.uid);
          console.log("📄 New profile retrieved:", profile);
          toast({
            title: "Admin Profile Created",
            description: "Your admin profile has been set up successfully.",
          });
        } catch (error) {
          console.error("❌ Error creating admin profile:", error);
          throw error;
        }
      }
      
      console.log("🔐 Checking admin access... Role:", profile?.role);
      if (profile?.role === "admin") {
        console.log("✅ Admin access granted!");
        toast({
          title: "Welcome back, Admin!",
          description: "Successfully signed in as administrator.",
        });
        setLocation("/admin/dashboard");
      } else {
        console.log("❌ Admin access denied. Profile:", profile);
        toast({
          title: "Access Denied",
          description: `You don't have admin privileges. Current role: ${profile?.role || "none"}`,
          variant: "destructive",
        });
        // Sign out if not admin
        await auth.signOut();
      }
    } catch (error: any) {
      console.error("Admin login error:", error);
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading if checking auth state
  if (!user && userProfile === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AuthLayout
      title="Admin Access"
      subtitle="Sign in to access the admin dashboard"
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
            Sign in with your Firebase account that has admin privileges.
          </p>
          {user && userProfile?.role !== "admin" && (
            <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Currently logged in as: {user.email} (Role: {userProfile?.role || "customer"})
              </p>
            </div>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Admin Email</Label>
            <Input
              id="email"
              data-testid="input-admin-email"
              type="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                data-testid="input-admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                data-testid="button-toggle-password"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
            data-testid="button-admin-login"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                Signing in...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Sign In as Admin
              </>
            )}
          </Button>
        </form>

        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            Don't have admin access? Contact system administrator.
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}