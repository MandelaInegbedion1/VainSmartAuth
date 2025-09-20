import type { Express } from "express";
import { createServer, type Server } from "http";
import { ObjectStorageService } from "./objectStorage";
import { storage } from "./storage";
import { walletRouter } from "./wallet-routes";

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

  // Payment verification endpoint for Paystack
  app.post("/api/verify-payment", async (req, res) => {
    try {
      const { reference } = req.body;
      
      if (!reference) {
        return res.status(400).json({ error: "Payment reference is required" });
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

  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  const httpServer = createServer(app);

  return httpServer;
}
