import { Router } from "express";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { PLATFORM_WALLET_ID } from "@shared/schema";
import type { InsertWallet, InsertTransaction } from "@shared/schema";

// Initialize Firebase Admin SDK if not already initialized and credentials are available
if (getApps().length === 0) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  
  if (projectId && clientEmail && privateKey) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      })
    });
  } else {
    console.warn('⚠️ Firebase Admin credentials not found. Wallet API endpoints will be disabled.');
    // Initialize with default credentials for development
    initializeApp();
  }
}

const db = getFirestore();
const auth = getAuth();

export const walletRouter = Router();

// Helper function to verify authenticated user
async function verifyAuth(idToken: string) {
  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    throw new Error("Invalid authentication token");
  }
}

// Helper function to check if user is admin
async function isAdmin(uid: string): Promise<boolean> {
  try {
    const userDoc = await db.collection('userProfiles').doc(uid).get();
    return userDoc.exists && userDoc.data()?.role === 'admin';
  } catch {
    return false;
  }
}

// Helper function to convert major units to minor units (e.g., NGN to kobo)
function toMinorUnits(amount: number): number {
  return Math.round(amount * 100); // Convert to kobo (cents)
}

// Helper function to convert minor units to major units 
function toMajorUnits(amount: number): number {
  return amount / 100; // Convert from kobo to NGN
}

// Create wallet endpoint
walletRouter.post('/api/wallet/create', async (req, res) => {
  try {
    const idToken = req.headers.authorization?.replace('Bearer ', '');
    const { walletType } = req.body;
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (!walletType) {
      return res.status(400).json({ error: "Wallet type is required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const uid = decodedToken.uid;
    
    // Platform wallet creation requires admin access and uses special ID
    if (walletType === "platform") {
      if (!(await isAdmin(uid))) {
        return res.status(403).json({ error: "Admin access required to create platform wallet" });
      }
      
      // Check if platform wallet already exists
      const existingPlatformWallet = await db.collection('wallets').doc(PLATFORM_WALLET_ID).get();
      if (existingPlatformWallet.exists) {
        return res.status(409).json({ error: "Platform wallet already exists" });
      }
      
      const platformWalletData: InsertWallet = {
        balance: 0,
        totalCommissionEarned: 0,
        currency: "NGN",
        walletType: "platform",
      };

      await db.collection('wallets').doc(PLATFORM_WALLET_ID).set({
        ...platformWalletData,
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      });
      
      return res.json({ success: true, walletId: PLATFORM_WALLET_ID });
    }
    
    // Regular user/merchant wallet creation
    const existingWallet = await db.collection('wallets').doc(uid).get();
    if (existingWallet.exists) {
      return res.status(409).json({ error: "Wallet already exists" });
    }
    
    const walletData: InsertWallet = {
      balance: 0, // Already in minor units
      currency: "NGN",
      walletType,
      ...(walletType === "merchant" && { pendingSettlement: 0 }),
    };

    await db.collection('wallets').doc(uid).set({
      ...walletData,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    });
    
    res.json({ success: true, walletId: uid });
  } catch (error) {
    console.error("Error creating wallet:", error);
    res.status(500).json({ error: "Failed to create wallet" });
  }
});

// P2P Transfer endpoint (atomic and secure)
walletRouter.post('/api/wallet/transfer', async (req, res) => {
  try {
    const idToken = req.headers.authorization?.replace('Bearer ', '');
    const idempotencyKey = req.headers['idempotency-key'];
    const { toUserId, amount, description } = req.body;
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (!idempotencyKey) {
      return res.status(400).json({ error: "Idempotency-Key header is required for transfer operations" });
    }
    
    if (!toUserId || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const fromUserId = decodedToken.uid;
    
    // Validation: Prevent self-transfers
    if (fromUserId === toUserId) {
      return res.status(400).json({ error: "Cannot transfer to yourself" });
    }
    
    // Validation: Amount must be positive
    if (amount <= 0) {
      return res.status(400).json({ error: "Transfer amount must be positive" });
    }
    
    // Use mandatory client-supplied idempotency key
    const transferReference = idempotencyKey;
    
    // Convert amount to minor units
    const amountInMinorUnits = toMinorUnits(amount);
    
    // Use Firestore transaction for atomicity
    const transactionResult = await db.runTransaction(async (transaction) => {
      // Mandatory idempotency check - use deterministic doc ID
      const idempotencyDocRef = db.collection('idempotencyKeys').doc(transferReference);
      const existingIdempotency = await transaction.get(idempotencyDocRef);
      if (existingIdempotency.exists) {
        throw new Error("Transaction with this reference already exists");
      }
      
      // Create idempotency key to prevent duplicate transactions
      transaction.create(idempotencyDocRef, {
        reference: transferReference,
        type: 'P2P_TRANSFER',
        fromUserId,
        toUserId,
        amount: amountInMinorUnits,
        createdAt: new Date().toISOString(),
      });
      
      // Get sender and receiver wallets
      const senderWalletRef = db.collection('wallets').doc(fromUserId);
      const receiverWalletRef = db.collection('wallets').doc(toUserId);
      
      const senderDoc = await transaction.get(senderWalletRef);
      const receiverDoc = await transaction.get(receiverWalletRef);
      
      if (!senderDoc.exists) {
        throw new Error("Sender wallet not found");
      }
      
      if (!receiverDoc.exists) {
        throw new Error("Receiver wallet not found");
      }
      
      const senderWallet = { id: senderDoc.id, ...senderDoc.data() };
      const receiverWallet = { id: receiverDoc.id, ...receiverDoc.data() };
      
      // Validation: Currency consistency
      if (senderWallet.currency !== receiverWallet.currency) {
        throw new Error("Currency mismatch between wallets");
      }
      
      // Check if sender has sufficient balance
      if (senderWallet.balance < amountInMinorUnits) {
        throw new Error("Insufficient balance");
      }
      
      // Update wallet balances
      const newSenderBalance = senderWallet.balance - amountInMinorUnits;
      const newReceiverBalance = receiverWallet.balance + amountInMinorUnits;
      
      transaction.update(senderWalletRef, {
        balance: newSenderBalance,
        lastUpdated: new Date().toISOString(),
      });
      
      transaction.update(receiverWalletRef, {
        balance: newReceiverBalance,
        lastUpdated: new Date().toISOString(),
      });
      
      // Create transaction record
      const transactionRef = db.collection('transactions').doc();
      const transactionData: InsertTransaction = {
        type: "P2P",
        fromUserId,
        toUserId,
        fromWalletId: fromUserId,
        toWalletId: toUserId,
        amount: amountInMinorUnits,
        fee: 0, // No fee for P2P transfers
        currency: senderWallet.currency,
        status: "completed",
        reference: transferReference,
        description: description || `P2P transfer from ${fromUserId} to ${toUserId}`,
        paymentMethod: "wallet",
      };
      
      transaction.set(transactionRef, {
        ...transactionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      return transactionRef.id;
    });
    
    res.json({ success: true, transactionId: transactionResult });
  } catch (error) {
    console.error("Error in P2P transfer:", error);
    res.status(400).json({ error: error.message || "Transfer failed" });
  }
});

// Platform wallet commission endpoint (admin only)
walletRouter.post('/api/wallet/add-commission', async (req, res) => {
  try {
    const idToken = req.headers.authorization?.replace('Bearer ', '');
    const { amount } = req.body;
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (!amount) {
      return res.status(400).json({ error: "Amount is required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const uid = decodedToken.uid;
    
    // Check if user is admin
    if (!(await isAdmin(uid))) {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    if (amount <= 0) {
      return res.status(400).json({ error: "Commission amount must be positive" });
    }
    
    // Convert amount to minor units
    const amountInMinorUnits = toMinorUnits(amount);
    
    // Use transaction for atomicity
    await db.runTransaction(async (transaction) => {
      const platformWalletRef = db.collection('wallets').doc(PLATFORM_WALLET_ID);
      const platformDoc = await transaction.get(platformWalletRef);
      
      if (!platformDoc.exists) {
        // Create platform wallet if it doesn't exist
        const platformWalletData: InsertWallet = {
          balance: amountInMinorUnits,
          totalCommissionEarned: amountInMinorUnits,
          currency: "NGN",
          walletType: "platform",
        };
        
        transaction.set(platformWalletRef, {
          ...platformWalletData,
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        });
      } else {
        const platformWallet = { id: platformDoc.id, ...platformDoc.data() };
        
        transaction.update(platformWalletRef, {
          balance: platformWallet.balance + amountInMinorUnits,
          totalCommissionEarned: (platformWallet.totalCommissionEarned || 0) + amountInMinorUnits,
          lastUpdated: new Date().toISOString(),
        });
      }
      
      // Create commission transaction record
      const transactionRef = db.collection('transactions').doc();
      const transactionData: InsertTransaction = {
        type: "commission",
        toWalletId: PLATFORM_WALLET_ID,
        amount: amountInMinorUnits,
        fee: 0,
        currency: "NGN",
        status: "completed",
        reference: `COMMISSION-${Date.now()}-${uid}`,
        description: "Platform commission added by admin",
        paymentMethod: "wallet",
      };
      
      transaction.set(transactionRef, {
        ...transactionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error("Error adding commission:", error);
    res.status(500).json({ error: "Failed to add commission" });
  }
});

// Get wallet endpoint with proper currency conversion
walletRouter.get('/api/wallet/:walletId', async (req, res) => {
  try {
    const { walletId } = req.params;
    const idToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const uid = decodedToken.uid;
    
    // Check access permissions
    const canAccess = 
      walletId === uid || // Own wallet
      (walletId === PLATFORM_WALLET_ID && await isAdmin(uid)); // Platform wallet for admins
    
    if (!canAccess) {
      return res.status(403).json({ error: "Access denied" });
    }
    
    const walletDoc = await db.collection('wallets').doc(walletId).get();
    
    if (!walletDoc.exists) {
      return res.status(404).json({ error: "Wallet not found" });
    }
    
    const walletData = { id: walletDoc.id, ...walletDoc.data() };
    
    // Convert balance to major units for frontend
    const walletWithMajorUnits = {
      ...walletData,
      balance: toMajorUnits(walletData.balance),
      pendingSettlement: walletData.pendingSettlement ? toMajorUnits(walletData.pendingSettlement) : undefined,
      totalCommissionEarned: walletData.totalCommissionEarned ? toMajorUnits(walletData.totalCommissionEarned) : undefined,
    };
    
    res.json(walletWithMajorUnits);
  } catch (error) {
    console.error("Error getting wallet:", error);
    res.status(500).json({ error: "Failed to get wallet" });
  }
});