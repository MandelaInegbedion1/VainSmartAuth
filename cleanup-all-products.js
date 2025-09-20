// Emergency product cleanup script
// Run this in browser console on /admin page to remove ALL products

console.log("🚨 EMERGENCY PRODUCT CLEANUP STARTING...");

// Import the cleanup function
import { removeAllProducts } from './client/src/lib/firestore-products.js';

// Execute the cleanup
(async () => {
  try {
    console.log("🗑️ Executing removeAllProducts...");
    const result = await removeAllProducts();
    console.log(`✅ CLEANUP COMPLETE! Removed ${result.removed} products.`);
    
    if (result.errors.length > 0) {
      console.warn(`⚠️ ${result.errors.length} errors occurred:`, result.errors);
    }
    
    // Reload the page to reflect changes
    window.location.reload();
  } catch (error) {
    console.error("❌ CLEANUP FAILED:", error);
  }
})();