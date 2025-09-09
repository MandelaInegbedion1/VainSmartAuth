import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { handleRedirectResult } from "@/lib/auth";
import { getUserProfile } from "@/lib/firestore";
import type { UserProfile } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  initialized: false,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    console.log('🔄 Setting up auth state listener...');
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('👤 Auth state changed:', user ? `User: ${user.email}` : 'No user');
      setUser(user);
      
      if (user) {
        // Load user profile from Firestore
        try {
          console.log('📖 Loading user profile from Firestore...');
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile);
          console.log('✅ User profile loaded successfully');
        } catch (error) {
          console.error("❌ Error loading user profile:", error);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
      if (!initialized) {
        setInitialized(true);
      }
    });

    // Handle redirect result on app load
    const handleRedirect = async () => {
      try {
        console.log('🔄 Handling potential Google redirect...');
        const redirectUser = await handleRedirectResult();
        if (redirectUser) {
          console.log('✅ Google redirect handled successfully');
        }
      } catch (error) {
        console.error("❌ Error handling redirect result:", error);
      }
    };

    handleRedirect();

    return unsubscribe;
  }, [initialized]);

  const value = {
    user,
    userProfile,
    loading,
    initialized,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
