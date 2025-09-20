import { Router } from "express";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { z } from "zod";
import { insertWithdrawalRequestSchema, PLATFORM_WALLET_ID } from "@shared/schema";

// Initialize Firebase Admin SDK if not already initialized and credentials are available
let isFirebaseInitialized = false;
let db: any = null;
let auth: any = null;

if (getApps().length === 0) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  
  if (projectId && clientEmail && privateKey) {
    console.log('🔧 Initializing Firebase Admin SDK (Withdrawal Routes)...');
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
      // Don't throw error to let the app start - Firebase will be needed only for withdrawal features
      console.warn('⚠️ Continuing without Firebase Admin SDK - withdrawal features will not work');
      isFirebaseInitialized = false;
    }
  } else {
    console.error('❌ Firebase Admin credentials missing. Required: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY');
    console.warn('⚠️ Continuing without Firebase Admin SDK - withdrawal features will not work');
    isFirebaseInitialized = false;
  }
} else {
  // Firebase already initialized
  isFirebaseInitialized = true;
  db = getFirestore();
  auth = getAuth();
}

const withdrawalRouter = Router();

// Helper to get header string safely
const getHeaderString = (header: string | string[] | undefined): string | undefined => {
  if (typeof header === 'string') {
    return header;
  }
  if (Array.isArray(header) && header.length > 0) {
    return header[0];
  }
  return undefined;
};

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

// Helper to check Firebase availability
const checkFirebaseAvailable = (res: any) => {
  if (!isFirebaseInitialized || !db || !auth) {
    res.status(503).json({ 
      error: "Withdrawal services are currently unavailable due to configuration issues. Please contact support." 
    });
    return false;
  }
  return true;
};

// Convert minor units (kobo) to major units (NGN)
const toMajorUnits = (amountInKobo: number): number => {
  return Math.round(amountInKobo) / 100;
};

// Convert major units (NGN) to minor units (kobo)
const toMinorUnits = (amountInNGN: number): number => {
  return Math.round(amountInNGN * 100);
};

// GET /api/withdrawal/requests - Get withdrawal requests for authenticated merchant
withdrawalRouter.get('/api/withdrawal/requests', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const idToken = getHeaderString(req.headers.authorization)?.replace('Bearer ', '');
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const merchantId = decodedToken.uid;
    
    // Get withdrawal requests for this merchant
    const requestsSnapshot = await db.collection('withdrawalRequests')
      .where('merchantId', '==', merchantId)
      .orderBy('createdAt', 'desc')
      .get();
    
    const requests = requestsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
      // Convert amounts to major units for display
      amount: toMajorUnits(doc.data().amount)
    }));
    
    res.json(requests);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error fetching withdrawal requests:", errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

// POST /api/withdrawal/request - Create new withdrawal request
withdrawalRouter.post('/api/withdrawal/request', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const idToken = getHeaderString(req.headers.authorization)?.replace('Bearer ', '');
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    const merchantId = decodedToken.uid;
    
    // Validate request body
    const validationSchema = z.object({
      amount: z.number().positive("Amount must be positive"),
      notes: z.string().optional(),
    });
    
    const validation = validationSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: "Invalid request data", 
        details: validation.error.issues 
      });
    }
    
    const { amount, notes } = validation.data;
    const amountInMinorUnits = toMinorUnits(amount);
    
    // Check merchant wallet balance
    const merchantWalletRef = db.collection('wallets').doc(merchantId);
    const merchantWalletSnap = await merchantWalletRef.get();
    
    if (!merchantWalletSnap.exists) {
      return res.status(404).json({ error: "Merchant wallet not found" });
    }
    
    const merchantWallet = merchantWalletSnap.data();
    if (!merchantWallet || merchantWallet.balance < amountInMinorUnits) {
      return res.status(400).json({ 
        error: "Insufficient balance",
        availableBalance: merchantWallet ? toMajorUnits(merchantWallet.balance) : 0
      });
    }
    
    // Get merchant details for bank information
    const merchantSnapshot = await db.collection('merchants').doc(merchantId).get();
    if (!merchantSnapshot.exists) {
      return res.status(404).json({ error: "Merchant profile not found" });
    }
    
    const merchantData = merchantSnapshot.data();
    if (!merchantData?.bankAccountDetails) {
      return res.status(400).json({ error: "Bank account details not found in merchant profile" });
    }
    
    // Check for pending withdrawal requests
    const pendingRequestsSnapshot = await db.collection('withdrawalRequests')
      .where('merchantId', '==', merchantId)
      .where('status', 'in', ['pending', 'approved', 'processing'])
      .get();
    
    if (!pendingRequestsSnapshot.empty) {
      return res.status(400).json({ 
        error: "You have a pending withdrawal request. Please wait for it to be processed." 
      });
    }
    
    // Create withdrawal request
    const withdrawalRequest = {
      merchantId,
      amount: amountInMinorUnits,
      currency: "NGN",
      bankDetails: merchantData.bankAccountDetails,
      status: "pending" as const,
      requestedAt: new Date().toISOString(),
      notes: notes || "",
      createdAt: new Date().toISOString(),
    };
    
    const docRef = await db.collection('withdrawalRequests').add(withdrawalRequest);
    
    // Create notification for the merchant
    await db.collection('notifications').add({
      userId: merchantId,
      type: "system",
      title: "Withdrawal Request Submitted",
      message: `Your withdrawal request for ₦${amount.toLocaleString()} has been submitted and is pending review.`,
      data: {
        withdrawalRequestId: docRef.id,
        amount: amount,
        currency: "NGN",
      },
      read: false,
      emailSent: false,
      smsSent: false,
      pushSent: false,
      priority: "medium",
      createdAt: new Date().toISOString(),
    });
    
    // Create notification for admins (system notification)
    const adminNotification = {
      userId: "admin", // Special ID for admin notifications
      type: "system",
      title: "New Withdrawal Request",
      message: `Merchant ${merchantData.businessName} has requested withdrawal of ₦${amount.toLocaleString()}.`,
      data: {
        withdrawalRequestId: docRef.id,
        merchantId,
        merchantName: merchantData.businessName,
        amount: amount,
        currency: "NGN",
      },
      read: false,
      emailSent: false,
      smsSent: false,
      pushSent: false,
      priority: "high",
      createdAt: new Date().toISOString(),
    };
    
    await db.collection('notifications').add(adminNotification);
    
    console.log(`💸 Withdrawal Request Created: Merchant ${merchantId} requested ₦${amount}`);
    
    res.json({
      success: true,
      requestId: docRef.id,
      amount: amount,
      status: "pending",
      message: "Withdrawal request submitted successfully. You will be notified once it's reviewed."
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error creating withdrawal request:", errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

// Admin routes for managing withdrawal requests

// GET /api/withdrawal/admin/requests - Get all withdrawal requests (admin only)
withdrawalRouter.get('/api/withdrawal/admin/requests', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const idToken = getHeaderString(req.headers.authorization)?.replace('Bearer ', '');
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    
    // Check if user is admin
    const userDoc = await db.collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    const status = req.query.status as string;
    let query = db.collection('withdrawalRequests').orderBy('createdAt', 'desc');
    
    if (status && ['pending', 'approved', 'rejected', 'processing', 'completed'].includes(status)) {
      query = query.where('status', '==', status);
    }
    
    const requestsSnapshot = await query.get();
    const requests = [];
    
    for (const doc of requestsSnapshot.docs) {
      const requestData = doc.data();
      
      // Get merchant details
      const merchantDoc = await db.collection('merchants').doc(requestData.merchantId).get();
      const merchantData = merchantDoc.exists ? merchantDoc.data() : null;
      
      requests.push({
        id: doc.id,
        ...requestData,
        // Convert amounts to major units for display
        amount: toMajorUnits(requestData.amount),
        merchantName: merchantData?.businessName || 'Unknown Merchant',
        merchantEmail: merchantData?.email || '',
        merchantPhone: merchantData?.phone || '',
      });
    }
    
    res.json(requests);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error fetching admin withdrawal requests:", errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

// POST /api/withdrawal/admin/approve - Approve withdrawal request (admin only)
withdrawalRouter.post('/api/withdrawal/admin/approve', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const idToken = getHeaderString(req.headers.authorization)?.replace('Bearer ', '');
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    
    // Check if user is admin
    const userDoc = await db.collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    const { requestId, notes } = req.body;
    
    if (!requestId) {
      return res.status(400).json({ error: "Request ID is required" });
    }
    
    // Get withdrawal request
    const requestRef = db.collection('withdrawalRequests').doc(requestId);
    const requestSnap = await requestRef.get();
    
    if (!requestSnap.exists) {
      return res.status(404).json({ error: "Withdrawal request not found" });
    }
    
    const requestData = requestSnap.data();
    if (requestData?.status !== 'pending') {
      return res.status(400).json({ error: "Only pending requests can be approved" });
    }
    
    // Use atomic transaction to update wallet and request
    await db.runTransaction(async (transaction: any) => {
      const merchantWalletRef = db.collection('wallets').doc(requestData.merchantId);
      const merchantWalletSnap = await transaction.get(merchantWalletRef);
      
      if (!merchantWalletSnap.exists) {
        throw new Error("Merchant wallet not found");
      }
      
      const merchantWallet = merchantWalletSnap.data();
      if (!merchantWallet || merchantWallet.balance < requestData.amount) {
        throw new Error("Insufficient merchant wallet balance");
      }
      
      // Update withdrawal request status
      transaction.update(requestRef, {
        status: 'approved',
        processedAt: new Date().toISOString(),
        processedBy: decodedToken.uid,
        notes: notes || '',
        updatedAt: new Date().toISOString(),
      });
      
      // Deduct amount from merchant wallet
      transaction.update(merchantWalletRef, {
        balance: merchantWallet.balance - requestData.amount,
        lastUpdated: new Date().toISOString(),
      });
      
      // Create transaction record
      const transactionId = db.collection('transactions').doc().id;
      transaction.set(db.collection('transactions').doc(transactionId), {
        id: transactionId,
        type: 'withdrawal',
        fromWalletId: requestData.merchantId,
        fromUserId: requestData.merchantId,
        amount: requestData.amount,
        currency: 'NGN',
        status: 'completed',
        reference: `WR-${requestId}`,
        description: `Withdrawal request approval - ${requestData.bankDetails.bankName} ${requestData.bankDetails.accountNumber}`,
        metadata: {
          withdrawalRequestId: requestId,
          bankDetails: requestData.bankDetails,
        },
        createdAt: new Date().toISOString(),
      });
    });
    
    // Get merchant details for notification
    const merchantDoc = await db.collection('merchants').doc(requestData.merchantId).get();
    const merchantData = merchantDoc.data();
    
    // Create notification for merchant
    await db.collection('notifications').add({
      userId: requestData.merchantId,
      type: "withdrawal_approved",
      title: "Withdrawal Request Approved",
      message: `Your withdrawal request of ₦${toMajorUnits(requestData.amount).toLocaleString()} has been approved and will be processed shortly.`,
      data: {
        withdrawalRequestId: requestId,
        amount: toMajorUnits(requestData.amount),
        currency: "NGN",
        bankDetails: requestData.bankDetails,
      },
      read: false,
      emailSent: false,
      smsSent: false,
      pushSent: false,
      priority: "high",
      createdAt: new Date().toISOString(),
    });
    
    console.log(`✅ Withdrawal Approved: Request ${requestId} for ₦${toMajorUnits(requestData.amount)} approved by admin ${decodedToken.uid}`);
    
    res.json({
      success: true,
      message: "Withdrawal request approved successfully",
      requestId,
      amount: toMajorUnits(requestData.amount),
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error approving withdrawal request:", errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

// POST /api/withdrawal/admin/reject - Reject withdrawal request (admin only)
withdrawalRouter.post('/api/withdrawal/admin/reject', async (req, res) => {
  if (!checkFirebaseAvailable(res)) return;
  
  try {
    const idToken = getHeaderString(req.headers.authorization)?.replace('Bearer ', '');
    
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const decodedToken = await verifyAuth(idToken);
    
    // Check if user is admin
    const userDoc = await db.collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    const { requestId, rejectionReason } = req.body;
    
    if (!requestId || !rejectionReason) {
      return res.status(400).json({ error: "Request ID and rejection reason are required" });
    }
    
    // Get withdrawal request
    const requestRef = db.collection('withdrawalRequests').doc(requestId);
    const requestSnap = await requestRef.get();
    
    if (!requestSnap.exists) {
      return res.status(404).json({ error: "Withdrawal request not found" });
    }
    
    const requestData = requestSnap.data();
    if (requestData?.status !== 'pending') {
      return res.status(400).json({ error: "Only pending requests can be rejected" });
    }
    
    // Update withdrawal request status
    await requestRef.update({
      status: 'rejected',
      processedAt: new Date().toISOString(),
      processedBy: decodedToken.uid,
      rejectionReason,
      updatedAt: new Date().toISOString(),
    });
    
    // Create notification for merchant
    await db.collection('notifications').add({
      userId: requestData.merchantId,
      type: "withdrawal_rejected",
      title: "Withdrawal Request Rejected",
      message: `Your withdrawal request of ₦${toMajorUnits(requestData.amount).toLocaleString()} was rejected. Reason: ${rejectionReason}`,
      data: {
        withdrawalRequestId: requestId,
        amount: toMajorUnits(requestData.amount),
        currency: "NGN",
        rejectionReason,
      },
      read: false,
      emailSent: false,
      smsSent: false,
      pushSent: false,
      priority: "high",
      createdAt: new Date().toISOString(),
    });
    
    console.log(`❌ Withdrawal Rejected: Request ${requestId} for ₦${toMajorUnits(requestData.amount)} rejected by admin ${decodedToken.uid}`);
    
    res.json({
      success: true,
      message: "Withdrawal request rejected",
      requestId,
      rejectionReason,
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error rejecting withdrawal request:", errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

export default withdrawalRouter;