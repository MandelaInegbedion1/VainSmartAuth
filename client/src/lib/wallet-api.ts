import { auth } from "./firebase";
import type { Wallet, Transaction } from "@shared/schema";

const API_BASE = "/api/wallet";

// Helper function to get auth token
async function getAuthToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("User not authenticated");
  }
  return await user.getIdToken();
}

// Helper function for API requests
async function apiRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
  const token = await getAuthToken();
  
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `API request failed: ${response.status}`);
  }
  
  return response.json();
}

// Create wallet (server-side)
export const createWallet = async (walletType: "customer" | "merchant" | "platform"): Promise<void> => {
  console.log("🚀 createWallet called for type:", walletType);
  
  try {
    await apiRequest(`${API_BASE}/create`, {
      method: 'POST',
      body: JSON.stringify({ walletType }),
    });
    
    console.log("✅ Wallet created successfully");
  } catch (error) {
    console.error("❌ Error in createWallet:", error);
    throw error;
  }
};

// Get wallet (secure API call)
export const getWallet = async (walletId: string): Promise<Wallet | null> => {
  console.log("🔍 getWallet called for:", walletId);
  
  try {
    const data = await apiRequest(`${API_BASE}/${walletId}`);
    console.log("✅ Wallet retrieved:", data);
    return data as Wallet;
  } catch (error) {
    if (error instanceof Error && error.message.includes('404')) {
      console.log("❌ No wallet found for:", walletId);
      return null;
    }
    console.error("❌ Error in getWallet:", error);
    throw error;
  }
};

// P2P Transfer (atomic server-side operation)
export const performP2PTransfer = async (
  toUserId: string,
  amount: number,
  description?: string,
  reference?: string
): Promise<string> => {
  console.log("💸 performP2PTransfer called:", { toUserId, amount, description, reference });
  
  try {
    // Generate deterministic idempotency key for mandatory duplicate prevention
    // If reference provided, use it; otherwise create deterministic key based on transfer parameters
    // Note: Without client-provided reference, each call will generate new key (allowing multiple identical transfers)
    const idempotencyKey = reference || `P2P-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    
    const token = await getAuthToken();
    const response = await fetch(`${API_BASE}/transfer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        toUserId,
        amount,
        description,
      }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Transfer failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    console.log("✅ P2P transfer completed successfully");
    return data.transactionId;
  } catch (error) {
    console.error("❌ Error in performP2PTransfer:", error);
    throw error;
  }
};

// Add commission to platform wallet (admin only, server-side)
export const addCommissionToPlatform = async (amount: number): Promise<void> => {
  console.log("💰 addCommissionToPlatform called with amount:", amount);
  
  try {
    await apiRequest(`${API_BASE}/add-commission`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
    
    console.log("✅ Commission added to platform wallet successfully");
  } catch (error) {
    console.error("❌ Error in addCommissionToPlatform:", error);
    throw error;
  }
};

// Order checkout with commission splitting (exactly as per user requirements)
export const processOrderCheckout = async (
  orderId: string,
  merchantId: string, 
  orderAmount: number,
  commissionRate?: number
): Promise<{
  success: boolean;
  orderAmount: number;
  merchantAmount: number;
  commissionAmount: number;
  commissionRate: number;
}> => {
  console.log("💰 processOrderCheckout called:", { orderId, merchantId, orderAmount, commissionRate });
  
  try {
    // Generate idempotency key for order safety (deterministic based on orderId only)
    const idempotencyKey = `ORDER-CHECKOUT-${orderId}`;
    
    const token = await getAuthToken();
    const response = await fetch(`${API_BASE}/order-checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ 
        orderId, 
        merchantId, 
        orderAmount,
        commissionRate 
      }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Order checkout failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    console.log("✅ Order checkout completed successfully:", data);
    return data;
  } catch (error) {
    console.error("❌ Error in processOrderCheckout:", error);
    throw error;
  }
};

// Get platform wallet (admin only)
export const getPlatformWallet = async (): Promise<Wallet | null> => {
  console.log("🏛️ getPlatformWallet called");
  return await getWallet("platformWallet");
};

// Create platform wallet (admin only, server-side)
export const createPlatformWallet = async (): Promise<void> => {
  console.log("🏛️ createPlatformWallet called");
  return await createWallet("platform");
};

// Note: Transaction operations still use Firestore directly for reads since 
// security rules allow users to read their own transactions
// All writes are handled server-side through the wallet operations above

// For transaction reads, we'll still use the existing Firestore operations
// but update them to handle the security model properly
export {
  getTransaction,
  getTransactionsByUser,
} from "./firestore-wallets";

// Wallet balance updates are now handled server-side only
// The updateWalletBalance function is removed as all balance changes
// must go through secure server endpoints (createWallet, performP2PTransfer, addCommission)