import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc,
  query, 
  where,
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import type { Promotion, InsertPromotion } from '@shared/schema';

// Create a new promotion
export async function createPromotion(promotion: InsertPromotion): Promise<string> {
  const now = new Date().toISOString();
  
  const promotionData = {
    ...promotion,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(collection(db, 'promotions'), promotionData);
  console.log('✅ Promotion created with ID:', docRef.id);
  return docRef.id;
}

// Get all promotions (admin view)
export async function getAllPromotions(): Promise<Promotion[]> {
  const promotionsRef = collection(db, 'promotions');
  const q = query(promotionsRef);
  const snapshot = await getDocs(q);
  
  const promotions = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Promotion));
  
  // Sort manually in JavaScript to avoid index requirement
  return promotions.sort((a, b) => {
    const aTime = new Date(a.createdAt || "").getTime();
    const bTime = new Date(b.createdAt || "").getTime();
    return bTime - aTime; // Descending order (newest first)
  });
}

// Get promotions by country
export async function getPromotionsByCountry(country: string): Promise<Promotion[]> {
  const promotionsRef = collection(db, 'promotions');
  const q = query(
    promotionsRef,
    where('country', '==', country),
    where('status', '==', 'approved'),
    where('isActive', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const promotions = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Promotion));
  
  // Sort manually in JavaScript to avoid index requirement
  return promotions.sort((a, b) => {
    const aTime = new Date(a.createdAt || "").getTime();
    const bTime = new Date(b.createdAt || "").getTime();
    return bTime - aTime; // Descending order (newest first)
  });
}

// Get promotions by merchant
export async function getPromotionsByMerchant(merchantId: string): Promise<Promotion[]> {
  const promotionsRef = collection(db, 'promotions');
  const q = query(
    promotionsRef,
    where('merchantId', '==', merchantId)
  );
  
  const snapshot = await getDocs(q);
  const promotions = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Promotion));
  
  // Sort manually in JavaScript to avoid index requirement
  return promotions.sort((a, b) => {
    const aTime = new Date(a.createdAt || "").getTime();
    const bTime = new Date(b.createdAt || "").getTime();
    return bTime - aTime; // Descending order (newest first)
  });
}

// Get pending promotions (admin review)
export async function getPendingPromotions(): Promise<Promotion[]> {
  const promotionsRef = collection(db, 'promotions');
  const q = query(
    promotionsRef,
    where('status', '==', 'pending_approval')
  );
  
  const snapshot = await getDocs(q);
  const promotions = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Promotion));
  
  // Sort manually in JavaScript to avoid index requirement
  return promotions.sort((a, b) => {
    const aTime = new Date(a.createdAt || "").getTime();
    const bTime = new Date(b.createdAt || "").getTime();
    return bTime - aTime; // Descending order (newest first)
  });
}

// Get a single promotion by ID
export async function getPromotionById(promotionId: string): Promise<Promotion | null> {
  const promotionDoc = await getDoc(doc(db, 'promotions', promotionId));
  
  if (!promotionDoc.exists()) {
    return null;
  }
  
  return {
    id: promotionDoc.id,
    ...promotionDoc.data()
  } as Promotion;
}

// Update promotion
export async function updatePromotion(promotionId: string, updates: Partial<Promotion>): Promise<void> {
  const promotionRef = doc(db, 'promotions', promotionId);
  await updateDoc(promotionRef, {
    ...updates,
    updatedAt: new Date().toISOString()
  });
  console.log('✅ Promotion updated:', promotionId);
}

// Approve promotion (admin only)
export async function approvePromotion(promotionId: string, adminUid: string): Promise<void> {
  const promotionRef = doc(db, 'promotions', promotionId);
  const now = new Date().toISOString();
  
  await updateDoc(promotionRef, {
    status: 'approved',
    approvedBy: adminUid,
    approvedAt: now,
    rejectedBy: null,
    rejectedAt: null,
    rejectionReason: null,
    updatedAt: now
  });
  
  console.log('✅ Promotion approved:', promotionId);
}

// Reject promotion (admin only)
export async function rejectPromotion(
  promotionId: string, 
  adminUid: string, 
  reason: string
): Promise<void> {
  const promotionRef = doc(db, 'promotions', promotionId);
  const now = new Date().toISOString();
  
  await updateDoc(promotionRef, {
    status: 'rejected',
    rejectedBy: adminUid,
    rejectedAt: now,
    rejectionReason: reason,
    approvedBy: null,
    approvedAt: null,
    updatedAt: now
  });
  
  console.log('✅ Promotion rejected:', promotionId);
}

// Delete promotion
export async function deletePromotion(promotionId: string): Promise<void> {
  await deleteDoc(doc(db, 'promotions', promotionId));
  console.log('✅ Promotion deleted:', promotionId);
}

// Activate promotion (start the sale)
export async function activatePromotion(promotionId: string): Promise<void> {
  const promotion = await getPromotionById(promotionId);
  
  if (!promotion) {
    throw new Error('Promotion not found');
  }
  
  if (promotion.status !== 'approved') {
    throw new Error('Only approved promotions can be activated');
  }
  
  const now = new Date();
  const startDate = new Date(promotion.startDate);
  
  if (now < startDate) {
    throw new Error('Cannot activate promotion before start date');
  }
  
  const promotionRef = doc(db, 'promotions', promotionId);
  await updateDoc(promotionRef, {
    isActive: true,
    updatedAt: new Date().toISOString()
  });
  
  console.log('✅ Promotion activated:', promotionId);
}

// Deactivate promotion (end the sale)
export async function deactivatePromotion(promotionId: string): Promise<void> {
  const promotionRef = doc(db, 'promotions', promotionId);
  await updateDoc(promotionRef, {
    isActive: false,
    updatedAt: new Date().toISOString()
  });
  
  console.log('✅ Promotion deactivated:', promotionId);
}

// Check and update expired promotions (run on app load or periodic check)
export async function checkExpiredPromotions(): Promise<void> {
  const promotionsRef = collection(db, 'promotions');
  const q = query(
    promotionsRef,
    where('isActive', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const now = new Date();
  
  for (const docSnapshot of snapshot.docs) {
    const promotion = { id: docSnapshot.id, ...docSnapshot.data() } as Promotion;
    const endDate = new Date(promotion.endDate);
    
    if (now > endDate) {
      // Expire the promotion
      await updateDoc(doc(db, 'promotions', promotion.id), {
        isActive: false,
        status: 'expired',
        updatedAt: new Date().toISOString()
      });
      console.log('⏰ Promotion expired:', promotion.id);
    }
  }
}

// Apply promotion to products
export async function applyPromotionToProducts(
  promotionId: string, 
  productIds: string[], 
  discountPercentage: number,
  endDate: string
): Promise<void> {
  const { updateProduct } = await import('./firestore-products');
  
  for (const productId of productIds) {
    // Get current product to calculate discount price
    const productDoc = await getDoc(doc(db, 'products', productId));
    
    if (!productDoc.exists()) continue;
    
    const product = productDoc.data();
    const discountPrice = product.price * (1 - discountPercentage / 100);
    
    await updateProduct(productId, {
      discountPrice,
      isFlashSale: true,
      flashSaleEndDate: endDate,
      promotionId
    });
  }
  
  console.log(`✅ Applied promotion ${promotionId} to ${productIds.length} products`);
}

// Remove promotion from products
export async function removePromotionFromProducts(productIds: string[]): Promise<void> {
  const { updateProduct } = await import('./firestore-products');
  
  for (const productId of productIds) {
    await updateProduct(productId, {
      discountPrice: undefined,
      isFlashSale: false,
      flashSaleEndDate: undefined,
      promotionId: undefined
    });
  }
  
  console.log(`✅ Removed promotion from ${productIds.length} products`);
}
