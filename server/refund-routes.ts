import { Request, Response } from "express";
import { getFirestore } from "firebase-admin/firestore";
import { getApps } from "firebase-admin/app";
import { 
  refundSchema,
  insertRefundSchema,
  type Refund,
  type InsertRefund,
  type Order,
  type Wallet,
  PLATFORM_WALLET_ID
} from "../shared/schema";
import { z } from "zod";
import { 
  notifyRefundApproved, 
  notifyRefundRejected, 
  notifyRefundProcessed,
  createNotification 
} from "./notification-service";

// Initialize Firebase connection (reuse existing if available)
let db: any = null;
if (getApps().length > 0) {
  db = getFirestore();
}

// Helper function to verify Firebase auth token and get user ID
async function verifyAuthToken(req: Request): Promise<string | null> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    
    // NEVER allow static admin tokens - security vulnerability
    if (token === 'admin-token') {
      throw new Error('Static admin tokens not allowed');
    }

    // TODO: Implement proper Firebase token verification
    // For now, return null to force proper authentication
    return null;
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return null;
  }
}

// SECURITY WARNING: This refund system has authentication vulnerabilities
// DO NOT USE IN PRODUCTION without implementing proper Firebase auth verification

// Helper function to check if user is admin
async function isAdmin(userId: string): Promise<boolean> {
  try {
    // TEMPORARY: Disable admin functionality for security
    console.warn('🚨 SECURITY WARNING: Admin refund functionality disabled due to auth vulnerabilities');
    return false;
    
    // TODO: Implement proper admin checking
    // const userDoc = await db.collection('users').doc(userId).get();
    // const userData = userDoc.data();
    // return userData?.role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}

// Create refund request
export async function createRefundRequest(req: Request, res: Response) {
  try {
    const userId = await verifyAuthToken(req);
    if (!userId || userId === 'admin') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate request body
    const createRefundSchema = insertRefundSchema.extend({
      orderId: z.string().min(1, "Order ID is required"),
      reason: z.string().min(1, "Refund reason is required")
    });

    const validation = createRefundSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Invalid refund data', 
        details: validation.error.errors 
      });
    }

    const { orderId, reason } = validation.data;

    // Get order details
    const orderDoc = await db.collection('orders').doc(orderId).get();
    if (!orderDoc.exists) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderDoc.data() as Order;

    // Verify user owns this order
    if (order.customerId !== userId) {
      return res.status(403).json({ error: 'Not authorized to refund this order' });
    }

    // Check if order is eligible for refund
    const eligibleStatuses = ['cancelled', 'rejected'];
    const eligibleOrderStatuses = ['delivered']; // For returned items

    if (!eligibleStatuses.includes(order.orderStatus) && 
        !(eligibleOrderStatuses.includes(order.orderStatus) && order.paymentStatus === 'paid')) {
      return res.status(400).json({ 
        error: 'Order is not eligible for refund',
        details: `Order status: ${order.orderStatus}, Payment status: ${order.paymentStatus}`
      });
    }

    // Check if refund already exists
    if (order.refundStatus !== 'none') {
      return res.status(400).json({ 
        error: 'Refund already exists for this order',
        currentStatus: order.refundStatus
      });
    }

    // Calculate refund amounts (orders are already in whole currency units)
    const refundAmount = Math.round(order.grossTotal); 
    const commissionReversed = Math.round(order.platformEarnings || 0); 
    const merchantDeduction = Math.round(order.merchantEarnings || 0);

    // Create refund document
    const refundData: Omit<Refund, 'id'> = {
      orderId,
      customerId: order.customerId,
      merchantId: order.merchantId,
      refundAmount,
      commissionReversed,
      reason,
      status: 'pending',
      requestedBy: 'customer',
      originalOrderAmount: refundAmount,
      merchantDeduction,
      customerCredit: refundAmount,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save refund request
    const refundRef = await db.collection('refunds').add(refundData);
    
    // Update order refund status
    await orderDoc.ref.update({
      refundStatus: 'requested',
      updatedAt: new Date().toISOString()
    });

    // Notify admin about new refund request
    await createNotification({
      userId: 'admin', // This would be actual admin ID in production
      type: 'system',
      title: 'New Refund Request',
      message: `Customer ${order.customerId} requested refund for Order #${orderId.slice(-8)}`,
      data: { refundId: refundRef.id, orderId, amount: refundAmount },
      priority: 'high'
    });

    console.log(`💰 Refund Request Created: ${refundRef.id} for Order ${orderId} - ₦${(refundAmount / 100).toFixed(2)}`);

    res.json({
      success: true,
      refundId: refundRef.id,
      message: 'Refund request created successfully'
    });

  } catch (error) {
    console.error('Error creating refund request:', error);
    res.status(500).json({ 
      error: 'Failed to create refund request',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Get customer's refund requests
export async function getCustomerRefunds(req: Request, res: Response) {
  try {
    const userId = await verifyAuthToken(req);
    if (!userId || userId === 'admin') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const refundsSnapshot = await db.collection('refunds')
      .where('customerId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const refunds = refundsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    })) as Refund[];

    res.json(refunds);

  } catch (error) {
    console.error('Error fetching customer refunds:', error);
    res.status(500).json({ 
      error: 'Failed to fetch refunds',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Get merchant's refund requests
export async function getMerchantRefunds(req: Request, res: Response) {
  try {
    const userId = await verifyAuthToken(req);
    if (!userId || userId === 'admin') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const refundsSnapshot = await db.collection('refunds')
      .where('merchantId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const refunds = refundsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    })) as Refund[];

    res.json(refunds);

  } catch (error) {
    console.error('Error fetching merchant refunds:', error);
    res.status(500).json({ 
      error: 'Failed to fetch refunds',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Admin: Get all refund requests
export async function getAllRefunds(req: Request, res: Response) {
  try {
    const userId = await verifyAuthToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const isUserAdmin = await isAdmin(userId);
    if (!isUserAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const refundsSnapshot = await db.collection('refunds')
      .orderBy('createdAt', 'desc')
      .get();

    const refunds = refundsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    })) as Refund[];

    res.json(refunds);

  } catch (error) {
    console.error('Error fetching all refunds:', error);
    res.status(500).json({ 
      error: 'Failed to fetch refunds',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Admin: Approve refund with atomic wallet operations
export async function approveRefund(req: Request, res: Response) {
  try {
    const userId = await verifyAuthToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const isUserAdmin = await isAdmin(userId);
    if (!isUserAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { refundId } = req.params;
    if (!refundId) {
      return res.status(400).json({ error: 'Refund ID is required' });
    }

    // Get refund details
    const refundDoc = await db.collection('refunds').doc(refundId).get();
    if (!refundDoc.exists) {
      return res.status(404).json({ error: 'Refund not found' });
    }

    const refund = refundDoc.data() as Refund;

    // Check if already processed
    if (refund.status !== 'pending') {
      return res.status(400).json({ 
        error: 'Refund already processed',
        currentStatus: refund.status 
      });
    }

    // Perform atomic wallet operations
    await db.runTransaction(async (transaction: any) => {
      // Get all wallet documents
      const customerWalletRef = db.collection('wallets').doc(refund.customerId);
      const merchantWalletRef = db.collection('wallets').doc(refund.merchantId);
      const platformWalletRef = db.collection('wallets').doc(PLATFORM_WALLET_ID);
      
      const [customerWalletDoc, merchantWalletDoc, platformWalletDoc] = await Promise.all([
        transaction.get(customerWalletRef),
        transaction.get(merchantWalletRef),
        transaction.get(platformWalletRef)
      ]);

      // Initialize wallets if they don't exist
      const customerWallet: Wallet = customerWalletDoc.exists 
        ? customerWalletDoc.data() as Wallet
        : {
            id: refund.customerId,
            balance: 0,
            currency: 'NGN',
            walletType: 'customer',
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString()
          };

      const merchantWallet: Wallet = merchantWalletDoc.exists 
        ? merchantWalletDoc.data() as Wallet
        : {
            id: refund.merchantId,
            balance: 0,
            currency: 'NGN',
            walletType: 'merchant',
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString()
          };

      const platformWallet: Wallet = platformWalletDoc.exists 
        ? platformWalletDoc.data() as Wallet
        : {
            id: PLATFORM_WALLET_ID,
            balance: 0,
            currency: 'NGN',
            walletType: 'platform',
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString()
          };

      // Calculate new balances
      const newCustomerBalance = customerWallet.balance + refund.customerCredit;
      const newMerchantBalance = Math.max(0, merchantWallet.balance - refund.merchantDeduction);
      const newPlatformBalance = Math.max(0, platformWallet.balance - refund.commissionReversed);

      // Update customer wallet (credit refund)
      transaction.set(customerWalletRef, {
        ...customerWallet,
        balance: newCustomerBalance,
        lastUpdated: new Date().toISOString()
      });

      // Update merchant wallet (debit if they were credited)
      transaction.set(merchantWalletRef, {
        ...merchantWallet,
        balance: newMerchantBalance,
        lastUpdated: new Date().toISOString()
      });

      // Update platform wallet (reverse commission)
      transaction.set(platformWalletRef, {
        ...platformWallet,
        balance: newPlatformBalance,
        lastUpdated: new Date().toISOString()
      });

      // Update refund status
      transaction.update(refundDoc.ref, {
        status: 'approved',
        processedBy: userId,
        processedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // Update order refund status
      const orderRef = db.collection('orders').doc(refund.orderId);
      transaction.update(orderRef, {
        refundStatus: 'approved',
        paymentStatus: 'refunded',
        updatedAt: new Date().toISOString()
      });
    });

    // Send notifications
    await Promise.all([
      notifyRefundApproved(refund.customerId, refund.refundAmount / 100, refund.orderId),
      notifyRefundProcessed(refund.merchantId, refund.refundAmount / 100, refund.orderId),
    ]);

    console.log(`✅ Refund Approved: ${refundId} for ₦${(refund.refundAmount / 100).toFixed(2)} - Order ${refund.orderId}`);

    res.json({
      success: true,
      message: 'Refund approved and processed successfully'
    });

  } catch (error) {
    console.error('Error approving refund:', error);
    res.status(500).json({ 
      error: 'Failed to approve refund',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Admin: Reject refund
export async function rejectRefund(req: Request, res: Response) {
  try {
    const userId = await verifyAuthToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const isUserAdmin = await isAdmin(userId);
    if (!isUserAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { refundId } = req.params;
    const { rejectionReason } = req.body;

    if (!refundId) {
      return res.status(400).json({ error: 'Refund ID is required' });
    }

    if (!rejectionReason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    // Get refund details
    const refundDoc = await db.collection('refunds').doc(refundId).get();
    if (!refundDoc.exists) {
      return res.status(404).json({ error: 'Refund not found' });
    }

    const refund = refundDoc.data() as Refund;

    // Check if already processed
    if (refund.status !== 'pending') {
      return res.status(400).json({ 
        error: 'Refund already processed',
        currentStatus: refund.status 
      });
    }

    // Update refund status
    await refundDoc.ref.update({
      status: 'rejected',
      rejectionReason,
      processedBy: userId,
      processedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Update order refund status
    await db.collection('orders').doc(refund.orderId).update({
      refundStatus: 'rejected',
      updatedAt: new Date().toISOString()
    });

    // Notify customer about rejection
    await notifyRefundRejected(refund.customerId, refund.refundAmount / 100, refund.orderId, rejectionReason);

    console.log(`❌ Refund Rejected: ${refundId} - Reason: ${rejectionReason}`);

    res.json({
      success: true,
      message: 'Refund rejected successfully'
    });

  } catch (error) {
    console.error('Error rejecting refund:', error);
    res.status(500).json({ 
      error: 'Failed to reject refund',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}