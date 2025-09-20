import { Router } from "express";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { PLATFORM_WALLET_ID } from "@shared/schema";
import type { InsertWallet, InsertTransaction, Wallet } from "@shared/schema";

// Interface for wallet data as stored in Firestore (with timestamps)
interface FirestoreWallet {
  id: string;
  balance: number;
  pendingSettlement?: number;
  totalCommissionEarned?: number;
  currency: string;
  walletType: "customer" | "merchant" | "platform";
  lastUpdated: string;
  createdAt: string;
}

// Utility function to safely extract string from headers
function getHeaderString(headerValue: string | string[] | undefined): string | undefined {
  if (Array.isArray(headerValue)) {
    return headerValue[0];
  }
  return headerValue;
}

// Type guard for wallet data
function isValidWalletData(data: any): data is Omit<FirestoreWallet, 'id'> {
  return (
    data &&
    typeof data.balance === 'number' &&
    typeof data.currency === 'string' &&
    typeof data.walletType === 'string' &&
    ['customer', 'merchant', 'platform'].includes(data.walletType)
  );
}

// Initialize Firebase Admin SDK if not already initialized and credentials are available
let isFirebaseInitialized = false;
let db: any = null;
let auth: any = null;

if (getApps().length === 0) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  
  if (projectId && clientEmail && privateKey) {
    console.log('🔧 Initializing Firebase Admin SDK...');
    try {
      // Handle different private key formats - ensure proper newline handling
      let formattedPrivateKey = privateKey;
      
      // Replace literal \n strings with actual newlines
      if (formattedPrivateKey.includes('\\n')) {
        formattedPrivateKey = formattedPrivateKey.replace(/\\n/g, '\n');
      }
      
      // Ensure the key starts and ends properly if it doesn't already
      if (!formattedPrivateKey.includes('-----BEGIN PRIVATE KEY-----')) {
        console.log('🔧 Private key appears to be without headers, attempting to add them...');
        formattedPrivateKey = `-----BEGIN PRIVATE KEY-----\n${formattedPrivateKey}\n-----END PRIVATE KEY-----`;
      }
      
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey: formattedPrivateKey,
        })
      });
      
      console.log('✅ Firebase Admin SDK initialized successfully');
      isFirebaseInitialized = true;
      db = getFirestore();
      auth = getAuth();
    } catch (error) {
      console.error('❌ Failed to initialize Firebase Admin SDK:', error);
      console.error('Private key format issue. Please ensure FIREBASE_PRIVATE_KEY is properly formatted with actual newlines.');
      // Don't throw error to let the app start - Firebase will be needed only for wallet features
      console.warn('⚠️ Continuing without Firebase Admin SDK - wallet features will not work');
      isFirebaseInitialized = false;
    }
  } else {
    console.error('❌ Firebase Admin credentials missing. Required: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY');
    console.warn('⚠️ Continuing without Firebase Admin SDK - wallet features will not work');
    isFirebaseInitialized = false;
  }
} else {
  // Firebase already initialized
  isFirebaseInitialized = true;
  db = getFirestore();
  auth = getAuth();
}

export const walletRouter = Router();

// Helper function to check if Firebase is available
function checkFirebaseAvailable(res: any) {
  if (!isFirebaseInitialized || !db || !auth) {
    res.status(503).json({ 
      error: "Wallet services are currently unavailable due to configuration issues. Please contact support." 
    });
    return false;
  }
  return true;
}

// Helper function to verify authenticated user
async function verifyAuth(idToken: string) {
  if (!auth) {
    throw new Error("Authentication service not available");
  }
  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    throw new Error("Invalid authentication token");
  }
}

// Helper function to check if user is admin
async function isAdmin(uid: string): Promise<boolean> {
  if (!db) {
    return false;
  }
  try {
    const userDoc = await db.collection('users').doc(uid).get();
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
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const authHeader = getHeaderString(req.headers.authorization);
    const idToken = authHeader?.replace('Bearer ', '');
    const { walletType, targetUserId } = req.body;
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (!walletType) {
      return res.status(400).json({ error: "Wallet type is required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const callerUid = decodedToken.uid;
    
    // Determine the target user ID for wallet creation
    let targetUid = callerUid; // Default to caller creating their own wallet
    
    // If targetUserId is provided, verify admin permissions
    if (targetUserId) {
      if (!(await isAdmin(callerUid))) {
        return res.status(403).json({ error: "Admin access required to create wallets for other users" });
      }
      targetUid = targetUserId;
    }
    
    // Platform wallet creation requires admin access and uses special ID
    if (walletType === "platform") {
      if (!(await isAdmin(callerUid))) {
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
    const existingWallet = await db.collection('wallets').doc(targetUid).get();
    if (existingWallet.exists) {
      return res.status(409).json({ error: "Wallet already exists" });
    }
    
    const walletData: InsertWallet = {
      balance: 0, // Already in minor units
      currency: "NGN",
      walletType,
      ...(walletType === "merchant" && { pendingSettlement: 0 }),
    };

    await db.collection('wallets').doc(targetUid).set({
      ...walletData,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    });
    
    res.json({ success: true, walletId: targetUid });
  } catch (error) {
    console.error("Error creating wallet:", error);
    res.status(500).json({ error: "Failed to create wallet" });
  }
});

// P2P Transfer endpoint (atomic and secure)
walletRouter.post('/api/wallet/transfer', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const authHeader = getHeaderString(req.headers.authorization);
    const idToken = authHeader?.replace('Bearer ', '');
    const idempotencyKey = getHeaderString(req.headers['idempotency-key']);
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
    const transferReference = idempotencyKey as string;
    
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
      
      const senderData = senderDoc.data();
      const receiverData = receiverDoc.data();
      
      if (!isValidWalletData(senderData)) {
        throw new Error("Invalid sender wallet data");
      }
      
      if (!isValidWalletData(receiverData)) {
        throw new Error("Invalid receiver wallet data");
      }
      
      const senderWallet: FirestoreWallet = { id: senderDoc.id, ...senderData };
      const receiverWallet: FirestoreWallet = { id: receiverDoc.id, ...receiverData };
      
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
        reference: transferReference as string,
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
    const errorMessage = error instanceof Error ? error.message : "Transfer failed";
    res.status(400).json({ error: errorMessage });
  }
});

// Platform wallet commission endpoint (admin only)
walletRouter.post('/api/wallet/add-commission', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const authHeader = getHeaderString(req.headers.authorization);
    const idToken = authHeader?.replace('Bearer ', '');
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
        const platformData = platformDoc.data();
        
        if (!isValidWalletData(platformData)) {
          throw new Error("Invalid platform wallet data");
        }
        
        const platformWallet: FirestoreWallet = { id: platformDoc.id, ...platformData };
        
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
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const { walletId } = req.params;
    const authHeader = getHeaderString(req.headers.authorization);
    const idToken = authHeader?.replace('Bearer ', '');
    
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
    
    const firestoreData = walletDoc.data();
    
    if (!isValidWalletData(firestoreData)) {
      return res.status(500).json({ error: "Invalid wallet data" });
    }
    
    const walletData: FirestoreWallet = { id: walletDoc.id, ...firestoreData };
    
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

// Order checkout with commission splitting (as per original requirements)
walletRouter.post('/api/wallet/order-checkout', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const idToken = getHeaderString(req.headers.authorization)?.replace('Bearer ', '');
    const idempotencyKey = getHeaderString(req.headers['idempotency-key']);
    const { orderId, merchantId, orderAmount, commissionRate = 0.15 } = req.body;
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (!orderId || !merchantId || !orderAmount) {
      return res.status(400).json({ error: "Order ID, merchant ID, and order amount are required" });
    }
    
    if (!idempotencyKey) {
      return res.status(400).json({ error: "Idempotency-Key header is required for order checkout" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const customerId = decodedToken.uid;
    
    if (orderAmount <= 0) {
      return res.status(400).json({ error: "Order amount must be positive" });
    }
    
    if (commissionRate < 0 || commissionRate > 1) {
      return res.status(400).json({ error: "Commission rate must be between 0 and 1" });
    }
    
    // Check for duplicate idempotency key
    const existingTransaction = await db.collection('transactions')
      .where('reference', '==', idempotencyKey)
      .limit(1)
      .get();
    
    if (!existingTransaction.empty) {
      return res.status(409).json({ error: "Order already processed (duplicate idempotency key)" });
    }
    
    // Amount is already in minor units (kobo) from frontend
    const orderAmountMinor = Math.round(orderAmount);
    const commissionAmountMinor = Math.round(orderAmountMinor * commissionRate);
    const merchantAmountMinor = orderAmountMinor - commissionAmountMinor;
    
    console.log(`💰 Order Checkout: ₦${orderAmount} | Commission ${(commissionRate * 100).toFixed(1)}% (₦${toMajorUnits(commissionAmountMinor)}) | Merchant gets ₦${toMajorUnits(merchantAmountMinor)}`);
    
    // Use atomic transaction for commission splitting (exactly as specified in requirements)
    await db.runTransaction(async (transaction) => {
      const customerWalletRef = db.collection('wallets').doc(customerId);
      const merchantWalletRef = db.collection('wallets').doc(merchantId);
      const platformWalletRef = db.collection('wallets').doc(PLATFORM_WALLET_ID);
      const orderRef = db.collection('orders').doc(orderId);
      
      // Get all documents (ALL READS FIRST before any writes)
      const [customerDoc, merchantDoc, platformDoc, orderDoc] = await Promise.all([
        transaction.get(customerWalletRef),
        transaction.get(merchantWalletRef),
        transaction.get(platformWalletRef),
        transaction.get(orderRef),
      ]);
      
      // Validate customer wallet exists and has sufficient balance
      if (!customerDoc.exists) {
        throw new Error("Customer wallet not found");
      }
      
      const customerWallet = { id: customerDoc.id, ...customerDoc.data() };
      if (!isValidWalletData(customerWallet)) {
        throw new Error("Invalid customer wallet data");
      }
      
      if (customerWallet.balance < orderAmountMinor) {
        throw new Error("Insufficient balance for order");
      }
      
      // Validate merchant wallet exists
      if (!merchantDoc.exists) {
        throw new Error("Merchant wallet not found");
      }
      
      const merchantWallet = { id: merchantDoc.id, ...merchantDoc.data() };
      if (!isValidWalletData(merchantWallet)) {
        throw new Error("Invalid merchant wallet data");
      }
      
      // Get or create platform wallet
      let platformWallet;
      if (!platformDoc.exists) {
        // Create platform wallet if it doesn't exist
        const platformWalletData: InsertWallet = {
          balance: commissionAmountMinor,
          totalCommissionEarned: commissionAmountMinor,
          currency: "NGN",
          walletType: "platform",
        };
        
        transaction.set(platformWalletRef, {
          ...platformWalletData,
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        });
        
        platformWallet = { id: PLATFORM_WALLET_ID, ...platformWalletData };
      } else {
        platformWallet = { id: platformDoc.id, ...platformDoc.data() };
        if (!isValidWalletData(platformWallet)) {
          throw new Error("Invalid platform wallet data");
        }
      }
      
      // Atomic updates (exactly as specified in requirements):
      // 1. Deduct order amount from customer
      transaction.update(customerWalletRef, {
        balance: customerWallet.balance - orderAmountMinor,
        lastUpdated: new Date().toISOString(),
      });
      
      // 2. Credit merchant with (amount - commission)
      transaction.update(merchantWalletRef, {
        balance: merchantWallet.balance + merchantAmountMinor,
        lastUpdated: new Date().toISOString(),
      });
      
      // 3. Credit platform wallet with commission
      if (platformDoc.exists) {
        transaction.update(platformWalletRef, {
          balance: platformWallet.balance + commissionAmountMinor,
          totalCommissionEarned: (platformWallet.totalCommissionEarned || 0) + commissionAmountMinor,
          lastUpdated: new Date().toISOString(),
        });
      }
      
      // Create transaction records
      const now = new Date().toISOString();
      const transactionId = `ORDER-${orderId}-${Date.now()}`;
      
      // Customer transaction (outgoing)
      const customerTransactionRef = db.collection('transactions').doc(`${transactionId}-CUSTOMER`);
      const customerTransactionData: InsertTransaction = {
        type: "order_payment",
        fromUserId: customerId,
        toUserId: merchantId,
        fromWalletId: customerId,
        toWalletId: merchantId,
        orderId: orderId,
        amount: orderAmountMinor,
        fee: commissionAmountMinor,
        currency: "NGN",
        status: "completed",
        reference: idempotencyKey,
        description: `Order payment for order #${orderId}`,
        paymentMethod: "wallet",
      };
      
      transaction.set(customerTransactionRef, {
        ...customerTransactionData,
        createdAt: now,
        updatedAt: now,
      });
      
      // Merchant transaction (incoming)
      const merchantTransactionRef = db.collection('transactions').doc(`${transactionId}-MERCHANT`);
      const merchantTransactionData: InsertTransaction = {
        type: "order_payment",
        fromUserId: customerId,
        toUserId: merchantId,
        fromWalletId: customerId,
        toWalletId: merchantId,
        orderId: orderId,
        amount: merchantAmountMinor,
        fee: 0,
        currency: "NGN",
        status: "completed",
        reference: idempotencyKey,
        description: `Payment received for order #${orderId} (after ${(commissionRate * 100).toFixed(1)}% commission)`,
        paymentMethod: "wallet",
      };
      
      transaction.set(merchantTransactionRef, {
        ...merchantTransactionData,
        createdAt: now,
        updatedAt: now,
      });
      
      // Platform commission transaction
      const commissionTransactionRef = db.collection('transactions').doc(`${transactionId}-COMMISSION`);
      const commissionTransactionData: InsertTransaction = {
        type: "commission",
        fromUserId: customerId,
        toWalletId: PLATFORM_WALLET_ID,
        orderId: orderId,
        amount: commissionAmountMinor,
        fee: 0,
        currency: "NGN",
        status: "completed",
        reference: idempotencyKey,
        description: `Platform commission (${(commissionRate * 100).toFixed(1)}%) for order #${orderId}`,
        paymentMethod: "wallet",
      };
      
      transaction.set(commissionTransactionRef, {
        ...commissionTransactionData,
        createdAt: now,
        updatedAt: now,
      });
      
      // Update order status to paid (server-side to avoid frontend permissions issues)
      if (orderDoc.exists) {
        transaction.update(orderRef, {
          paymentStatus: "paid",
          notes: `Paid via wallet: ${idempotencyKey}`,
          updatedAt: now,
        });
      }
    });
    
    console.log(`✅ Order checkout completed successfully for order #${orderId}`);
    res.json({ 
      success: true,
      orderAmount: toMajorUnits(orderAmountMinor),
      merchantAmount: toMajorUnits(merchantAmountMinor),
      commissionAmount: toMajorUnits(commissionAmountMinor),
      commissionRate: commissionRate
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error processing order checkout:", errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

