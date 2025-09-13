import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import { auth } from "./firebase";
import { createUserProfile } from "./firestore";
import { createWallet } from "./wallet-api";
import type { InsertUserProfile } from "@shared/schema";

export interface AuthError {
  code: string;
  message: string;
}

export interface SignUpData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  dob: string;
  address: {
    continent: string;
    region: string;
    country: string;
    city: string;
  };
}

export interface SignInData {
  email: string;
  password: string;
}

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');

// Sign in with email and password
export const signInWithEmail = async ({ email, password }: SignInData): Promise<User> => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error: any) {
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Sign up with email and password
export const signUpWithEmail = async ({ email, password, firstName, lastName, phone, dob, address }: SignUpData): Promise<User> => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update the user's display name
    await updateProfile(result.user, {
      displayName: `${firstName} ${lastName}`
    });
    
    // Create user profile in Firestore
    const userProfile: InsertUserProfile = {
      email: result.user.email!,
      firstName,
      lastName,
      phone,
      dob,
      address,
      status: "active", // Add required status field
    };
    
    await createUserProfile(result.user.uid, userProfile);
    
    // Automatically create wallet for new customer
    console.log("🔄 Creating wallet for new user:", result.user.uid);
    try {
      await createWallet("customer");
      console.log("✅ Wallet created automatically for new user");
    } catch (error) {
      console.error("❌ Error creating wallet for new user:", error);
      // Don't throw error - user can create wallet manually later
    }
    
    return result.user;
  } catch (error: any) {
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Sign in with Google
export const signInWithGoogle = async (): Promise<void> => {
  try {
    await signInWithRedirect(auth, googleProvider);
  } catch (error: any) {
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Handle redirect result
export const handleRedirectResult = async (): Promise<User | null> => {
  try {
    const result = await getRedirectResult(auth);
    
    if (result?.user) {
      // Check if user profile exists, create if not
      const { getUserProfile } = await import("./firestore");
      const existingProfile = await getUserProfile(result.user.uid);
      
      if (!existingProfile) {
        // Create basic profile for Google sign-in users (they'll need to complete later)
        const names = result.user.displayName?.split(" ") || ["", ""];
        const userProfile: InsertUserProfile = {
          email: result.user.email!,
          firstName: names[0] || "",
          lastName: names.slice(1).join(" ") || "",
          phone: "",
          dob: "",
          address: {
            continent: "",
            region: "",
            country: "",
            city: "",
          },
          status: "active",
        };
        
        await createUserProfile(result.user.uid, userProfile);
        
        // Automatically create wallet for Google sign-in user
        console.log("🔄 Creating wallet for Google user:", result.user.uid);
        try {
          await createWallet("customer");
          console.log("✅ Wallet created automatically for Google user");
        } catch (error) {
          console.error("❌ Error creating wallet for Google user:", error);
          // Don't throw error - user can create wallet manually later
        }
      }
      
      return result.user;
    }
    
    return null;
  } catch (error: any) {
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Reset password
export const resetPassword = async (email: string): Promise<void> => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Sign out
export const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error: any) {
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Error message mapping
const getErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No account found with this email address.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/invalid-api-key':
      return 'Firebase configuration error. Please check your API key.';
    case 'auth/app-not-authorized':
      return 'This app is not authorized to use Firebase Authentication.';
    case 'auth/web-storage-unsupported':
      return 'Web storage is not supported in this browser.';
    default:
      console.error('Unhandled Firebase error:', errorCode);
      return `Authentication error (${errorCode}). Please try again.`;
  }
};
