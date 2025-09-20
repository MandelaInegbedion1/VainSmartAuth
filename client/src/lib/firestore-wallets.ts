import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  QueryDocumentSnapshot,
  addDoc,
  updateDoc,
  writeBatch,
  runTransaction
} from "firebase/firestore";
import { db } from "./firebase";
import type { Wallet, InsertWallet, Transaction, InsertTransaction } from "@shared/schema";
import { PLATFORM_WALLET_ID } from "@shared/schema";

const WALLETS_COLLECTION = "wallets";
const TRANSACTIONS_COLLECTION = "transactions";

// ============ WALLET OPERATIONS ============

export const createWallet = async (userId: string, walletType: "customer" | "merchant" | "platform"): Promise<void> => {
  console.log("🚀 createWallet called for:", userId, "type:", walletType);
  
  try {
    const walletData: InsertWallet = {
      balance: 0,
      currency: "NGN",
      walletType,
      ...(walletType === "merchant" && { pendingSettlement: 0 }),
      ...(walletType === "platform" && { totalCommissionEarned: 0 }),
    };

    const docRef = doc(db, WALLETS_COLLECTION, userId);
    await setDoc(docRef, {
      ...walletData,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    });
    
    console.log("✅ Wallet created successfully for:", userId);
  } catch (error) {
    console.error("❌ Error in createWallet:", error);
    throw error;
  }
};

export const getWallet = async (userId: string): Promise<Wallet | null> => {
  console.log("🔍 getWallet called for:", userId);
  
  try {
    const docRef = doc(db, WALLETS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.log("❌ No wallet found for:", userId);
      return null;
    }
    
    const walletData = { id: docSnap.id, ...docSnap.data() } as Wallet;
    console.log("✅ Wallet retrieved:", walletData);
    return walletData;
  } catch (error) {
    console.error("❌ Error in getWallet:", error);
    throw error;
  }
};

export const updateWalletBalance = async (userId: string, newBalance: number): Promise<void> => {
  console.log("💰 updateWalletBalance called for:", userId, "new balance:", newBalance);
  
  try {
    const docRef = doc(db, WALLETS_COLLECTION, userId);
    await updateDoc(docRef, {
      balance: newBalance,
      lastUpdated: new Date().toISOString(),
    });
    
    console.log("✅ Wallet balance updated successfully");
  } catch (error) {
    console.error("❌ Error in updateWalletBalance:", error);
    throw error;
  }
};

export const getPlatformWallet = async (): Promise<Wallet | null> => {
  console.log("🏛️ getPlatformWallet called");
  return await getWallet(PLATFORM_WALLET_ID);
};

// ============ TRANSACTION OPERATIONS ============

export const createTransaction = async (transactionData: InsertTransaction): Promise<string> => {
  console.log("🚀 createTransaction called with:", transactionData);
  
  try {
    const docRef = await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
      ...transactionData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    
    console.log("✅ Transaction created with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("❌ Error in createTransaction:", error);
    throw error;
  }
};

export const getTransaction = async (transactionId: string): Promise<Transaction | null> => {
  console.log("🔍 getTransaction called for:", transactionId);
  
  try {
    const docRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.log("❌ No transaction found for:", transactionId);
      return null;
    }
    
    const transactionData = { id: docSnap.id, ...docSnap.data() } as Transaction;
    console.log("✅ Transaction retrieved:", transactionData);
    return transactionData;
  } catch (error) {
    console.error("❌ Error in getTransaction:", error);
    throw error;
  }
};

export const getTransactionsByUser = async (userId: string, limitCount = 20): Promise<Transaction[]> => {
  console.log("📄 getTransactionsByUser called for:", userId);
  
  try {
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("fromUserId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    
    const q2 = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("toUserId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );

    const [fromSnapshot, toSnapshot] = await Promise.all([
      getDocs(q),
      getDocs(q2)
    ]);
    
    const transactions: Transaction[] = [];
    
    fromSnapshot.forEach(doc => {
      transactions.push({ id: doc.id, ...doc.data() } as Transaction);
    });
    
    toSnapshot.forEach(doc => {
      const transaction = { id: doc.id, ...doc.data() } as Transaction;
      // Avoid duplicates if user is both sender and receiver
      if (!transactions.find(t => t.id === transaction.id)) {
        transactions.push(transaction);
      }
    });
    
    // Sort by creation date descending
    transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    console.log("✅ Retrieved", transactions.length, "transactions for user:", userId);
    return transactions.slice(0, limitCount);
  } catch (error) {
    console.error("❌ Error in getTransactionsByUser:", error);
    throw error;
  }
};

export const updateTransactionStatus = async (transactionId: string, status: Transaction["status"]): Promise<void> => {
  console.log("🔄 updateTransactionStatus called for:", transactionId, "status:", status);
  
  try {
    const docRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString(),
    });
    
    console.log("✅ Transaction status updated successfully");
  } catch (error) {
    console.error("❌ Error in updateTransactionStatus:", error);
    throw error;
  }
};

// Get all transactions (admin access)
export const getAllTransactions = async (limitCount = 100): Promise<Transaction[]> => {
  console.log("📄 getAllTransactions called");
  
  try {
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    
    const transactions: Transaction[] = [];
    querySnapshot.forEach(doc => {
      transactions.push({ id: doc.id, ...doc.data() } as Transaction);
    });
    
    console.log("✅ Retrieved", transactions.length, "transactions");
    return transactions;
  } catch (error) {
    console.error("❌ Error in getAllTransactions:", error);
    return [];
  }
};

// ============ P2P TRANSFER OPERATIONS ============

export const performP2PTransfer = async (
  fromUserId: string,
  toUserId: string,
  amount: number,
  description?: string,
  reference?: string
): Promise<string> => {
  console.log("💸 performP2PTransfer called:", { fromUserId, toUserId, amount, description, reference });
  
  // Validation: Prevent self-transfers
  if (fromUserId === toUserId) {
    throw new Error("Cannot transfer to yourself");
  }
  
  // Validation: Amount must be positive
  if (amount <= 0) {
    throw new Error("Transfer amount must be positive");
  }
  
  try {
    // Use Firestore transaction to ensure atomicity
    return await runTransaction(db, async (transaction) => {
      // Get sender and receiver wallets
      const senderWalletRef = doc(db, WALLETS_COLLECTION, fromUserId);
      const receiverWalletRef = doc(db, WALLETS_COLLECTION, toUserId);
      
      const senderDoc = await transaction.get(senderWalletRef);
      const receiverDoc = await transaction.get(receiverWalletRef);
      
      if (!senderDoc.exists()) {
        throw new Error("Sender wallet not found");
      }
      
      if (!receiverDoc.exists()) {
        throw new Error("Receiver wallet not found");
      }
      
      const senderWallet = { id: senderDoc.id, ...senderDoc.data() } as Wallet;
      const receiverWallet = { id: receiverDoc.id, ...receiverDoc.data() } as Wallet;
      
      // Validation: Currency consistency
      if (senderWallet.currency !== receiverWallet.currency) {
        throw new Error("Currency mismatch between wallets");
      }
      
      // Check if sender has sufficient balance
      if (senderWallet.balance < amount) {
        throw new Error("Insufficient balance");
      }
      
      // Update wallet balances
      const newSenderBalance = senderWallet.balance - amount;
      const newReceiverBalance = receiverWallet.balance + amount;
      
      transaction.update(senderWalletRef, {
        balance: newSenderBalance,
        lastUpdated: new Date().toISOString(),
      });
      
      transaction.update(receiverWalletRef, {
        balance: newReceiverBalance,
        lastUpdated: new Date().toISOString(),
      });
      
      // Create transaction record
      const transactionRef = doc(collection(db, TRANSACTIONS_COLLECTION));
      const transactionData: InsertTransaction = {
        type: "P2P",
        fromUserId,
        toUserId,
        fromWalletId: fromUserId,
        toWalletId: toUserId,
        amount,
        fee: 0, // No fee for P2P transfers
        currency: senderWallet.currency, // Use sender's currency (already validated to match)
        status: "completed",
        reference: reference || `P2P-${Date.now()}-${fromUserId}-${toUserId}`, // For idempotency
        description: description || `P2P transfer from ${fromUserId} to ${toUserId}`,
        paymentMethod: "wallet",
      };
      
      transaction.set(transactionRef, {
        ...transactionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      console.log("✅ P2P transfer completed successfully");
      return transactionRef.id;
    });
  } catch (error) {
    console.error("❌ Error in performP2PTransfer:", error);
    throw error;
  }
};

// ============ WALLET UTILITIES ============

export const getAllWallets = async (): Promise<Wallet[]> => {
  console.log("📄 getAllWallets called");
  
  try {
    const q = query(collection(db, WALLETS_COLLECTION));
    const querySnapshot = await getDocs(q);
    
    const wallets: Wallet[] = [];
    querySnapshot.forEach(doc => {
      wallets.push({ id: doc.id, ...doc.data() } as Wallet);
    });
    
    console.log("✅ Retrieved", wallets.length, "wallets");
    return wallets;
  } catch (error) {
    console.error("❌ Error in getAllWallets:", error);
    throw error;
  }
};

export const createPlatformWallet = async (): Promise<void> => {
  console.log("🏛️ createPlatformWallet called");
  
  try {
    const platformWalletData: InsertWallet = {
      balance: 0,
      totalCommissionEarned: 0,
      currency: "NGN",
      walletType: "platform",
    };

    const docRef = doc(db, WALLETS_COLLECTION, PLATFORM_WALLET_ID);
    await setDoc(docRef, {
      ...platformWalletData,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    });
    
    console.log("✅ Platform wallet created successfully");
  } catch (error) {
    console.error("❌ Error in createPlatformWallet:", error);
    throw error;
  }
};

export const addCommissionToPlatform = async (amount: number): Promise<void> => {
  console.log("💰 addCommissionToPlatform called with amount:", amount);
  
  try {
    const platformWalletRef = doc(db, WALLETS_COLLECTION, PLATFORM_WALLET_ID);
    const platformDoc = await getDoc(platformWalletRef);
    
    if (!platformDoc.exists()) {
      // Create platform wallet if it doesn't exist
      await createPlatformWallet();
      await addCommissionToPlatform(amount);
      return;
    }
    
    const platformWallet = { id: platformDoc.id, ...platformDoc.data() } as Wallet;
    
    await updateDoc(platformWalletRef, {
      balance: platformWallet.balance + amount,
      totalCommissionEarned: (platformWallet.totalCommissionEarned || 0) + amount,
      lastUpdated: new Date().toISOString(),
    });
    
    console.log("✅ Commission added to platform wallet successfully");
  } catch (error) {
    console.error("❌ Error in addCommissionToPlatform:", error);
    throw error;
  }
};