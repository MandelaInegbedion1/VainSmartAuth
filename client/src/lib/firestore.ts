import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc,
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs,
  orderBy,
  limit,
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
import { createWallet } from "./wallet-api";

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
      fullName: `${data.firstName} ${data.lastName}`, // For better search functionality
      role: "customer", // Default role for new users
      status: "active", // Default status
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
  const merchant: Merchant = {
    ...data,
    approved: false,
    createdAt: now,
  };
  
  // Use uid as document ID
  await setDoc(doc(db, MERCHANTS_COLLECTION, uid), merchant);
  return uid;
};

export const getMerchantByUid = async (uid: string): Promise<(Merchant & { uid: string }) | null> => {
  const docRef = doc(db, MERCHANTS_COLLECTION, uid);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { uid, ...docSnap.data() } as (Merchant & { uid: string });
  }
  return null;
};

export const getPendingMerchants = async (): Promise<(Merchant & { uid: string })[]> => {
  try {
    console.log("🔍 Querying pending merchants...");
    
    const q = query(
      collection(db, MERCHANTS_COLLECTION),
      where("approved", "==", false)
    );
    
    const querySnapshot = await getDocs(q);
    console.log("📋 Query returned", querySnapshot.docs.length, "pending merchants");
    
    const pending = querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as (Merchant & { uid: string })))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    console.log("✅ Pending merchants:", pending);
    return pending;
      
  } catch (error) {
    console.log('❌ Error getting pending merchants:', error);
    return [];
  }
};

export const approveMerchant = async (merchantUid: string, adminUid: string): Promise<void> => {
  try {
    console.log(`🚀 Approving merchant ${merchantUid} by admin ${adminUid}`);
    
    const docRef = doc(db, MERCHANTS_COLLECTION, merchantUid);
    console.log(`📄 Updating merchant document...`);
    
    await updateDoc(docRef, {
      approved: true,
    });
    
    console.log(`✅ Merchant document updated successfully`);
    
    // Update user role to merchant
    console.log(`👤 Updating user ${merchantUid} role to merchant...`);
    const userDocRef = doc(db, USERS_COLLECTION, merchantUid);
    await updateDoc(userDocRef, {
      role: "merchant",
      updatedAt: new Date().toISOString(),
    });
    
    console.log(`✅ User role updated to merchant successfully`);
    
    // Automatically create merchant wallet
    console.log("🔄 Creating merchant wallet for approved merchant:", merchantUid);
    try {
      await createWallet("merchant");
      console.log("✅ Merchant wallet created automatically");
    } catch (error) {
      console.error("❌ Error creating merchant wallet:", error);
      // Don't throw error - merchant can create wallet manually later
    }
    
    console.log(`🎉 Merchant approval completed successfully!`);
  } catch (error) {
    console.error(`❌ Error approving merchant:`, error);
    throw error;
  }
};

export const rejectMerchant = async (merchantUid: string, reason: string): Promise<void> => {
  try {
    console.log(`❌ Rejecting merchant ${merchantUid} with reason: ${reason}`);
    
    // Delete the merchant application since our schema doesn't have rejection fields
    const docRef = doc(db, MERCHANTS_COLLECTION, merchantUid);
    console.log(`🗑️ Deleting merchant application for ${merchantUid}...`);
    
    await deleteDoc(docRef);
    
    console.log(`⚠️ Merchant rejection logged for ${merchantUid}: ${reason}`);
    console.log(`✅ Merchant rejection completed successfully!`);
  } catch (error) {
    console.error(`❌ Error rejecting merchant:`, error);
    throw error;
  }
};

// Admin Operations
export const promoteToAdmin = async (uid: string): Promise<void> => {
  console.log(`🔧 Promoting user ${uid} to admin role...`);
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    // Use setDoc with merge:true to handle missing user documents
    await setDoc(docRef, {
      role: "admin",
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    console.log(`✅ User ${uid} promoted to admin successfully`);
  } catch (error) {
    console.error(`❌ Error promoting user to admin:`, error);
    throw error;
  }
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
      status: "active",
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
export const getAllMerchants = async (): Promise<(Merchant & { uid: string })[]> => {
  try {
    console.log("🔍 Loading all merchants...");
    const q = query(collection(db, MERCHANTS_COLLECTION), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    const merchants = querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as (Merchant & { uid: string })));
    
    console.log("📊 All merchants loaded:", merchants.length);
    
    // Debug each merchant's status
    merchants.forEach((merchant, index) => {
      console.log(`Merchant ${index + 1}:`, {
        businessName: merchant.businessName,
        approved: merchant.approved,
        isPending: merchant.approved === false
      });
    });
    
    return merchants;
  } catch (error) {
    console.log('❌ Error loading merchants:', error);
    return [];
  }
};

// Get all approved merchants
export const getAllApprovedMerchants = async (): Promise<(Merchant & { uid: string })[]> => {
  try {
    console.log("🔍 Loading approved merchants...");
    const q = query(
      collection(db, MERCHANTS_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    
    // Filter for approved and non-suspended merchants in memory
    const merchants = querySnapshot.docs
      .map(doc => ({ uid: doc.id, ...doc.data() } as (Merchant & { uid: string })))
      .filter(merchant => {
        // Check if approved is true or undefined (some merchants might not have this field)
        const isApproved = merchant.approved === true;
        const isNotSuspended = merchant.status !== "suspended";
        
        console.log(`Merchant ${merchant.businessName}:`, { 
          approved: merchant.approved, 
          status: merchant.status,
          isApproved,
          isNotSuspended 
        });
        
        return isApproved && isNotSuspended;
      });
    
    console.log("📊 Approved merchants loaded:", merchants.length, merchants);
    return merchants;
  } catch (error) {
    console.log('❌ Error loading approved merchants:', error);
    return [];
  }
};

// Get all users for admin management
export const getAllUsers = async (): Promise<UserProfile[]> => {
  try {
    console.log("🔍 Loading all users...");
    const q = query(collection(db, USERS_COLLECTION), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    const users = querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
    console.log("📊 All users loaded:", users.length);
    return users;
  } catch (error) {
    console.log('❌ Error loading users:', error);
    return [];
  }
};

// Suspend/Ban user
export const suspendUser = async (uid: string, adminUid: string, reason: string): Promise<void> => {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(userDocRef, {
      status: "suspended",
      suspensionReason: reason,
      suspendedBy: adminUid,
      suspendedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    console.log(`✅ User ${uid} suspended successfully`);
  } catch (error) {
    console.error(`❌ Error suspending user:`, error);
    throw error;
  }
};

export const reactivateUser = async (uid: string, adminUid: string): Promise<void> => {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(userDocRef, {
      status: "active",
      suspensionReason: null,
      suspendedBy: null,
      suspendedAt: null,
      reactivatedBy: adminUid,
      reactivatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    console.log(`✅ User ${uid} reactivated successfully`);
  } catch (error) {
    console.error(`❌ Error reactivating user:`, error);
    throw error;
  }
};

// Suspend merchant
export const suspendMerchant = async (merchantUid: string, adminUid: string, reason: string): Promise<void> => {
  try {
    const merchantDocRef = doc(db, MERCHANTS_COLLECTION, merchantUid);
    await updateDoc(merchantDocRef, {
      status: "suspended",
      suspensionReason: reason,
      suspendedBy: adminUid,
      suspendedAt: new Date().toISOString(),
    });
    console.log(`✅ Merchant ${merchantUid} suspended successfully`);
  } catch (error) {
    console.error(`❌ Error suspending merchant:`, error);
    throw error;
  }
};

// Reactivate merchant
export const reactivateMerchant = async (merchantUid: string, adminUid: string): Promise<void> => {
  try {
    const merchantDocRef = doc(db, MERCHANTS_COLLECTION, merchantUid);
    await updateDoc(merchantDocRef, {
      status: "active",
      suspensionReason: null,
      suspendedBy: null,
      suspendedAt: null,
      reactivatedBy: adminUid,
      reactivatedAt: new Date().toISOString(),
    });
    console.log(`✅ Merchant ${merchantUid} reactivated successfully`);
  } catch (error) {
    console.error(`❌ Error reactivating merchant:`, error);
    throw error;
  }
};

// Search users by email, phone, or fullName (improved with fallback)
export const searchUsers = async (searchTerm: string): Promise<UserProfile[]> => {
  try {
    if (!searchTerm) {
      // Return all users when no search term
      const usersQuery = query(
        collection(db, USERS_COLLECTION),
        orderBy("createdAt", "desc"),
        limit(50)
      );
      const querySnapshot = await getDocs(usersQuery);
      return querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
    }
    
    const usersRef = collection(db, USERS_COLLECTION);
    const searchTermLower = searchTerm.toLowerCase();
    
    // Search by email, phone, and fullName
    const emailQuery = query(usersRef, where("email", ">=", searchTermLower), where("email", "<=", searchTermLower + '\uf8ff'));
    const phoneQuery = query(usersRef, where("phone", ">=", searchTerm), where("phone", "<=", searchTerm + '\uf8ff'));
    
    // Create promises array
    const promises = [
      getDocs(emailQuery),
      getDocs(phoneQuery)
    ];
    
    // Add fullName search if search term contains space (indicating full name search)
    if (searchTerm.includes(" ")) {
      const nameQuery = query(usersRef, where("fullName", ">=", searchTerm), where("fullName", "<=", searchTerm + '\uf8ff'));
      promises.push(getDocs(nameQuery));
    }
    
    const snapshots = await Promise.all(promises);
    
    // Combine all results
    const allUsers: UserProfile[] = [];
    snapshots.forEach(snapshot => {
      snapshot.docs.forEach(doc => {
        const userData = { uid: doc.id, ...doc.data() } as UserProfile;
        // Check if user already exists to avoid duplicates
        if (!allUsers.find(u => u.uid === userData.uid)) {
          allUsers.push(userData);
        }
      });
    });
    
    return allUsers;
  } catch (error) {
    console.error('❌ Error searching users:', error);
    // Fallback to getting all users if search fails
    try {
      const allUsersQuery = query(
        collection(db, USERS_COLLECTION),
        orderBy("createdAt", "desc"),
        limit(50)
      );
      const querySnapshot = await getDocs(allUsersQuery);
      return querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
    } catch (fallbackError) {
      console.error('❌ Error in fallback query:', fallbackError);
      return [];
    }
  }
};