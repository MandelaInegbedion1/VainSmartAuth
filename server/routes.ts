import type { Express } from "express";
import { createServer, type Server } from "http";
import { ObjectStorageService } from "./objectStorage";
import { storage } from "./storage";
import { walletRouter } from "./wallet-routes";
import withdrawalRouter from "./withdrawal-routes";
import * as refundRoutes from "./refund-routes";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Object storage routes for file uploads
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error downloading object:", error);
      res.status(404).json({ error: "File not found" });
    }
  });
  // Wallet routes - secure server-side wallet operations
  app.use(walletRouter);
  
  // Withdrawal routes - merchant withdrawal management
  app.use(withdrawalRouter);
  
  // Refund routes - customer refund requests and admin approval
  app.post("/api/refund/request", refundRoutes.createRefundRequest);
  app.get("/api/refund/customer", refundRoutes.getCustomerRefunds);
  app.get("/api/refund/merchant", refundRoutes.getMerchantRefunds);
  app.get("/api/refund/admin/requests", refundRoutes.getAllRefunds);
  app.post("/api/refund/admin/approve/:refundId", refundRoutes.approveRefund);
  app.post("/api/refund/admin/reject/:refundId", refundRoutes.rejectRefund);

  // Admin product deletion endpoint
  app.delete("/api/admin/products/:productId", async (req, res) => {
    try {
      const { productId } = req.params;
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // Initialize Firebase Admin SDK
      const db = getFirestore();
      const auth = getAuth();
      
      // For now, allow any authenticated user (in production, check admin role)
      try {
        const idToken = authHeader.split('Bearer ')[1];
        await auth.verifyIdToken(idToken);
      } catch (authError) {
        return res.status(401).json({ error: "Invalid authentication token" });
      }

      // Delete the product document
      await db.collection('products').doc(productId).delete();
      
      console.log(`🗑️ Product deleted: ${productId}`);
      res.json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Payment verification endpoint for Paystack (Order payments and Wallet top-ups)
  app.post("/api/verify-payment", async (req, res) => {
    try {
      const { reference, paymentType } = req.body;
      const authHeader = req.headers.authorization;
      
      if (!reference) {
        return res.status(400).json({ error: "Payment reference is required" });
      }

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // Initialize Firebase Admin SDK instances
      const db = getFirestore();
      const auth = getAuth();
      
      // Verify Firebase ID token
      let authenticatedUserId: string;
      try {
        const idToken = authHeader.split('Bearer ')[1];
        const decodedToken = await auth.verifyIdToken(idToken);
        authenticatedUserId = decodedToken.uid;
      } catch (authError) {
        return res.status(401).json({ error: "Invalid authentication token" });
      }

      // Verify payment with Paystack
      const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok && data.status === true && data.data.status === 'success') {
        // Payment verified successfully
        console.log("Payment verified:", data.data);
        
        const amount = data.data.amount; // Amount in kobo (minor units)
        const customerEmail = data.data.customer?.email;
        
        // Validate Paystack response
        if (data.data.currency !== 'NGN' || amount <= 0) {
          return res.status(400).json({ 
            error: "Invalid payment currency or amount" 
          });
        }
        
        // Handle different payment types
        if (paymentType === 'wallet_topup') {
          // Validate that the reference belongs to the authenticated user
          // Expected format: wallet_topup_<userId>_<timestamp>
          const referencePattern = /^wallet_topup_([^_]+)_(\d+)$/;
          const match = reference.match(referencePattern);
          
          if (!match || match[1] !== authenticatedUserId) {
            return res.status(403).json({ 
              error: "Payment reference does not belong to authenticated user" 
            });
          }
          
          const userId = authenticatedUserId;
          console.log(`💰 Processing wallet top-up for user: ${userId}, amount: ₦${(amount / 100).toFixed(2)}`);
          
          try {
            // Process wallet top-up in a secure Firestore transaction with atomic idempotency
            let newBalance: number = 0;
            await db.runTransaction(async (transaction: any) => {
              // Atomic idempotency check using the reference as a unique key
              const paymentRecordRef = db.collection('processed_payments').doc(reference);
              const paymentRecordDoc = await transaction.get(paymentRecordRef);
              
              if (paymentRecordDoc.exists) {
                // Payment already processed - get the stored result
                const existingData = paymentRecordDoc.data();
                newBalance = existingData.newBalance;
                console.log(`💫 Payment already processed for reference: ${reference}`);
                return; // Exit transaction early
              }
              
              // Get or create user wallet
              const walletRef = db.collection('wallets').doc(userId);
              const walletDoc = await transaction.get(walletRef);
              
              let currentBalance = 0;
              if (walletDoc.exists) {
                currentBalance = walletDoc.data().balance || 0;
              } else {
                // Create new customer wallet
                const now = new Date().toISOString();
                transaction.set(walletRef, {
                  balance: 0,
                  currency: 'NGN',
                  walletType: 'customer',
                  createdAt: now,
                  lastUpdated: now,
                });
                console.log(`✅ Created new customer wallet for: ${userId}`);
              }
              
              // Update wallet balance
              newBalance = currentBalance + amount;
              transaction.update(walletRef, {
                balance: newBalance,
                lastUpdated: new Date().toISOString(),
              });
              
              // Create transaction record
              const transactionRef = db.collection('transactions').doc();
              transaction.set(transactionRef, {
                type: 'top_up',
                toUserId: userId,
                toWalletId: userId,
                amount,
                currency: 'NGN',
                status: 'completed',
                reference: reference,
                description: `Wallet top-up via Paystack`,
                paymentMethod: 'paystack',
                gatewayResponse: {
                  reference: data.data.reference,
                  status: data.data.status,
                  gateway_response: data.data.gateway_response,
                  paid_at: data.data.paid_at,
                  channel: data.data.channel,
                },
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
              
              // Mark payment as processed to prevent duplicate processing
              transaction.set(paymentRecordRef, {
                userId: userId,
                reference: reference,
                amount: amount,
                newBalance: newBalance,
                processedAt: new Date().toISOString(),
              });
              
              console.log(`✅ Wallet top-up completed - New balance: ₦${(newBalance / 100).toFixed(2)}`);
            });
            
            res.json({
              status: 'success',
              message: 'Wallet top-up successful',
              data: {
                ...data.data,
                newBalance: newBalance
              }
            });
          } catch (walletError) {
            console.error("❌ Error processing wallet top-up:", walletError);
            res.status(500).json({
              status: 'error',
              message: 'Payment verified but wallet top-up failed',
              error: walletError instanceof Error ? walletError.message : 'Unknown error'
            });
          }
        } else {
          // Regular order payment (existing functionality)
          console.log("💳 Processing order payment");
          
          // Here you would typically:
          // 1. Save the order to your database
          // 2. Update inventory
          // 3. Send confirmation email
          // 4. Create any necessary records
          
          res.json({
            status: 'success',
            message: 'Payment verified successfully',
            data: data.data
          });
        }
      } else {
        console.error("Payment verification failed:", data);
        res.status(400).json({
          status: 'failed',
          message: 'Payment verification failed',
          error: data.message || 'Unknown error'
        });
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({
        status: 'error',
        message: 'Internal server error during payment verification'
      });
    }
  });

  // Admin cleanup endpoint - NUCLEAR OPTION
  app.post("/api/admin/nuke-products", async (req, res) => {
    try {
      console.log("🚨 NUCLEAR CLEANUP: Removing ALL products from database...");
      
      // Import Firebase Admin SDK functions
      const admin = require('firebase-admin');
      const db = admin.firestore();
      
      // Get all products
      const productsRef = db.collection('products');
      const snapshot = await productsRef.get();
      
      console.log(`🗑️ Found ${snapshot.size} products to delete`);
      
      if (snapshot.size === 0) {
        return res.json({ success: true, removed: 0, message: "No products found to delete" });
      }
      
      // Delete in batches of 450 (Firestore limit is 500)
      const BATCH_SIZE = 450;
      let totalDeleted = 0;
      const errors = [];
      
      for (let i = 0; i < snapshot.docs.length; i += BATCH_SIZE) {
        const batch = db.batch();
        const chunk = snapshot.docs.slice(i, i + BATCH_SIZE);
        
        console.log(`🗑️ Processing batch ${Math.floor(i/BATCH_SIZE) + 1} of ${Math.ceil(snapshot.docs.length/BATCH_SIZE)} (${chunk.length} products)`);
        
        chunk.forEach((doc: any) => {
          batch.delete(doc.ref);
        });
        
        try {
          await batch.commit();
          totalDeleted += chunk.length;
          console.log(`✅ Batch ${Math.floor(i/BATCH_SIZE) + 1} deleted successfully (${chunk.length} products)`);
          
          // Small delay to avoid overwhelming Firestore
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error: any) {
          console.error(`❌ Error in batch ${Math.floor(i/BATCH_SIZE) + 1}:`, error);
          errors.push(`Batch ${Math.floor(i/BATCH_SIZE) + 1}: ${error.message || error}`);
        }
      }
      
      console.log(`🎯 NUCLEAR CLEANUP COMPLETE: Deleted ${totalDeleted} products`);
      
      res.json({
        success: true,
        removed: totalDeleted,
        errors: errors,
        message: `Successfully nuked ${totalDeleted} products from the database`
      });
      
    } catch (error: any) {
      console.error("❌ NUCLEAR CLEANUP FAILED:", error);
      res.status(500).json({
        success: false,
        error: error.message || error,
        message: "Failed to execute nuclear cleanup"
      });
    }
  });

  // Add subcategories to Nigeria categories
  app.post("/api/admin/add-subcategories", async (req, res) => {
    try {
      const admin = require('firebase-admin');
      const db = admin.firestore();
      
      const categoriesRef = db.collection('categories');
      const q = categoriesRef.where('country', '==', 'Nigeria');
      const snapshot = await q.get();
      
      const batch = db.batch();
      let count = 0;
      
      snapshot.docs.forEach((doc: any) => {
        const category = doc.data();
        const categoryName = category.name;
        let subcategories: string[] = [];
        let icon = "";
        
        switch(categoryName) {
          case "Phones/Mobile services":
            subcategories = ["Smartphones", "Feature Phones", "Tablets", "Smartwatches", "Phone Accessories", "Repairs & Services"];
            icon = "📱";
            break;
          case "Fashion/Clothing":
            subcategories = ["Men's Clothing", "Women's Clothing", "Kids' Clothing", "Shoes", "Bags", "Accessories", "Jewelry"];
            icon = "👗";
            break;
          case "Electronic products":
            subcategories = ["Laptops", "Desktops", "Cameras", "Audio Equipment", "Gaming Consoles", "Smart Home Devices"];
            icon = "💻";
            break;
          case "Food & Restaurants":
            subcategories = ["Fast Food", "Fine Dining", "Cafes", "Bakeries", "Groceries", "Organic Food"];
            icon = "🍔";
            break;
          case "Sports":
            subcategories = ["Fitness Equipment", "Sportswear", "Outdoor Gear", "Team Sports", "Water Sports"];
            icon = "⚽";
            break;
          case "Entertainment":
            subcategories = ["Movies & TV", "Music", "Gaming", "Books & Magazines", "Events & Tickets"];
            icon = "🎬";
            break;
        }
        
        if (subcategories.length > 0) {
          batch.update(doc.ref, {
            subcategories,
            icon,
            updatedAt: new Date().toISOString()
          });
          count++;
          console.log(`✅ Adding ${subcategories.length} subcategories to ${categoryName}`);
        }
      });
      
      if (count > 0) {
        await batch.commit();
        console.log(`✅ Successfully added subcategories to ${count} categories!`);
        res.json({ success: true, count, message: `Added subcategories to ${count} categories` });
      } else {
        res.json({ success: true, count: 0, message: 'No categories updated' });
      }
    } catch (error: any) {
      console.error('❌ Error adding subcategories:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  const httpServer = createServer(app);

  return httpServer;
}
