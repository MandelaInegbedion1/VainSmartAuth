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
    console.log('🔐 Creating Firebase Auth user...');
    const result = await createUserWithEmailAndPassword(auth, email, password);
    console.log('✅ Firebase Auth user created:', result.user.uid);
    
    // Update the user's display name
    console.log('👤 Updating display name...');
    await updateProfile(result.user, {
      displayName: `${firstName} ${lastName}`
    });
    console.log('✅ Display name updated');
    
    // Create user profile in Firestore
    const userProfile: InsertUserProfile = {
      email: result.user.email!,
      firstName,
      lastName,
      phone,
      dob,
      address,
    };
    
    console.log('🚀 About to create user profile in Firestore...');
    await createUserProfile(result.user.uid, userProfile);
    console.log('🎉 User profile created successfully!');
    
    return result.user;
  } catch (error: any) {
    console.error('❌ SignUpWithEmail error:', error);
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Sign in with Google
export const signInWithGoogle = async (): Promise<void> => {
  try {
    console.log('🔍 Starting Google sign-in redirect...');
    await signInWithRedirect(auth, googleProvider);
    console.log('✅ Google sign-in redirect initiated');
  } catch (error: any) {
    console.error('❌ Google sign-in error:', error);
    throw {
      code: error.code,
      message: getErrorMessage(error.code)
    } as AuthError;
  }
};

// Handle redirect result
export const handleRedirectResult = async (): Promise<User | null> => {
  try {
    console.log('🔄 Checking for Google redirect result...');
    const result = await getRedirectResult(auth);
    
    if (result?.user) {
      console.log('✅ Google sign-in successful! User:', result.user.email);
      
      // Check if user profile exists, create if not
      const { getUserProfile } = await import("./firestore");
      console.log('📖 Checking for existing user profile...');
      const existingProfile = await getUserProfile(result.user.uid);
      
      if (!existingProfile) {
        console.log('🆕 Creating new user profile for Google user...');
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
        };
        
        await createUserProfile(result.user.uid, userProfile);
        console.log('✅ Google user profile created successfully!');
      } else {
        console.log('✅ Existing user profile found');
      }
      
      return result.user;
    } else {
      console.log('ℹ️ No Google redirect result found');
      return null;
    }
  } catch (error: any) {
    console.error('❌ Error handling Google redirect result:', error);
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
