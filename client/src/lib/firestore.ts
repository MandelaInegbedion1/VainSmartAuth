import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs,
  orderBy,
  serverTimestamp,
  Timestamp 
} from "firebase/firestore";
import { db } from "./firebase";
import type { 
  UserProfile, 
  InsertUserProfile, 
  Merchant, 
  InsertMerchant 
} from "@shared/schema";

// Collections
const USERS_COLLECTION = "users";
const MERCHANTS_COLLECTION = "merchants";

// User Profile Operations
export const createUserProfile = async (uid: string, data: InsertUserProfile): Promise<UserProfile> => {
  try {
    console.log('🔥 Creating user profile for UID:', uid);
    console.log('📝 Profile data:', data);
    
    const now = new Date().toISOString();
    const userProfile: UserProfile = {
      uid,
      ...data,
      role: "customer", // Default role for new users
      createdAt: now,
      updatedAt: now,
    };
    
    console.log('💾 Saving to Firestore:', userProfile);
    await setDoc(doc(db, USERS_COLLECTION, uid), userProfile);
    console.log('✅ User profile created successfully!');
    
    return userProfile;
  } catch (error) {
    console.error('❌ Error creating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    console.log(`🔍 getUserProfile called with UID: "${uid}"`);
    const docRef = doc(db, USERS_COLLECTION, uid);
    console.log(`📄 Looking for document: users/${uid}`);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const profile = docSnap.data() as UserProfile;
      console.log(`✅ Profile found:`, profile);
      return profile;
    } else {
      console.log(`❌ No user profile found for UID: "${uid}"`);
      console.log(`🔍 Let me check what UIDs exist in the users collection...`);
      
      // Debug: List all users to see what's available
      const usersRef = collection(db, USERS_COLLECTION);
      const snapshot = await getDocs(usersRef);
      snapshot.forEach(doc => {
        console.log(`  - Available UID: "${doc.id}"`);
      });
      
      return null;
    }
  } catch (error) {
    console.error("❌ Error getting user profile:", error);
    return null;
  }
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>): Promise<void> => {
  const docRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
};

// Merchant Operations
export const createMerchantApplication = async (uid: string, data: InsertMerchant): Promise<string> => {
  const now = new Date().toISOString();
  const merchant: Omit<Merchant, 'id'> = {
    uid,
    ...data,
    approved: false,
    createdAt: now,
    updatedAt: now,
  };
  
  const docRef = await addDoc(collection(db, MERCHANTS_COLLECTION), merchant);
  return docRef.id;
};

export const getMerchantByUid = async (uid: string): Promise<Merchant | null> => {
  const q = query(collection(db, MERCHANTS_COLLECTION), where("uid", "==", uid));
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Merchant;
  }
  return null;
};

export const getPendingMerchants = async (): Promise<Merchant[]> => {
  try {
    console.log("🔍 Querying pending merchants...");
    
    const q = query(
      collection(db, MERCHANTS_COLLECTION),
      where("approved", "==", false)
    );
    
    const querySnapshot = await getDocs(q);
    console.log("📋 Query returned", querySnapshot.docs.length, "non-approved merchants");
    
    const allNonApproved = querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as Merchant));
    
    console.log("📝 Non-approved merchants:", allNonApproved);
    
    // Filter out rejected applications and sort by date in memory
    const pending = allNonApproved
      .filter(merchant => !merchant.rejectedAt)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    console.log("✅ Filtered pending merchants:", pending);
    
    return pending;
      
  } catch (error) {
    console.log('❌ Error getting pending merchants:', error);
    return [];
  }
};

export const approveMerchant = async (merchantId: string, adminUid: string): Promise<void> => {
  try {
    console.log(`🚀 Approving merchant ${merchantId} by admin ${adminUid}`);
    
    const docRef = doc(db, MERCHANTS_COLLECTION, merchantId);
    console.log(`📄 Updating merchant document...`);
    
    await updateDoc(docRef, {
      approved: true,
      approvedBy: adminUid,
      approvedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    
    console.log(`✅ Merchant document updated successfully`);
    
    // Update user role to merchant
    console.log(`👤 Getting merchant data to update user role...`);
    const merchantDoc = await getDoc(docRef);
    if (merchantDoc.exists()) {
      const merchantData = merchantDoc.data() as Merchant;
      console.log(`👤 Updating user ${merchantData.uid} role to merchant...`);
      
      const userDocRef = doc(db, USERS_COLLECTION, merchantData.uid);
      await updateDoc(userDocRef, {
        role: "merchant",
        updatedAt: new Date().toISOString(),
      });
      
      console.log(`✅ User role updated to merchant successfully`);
    } else {
      console.error(`❌ Merchant document not found after update`);
    }
    
    console.log(`🎉 Merchant approval completed successfully!`);
  } catch (error) {
    console.error(`❌ Error approving merchant:`, error);
    throw error;
  }
};

export const rejectMerchant = async (merchantId: string, reason: string): Promise<void> => {
  try {
    console.log(`❌ Rejecting merchant ${merchantId} with reason: ${reason}`);
    
    const docRef = doc(db, MERCHANTS_COLLECTION, merchantId);
    await updateDoc(docRef, {
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason,
      updatedAt: new Date().toISOString(),
    });
    
    console.log(`✅ Merchant rejection completed successfully!`);
  } catch (error) {
    console.error(`❌ Error rejecting merchant:`, error);
    throw error;
  }
};

// Admin Operations
export const promoteToAdmin = async (uid: string): Promise<void> => {
  const docRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(docRef, {
    role: "admin",
    updatedAt: new Date().toISOString(),
  });
};

// Check if user is admin
export const isUserAdmin = async (uid: string): Promise<boolean> => {
  const profile = await getUserProfile(uid);
  return profile?.role === "admin";
};

// Test Firestore connection
export const testFirestoreConnection = async (): Promise<boolean> => {
  try {
    console.log('🧪 Testing Firestore connection...');
    const testDoc = doc(db, 'test', 'connection');
    await setDoc(testDoc, { 
      test: true, 
      timestamp: new Date().toISOString() 
    });
    console.log('✅ Firestore connection test successful!');
    return true;
  } catch (error) {
    console.error('❌ Firestore connection test failed:', error);
    return false;
  }
};

// Create admin user profile manually
export const createAdminProfile = async (uid: string, email: string): Promise<void> => {
  try {
    const now = new Date().toISOString();
    const adminProfile: UserProfile = {
      uid,
      firstName: "Admin",
      lastName: "User",
      email,
      phone: "+1234567890",
      dob: "1990-01-01",
      address: {
        continent: "Africa", 
        region: "West Africa",
        country: "Nigeria",
        city: "Lagos"
      },
      role: "admin",
      createdAt: now,
      updatedAt: now,
    };
    
    await setDoc(doc(db, USERS_COLLECTION, uid), adminProfile);
    console.log('✅ Admin profile created successfully!');
  } catch (error) {
    console.error('❌ Error creating admin profile:', error);
    throw error;
  }
};

// Get all merchants (approved and pending)
export const getAllMerchants = async (): Promise<Merchant[]> => {
  try {
    console.log("🔍 Loading all merchants...");
    const q = query(collection(db, MERCHANTS_COLLECTION), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    const merchants = querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as Merchant));
    
    console.log("📊 All merchants loaded:", merchants.length);
    
    // Debug each merchant's status
    merchants.forEach((merchant, index) => {
      console.log(`Merchant ${index + 1}:`, {
        id: merchant.id,
        businessName: merchant.businessName,
        approved: merchant.approved,
        rejectedAt: merchant.rejectedAt,
        isPending: merchant.approved === false && !merchant.rejectedAt
      });
    });
    
    return merchants;
  } catch (error) {
    console.log('❌ Error loading merchants:', error);
    return [];
  }
};