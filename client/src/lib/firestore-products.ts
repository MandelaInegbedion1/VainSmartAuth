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
  writeBatch
} from "firebase/firestore";
import { db } from "./firebase";
import { categories } from "@shared/schema";
import type { Product, InsertProduct, CartItem, InsertCartItem, WishlistItem, InsertWishlistItem, Review, InsertReview, Category, InsertCategory, Order, InsertOrder } from "@shared/schema";

const PRODUCTS_COLLECTION = "products";
const CATEGORIES_COLLECTION = "categories";
const CART_ITEMS_COLLECTION = "cart_items";
const WISHLIST_COLLECTION = "wishlist";
const REVIEWS_COLLECTION = "reviews";
const ORDERS_COLLECTION = "orders";

// ============ PRODUCTS ============

export const createProduct = async (product: InsertProduct): Promise<string> => {
  console.log("🚀 createProduct called with:", product);
  try {
    const productData = {
      ...product,
      status: product.status || "pending_approval", // Default to pending approval
      deleted: false, // Ensure products are not deleted by default
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    console.log("💾 About to save product data:", productData);
    
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), productData);
    console.log("✅ Product created successfully with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("❌ Error in createProduct:", error);
    throw error;
  }
};

export const updateProduct = async (productId: string, product: Partial<InsertProduct>): Promise<void> => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    ...product,
    updatedAt: new Date().toISOString(),
  });
};

export const deleteProduct = async (productId: string): Promise<void> => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    deleted: true,
    updatedAt: new Date().toISOString(),
  });
};

// Restore a deleted product (set deleted to false)
export const restoreProduct = async (productId: string): Promise<void> => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    deleted: false,
    updatedAt: new Date().toISOString(),
  });
};

// Get products with active flash sales by country
export const getActiveFlashSales = async (country: string): Promise<Product[]> => {
  const productsRef = collection(db, PRODUCTS_COLLECTION);
  const now = new Date().toISOString();
  
  const q = query(
    productsRef,
    where('country', '==', country),
    where('status', '==', 'published'),
    where('deleted', '==', false),
    where('isFlashSale', '==', true),
    orderBy('flashSaleEndDate', 'asc')
  );
  
  const snapshot = await getDocs(q);
  const products = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));
  
  // Filter out expired flash sales on the client side
  return products.filter(product => {
    if (!product.flashSaleEndDate) return false;
    return new Date(product.flashSaleEndDate) > new Date(now);
  });
};

// Check and clear expired flash sales from products (run on app load)
export const checkExpiredFlashSales = async (): Promise<void> => {
  const productsRef = collection(db, PRODUCTS_COLLECTION);
  const q = query(
    productsRef,
    where('isFlashSale', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const now = new Date();
  const batch = writeBatch(db);
  let expiredCount = 0;
  
  for (const docSnapshot of snapshot.docs) {
    const product = { id: docSnapshot.id, ...docSnapshot.data() } as Product;
    
    if (product.flashSaleEndDate && new Date(product.flashSaleEndDate) < now) {
      // Clear flash sale fields
      const productRef = doc(db, PRODUCTS_COLLECTION, product.id);
      batch.update(productRef, {
        isFlashSale: false,
        flashSaleEndDate: null,
        discountPrice: null,
        promotionId: null,
        updatedAt: new Date().toISOString()
      });
      expiredCount++;
    }
  }
  
  if (expiredCount > 0) {
    await batch.commit();
    console.log(`⏰ Cleared ${expiredCount} expired flash sales from products`);
  }
};

// ============ ADMIN PRODUCT APPROVAL ============

// Approve a product (change status to published)
export const approveProduct = async (productId: string, adminId: string, adminRole?: string): Promise<void> => {
  // Security: Verify admin role
  if (adminRole && adminRole !== "admin") {
    throw new Error("Unauthorized: Only admins can approve products");
  }
  
  console.log(`✅ Approving product ${productId} by admin ${adminId}`);
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  
  // Clear prior rejection/suspension metadata when approving
  await updateDoc(docRef, {
    status: "published",
    approvedBy: adminId,
    approvedAt: new Date().toISOString(),
    // Clear prior rejection metadata
    rejectedBy: null,
    rejectedAt: null,
    rejectionReason: null,
    // Clear prior suspension metadata
    suspendedBy: null,
    suspendedAt: null,
    suspensionReason: null,
    updatedAt: new Date().toISOString(),
  });
};

// Reject a product with a reason
export const rejectProduct = async (productId: string, adminId: string, reason: string, adminRole?: string): Promise<void> => {
  // Security: Verify admin role
  if (adminRole && adminRole !== "admin") {
    throw new Error("Unauthorized: Only admins can reject products");
  }
  
  console.log(`❌ Rejecting product ${productId} by admin ${adminId}`);
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    status: "rejected",
    rejectedBy: adminId,
    rejectedAt: new Date().toISOString(),
    rejectionReason: reason,
    updatedAt: new Date().toISOString(),
  });
};

// Suspend a product with a reason
export const suspendProduct = async (productId: string, adminId: string, reason: string, adminRole?: string): Promise<void> => {
  // Security: Verify admin role
  if (adminRole && adminRole !== "admin") {
    throw new Error("Unauthorized: Only admins can suspend products");
  }
  
  console.log(`⚠️ Suspending product ${productId} by admin ${adminId}`);
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    status: "suspended",
    suspendedBy: adminId,
    suspendedAt: new Date().toISOString(),
    suspensionReason: reason,
    updatedAt: new Date().toISOString(),
  });
};

// Get all pending products for admin review
export const getPendingProducts = async (): Promise<Product[]> => {
  console.log("📋 Fetching all pending products for admin review...");
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("status", "==", "pending_approval"),
    where("deleted", "==", false)
  );
  
  const querySnapshot = await getDocs(q);
  const products = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));
  
  console.log(`✅ Found ${products.length} pending products`);
  return products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// Get count of pending products for badge display
export const getPendingProductsCount = async (): Promise<number> => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("status", "==", "pending_approval"),
    where("deleted", "==", false)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.size;
};

export const getProductsByMerchant = async (merchantId: string): Promise<Product[]> => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("merchantId", "==", merchantId),
    where("deleted", "==", false)
  );

  const querySnapshot = await getDocs(q);
  const products = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));
  
  // Sort by updatedAt in memory (newest first)
  return products.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
};

// Get deleted products by merchant (for restore functionality)
export const getDeletedProductsByMerchant = async (merchantId: string): Promise<Product[]> => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("merchantId", "==", merchantId),
    where("deleted", "==", true)
  );

  const querySnapshot = await getDocs(q);
  const products = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));
  
  // Sort by updatedAt in memory (newest first)
  return products.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
};

/**
 * Seed categories for multiple countries
 */
export const seedCategoriesForCountries = async (countries: string[]): Promise<void> => {
  for (const country of countries) {
    await seedCategories(country);
  }
};

export const getProduct = async (productId: string): Promise<Product | null> => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Product;
  }
  return null;
};

// ============ CATEGORIES ============

/**
 * Seed categories for a specific country
 */
export const seedCategories = async (country: string): Promise<void> => {
  console.log(`🌱 Starting to seed categories for ${country}...`);
  
  const batch = writeBatch(db);
  const categoriesRef = collection(db, CATEGORIES_COLLECTION);

  // Check if categories already exist for this country
  console.log(`🔍 Checking existing categories for ${country}...`);
  const existingQuery = query(categoriesRef, where("country", "==", country));
  const existingDocs = await getDocs(existingQuery);
  
  if (existingDocs.size > 0) {
    console.log(`⚠️ Categories already exist for ${country} (${existingDocs.size} found)`);
    return;
  }

  console.log(`📦 Adding ${categories.length} categories for ${country}...`);
  
  // Add all categories for this country
  for (const categoryName of categories) {
    const categoryDoc = doc(categoriesRef);
    const categoryData = {
      name: categoryName,
      country: country,
      description: `${categoryName} products available in ${country}`,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    
    console.log(`📝 Adding category: ${categoryName} for ${country}`);
    batch.set(categoryDoc, categoryData);
  }

  console.log(`💾 Committing batch write for ${country}...`);
  await batch.commit();
  console.log(`✅ Successfully seeded ${categories.length} categories for ${country}`);
};

/**
 * Get categories for a specific country
 */
export const getCategoriesByCountry = async (country: string): Promise<Category[]> => {
  console.log(`🔍 getCategoriesByCountry called for: ${country}`);
  
  const categoriesRef = collection(db, CATEGORIES_COLLECTION);
  // Remove orderBy for now to avoid index issues
  const q = query(
    categoriesRef,
    where("country", "==", country),
    where("isActive", "==", true)
  );
  
  console.log(`📝 Querying collection: ${CATEGORIES_COLLECTION} for country: ${country}`);
  
  const querySnapshot = await getDocs(q);
  
  console.log(`📊 Found ${querySnapshot.size} categories for ${country}`);
  
  const categories = querySnapshot.docs.map(doc => {
    const data = doc.data();
    console.log(`📄 Category doc:`, { id: doc.id, ...data });
    return {
      id: doc.id,
      ...data
    } as Category;
  });

  console.log(`✅ Returning ${categories.length} categories for ${country}:`, categories);
  
  // Sort by name on the client side instead
  return categories.sort((a, b) => a.name.localeCompare(b.name));
};

// Admin category management functions
export const createCategory = async (categoryData: {
  name: string;
  country: string;
  description: string;
  isActive?: boolean;
}): Promise<string> => {
  console.log('🌱 Creating new category:', categoryData);
  
  try {
    const docRef = await addDoc(collection(db, CATEGORIES_COLLECTION), {
      ...categoryData,
      isActive: categoryData.isActive ?? true,
      createdAt: new Date().toISOString(),
    });
    
    console.log('✅ Category created successfully with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error creating category:', error);
    throw error;
  }
};

export const updateCategory = async (categoryId: string, updates: {
  name?: string;
  description?: string;
  isActive?: boolean;
  icon?: string;
  subcategories?: string[];
}): Promise<void> => {
  console.log('🔄 Updating category:', categoryId, updates);
  
  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    
    console.log('✅ Category updated successfully');
  } catch (error) {
    console.error('❌ Error updating category:', error);
    throw error;
  }
};

// Add sample subcategories to demonstrate the expandable sidebar feature
export const addSampleSubcategories = async (country: string): Promise<void> => {
  console.log(`🎯 Adding sample subcategories for ${country}...`);
  
  try {
    const categoriesRef = collection(db, CATEGORIES_COLLECTION);
    const q = query(categoriesRef, where("country", "==", country));
    const snapshot = await getDocs(q);
    
    const batch = writeBatch(db);
    let updateCount = 0;
    
    snapshot.docs.forEach((docSnapshot) => {
      const category = docSnapshot.data();
      const categoryName = category.name;
      let subcategories: string[] = [];
      let icon = "";
      
      // Define subcategories based on category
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
        default:
          // Don't update categories without defined subcategories
          return;
      }
      
      if (subcategories.length > 0) {
        batch.update(docSnapshot.ref, {
          subcategories,
          icon,
          updatedAt: new Date().toISOString()
        });
        updateCount++;
        console.log(`📝 Adding ${subcategories.length} subcategories to ${categoryName}`);
      }
    });
    
    if (updateCount > 0) {
      await batch.commit();
      console.log(`✅ Successfully added subcategories to ${updateCount} categories`);
    } else {
      console.log(`ℹ️ No categories updated`);
    }
  } catch (error) {
    console.error('❌ Error adding sample subcategories:', error);
    throw error;
  }
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  console.log('🗑️ Deleting category:', categoryId);
  
  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await deleteDoc(docRef);
    
    console.log('✅ Category deleted successfully');
  } catch (error) {
    console.error('❌ Error deleting category:', error);
    throw error;
  }
};

// Delete all categories for a specific country
export const deleteAllCategoriesForCountry = async (country: string): Promise<void> => {
  console.log(`🗑️ Deleting all categories for ${country}...`);
  
  try {
    const categoriesRef = collection(db, CATEGORIES_COLLECTION);
    const q = query(categoriesRef, where("country", "==", country));
    const querySnapshot = await getDocs(q);
    
    console.log(`📊 Found ${querySnapshot.size} categories to delete for ${country}`);
    
    // Delete categories one by one to avoid batch permission issues
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    
    console.log(`✅ Successfully deleted ${querySnapshot.size} categories for ${country}`);
  } catch (error) {
    console.error('❌ Error deleting categories:', error);
    throw error;
  }
};

// Replace categories for a specific country (delete old, add new)
export const replaceCategoriesForCountry = async (country: string): Promise<void> => {
  console.log(`🔄 Replacing categories for ${country}...`);
  
  try {
    // First, delete all existing categories
    await deleteAllCategoriesForCountry(country);
    
    // Then, seed new categories
    await seedCategories(country);
    
    console.log(`✅ Successfully replaced categories for ${country}`);
  } catch (error) {
    console.error('❌ Error replacing categories:', error);
    throw error;
  }
};

// Get all unique countries from existing categories
export const getAllCountriesWithCategories = async (): Promise<string[]> => {
  console.log('🌍 Fetching all countries with categories...');
  
  try {
    const categoriesRef = collection(db, CATEGORIES_COLLECTION);
    const querySnapshot = await getDocs(categoriesRef);
    
    const countries = new Set<string>();
    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      if (data.country) {
        countries.add(data.country);
      }
    });
    
    const uniqueCountries = Array.from(countries);
    console.log(`📊 Found ${uniqueCountries.length} countries:`, uniqueCountries);
    return uniqueCountries;
  } catch (error) {
    console.error('❌ Error fetching countries:', error);
    return [];
  }
};

// Replace categories for ALL countries at once
export const replaceAllCategories = async (): Promise<void> => {
  console.log('🌍 Replacing categories for ALL countries...');
  
  try {
    // Get all countries with categories
    const countries = await getAllCountriesWithCategories();
    
    if (countries.length === 0) {
      console.log('⚠️ No countries found with categories');
      return;
    }
    
    console.log(`🔄 Replacing categories for ${countries.length} countries...`);
    
    // Replace categories for each country
    for (const country of countries) {
      await replaceCategoriesForCountry(country);
    }
    
    console.log(`✅ Successfully replaced categories for all ${countries.length} countries!`);
  } catch (error) {
    console.error('❌ Error replacing all categories:', error);
    throw error;
  }
};

// Get all categories (admin view)
export const getAllCategories = async (): Promise<Category[]> => {
  console.log('🔍 Loading all categories (admin access)...');
  
  try {
    const q = query(collection(db, CATEGORIES_COLLECTION));
    const querySnapshot = await getDocs(q);
    
    const categories = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Category));
    
    console.log('📊 All categories loaded:', categories.length);
    return categories.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('❌ Error loading all categories:', error);
    return [];
  }
};

/**
 * Get all products by country (replaces getAllProducts)
 */
export const getProductsByCountry = async (country: string, categoryId?: string, searchQuery?: string): Promise<Product[]> => {
  console.log(`🛍️ getProductsByCountry called for country: ${country}, category: ${categoryId}, search: ${searchQuery}`);
  
  // Simplified query without orderBy for now to avoid index issues
  // Only show published products on storefront
  let q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("country", "==", country),
    where("deleted", "==", false),
    where("status", "==", "published")
  );

  if (categoryId && categoryId !== "all") {
    console.log(`🎯 Filtering by category: ${categoryId}`);
    q = query(
      collection(db, PRODUCTS_COLLECTION),
      where("country", "==", country),
      where("deleted", "==", false),
      where("status", "==", "published"),
      where("categoryId", "==", categoryId)
    );
  }

  console.log(`📝 Executing query for products...`);
  const querySnapshot = await getDocs(q);
  console.log(`📊 Found ${querySnapshot.size} products`);
  
  let products = querySnapshot.docs.map(doc => {
    const data = doc.data();
    console.log(`📦 Product doc:`, { id: doc.id, ...data });
    return {
      id: doc.id,
      ...data
    } as Product;
  });

  console.log(`✅ Mapped ${products.length} products`);

  // Client-side search if search query is provided
  if (searchQuery) {
    const searchLower = searchQuery.toLowerCase();
    products = products.filter(product => 
      product.name.toLowerCase().includes(searchLower) ||
      product.description.toLowerCase().includes(searchLower) ||
      product.tags?.some(tag => tag.toLowerCase().includes(searchLower))
    );
    console.log(`🔍 After search filter: ${products.length} products`);
  }

  // Sort on client side
  products.sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) {
      return b.isFeatured ? 1 : -1;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  console.log(`🚀 Returning ${products.length} products for ${country}`);
  return products;
};

// Legacy function for backward compatibility
export const getAllProducts = async (categoryFilter?: string, searchQuery?: string): Promise<Product[]> => {
  // Default to Nigeria for backward compatibility
  const country = "Nigeria";
  return getProductsByCountry(country, categoryFilter, searchQuery);
};

/**
 * Get featured products by country
 */
export const getFeaturedProductsByCountry = async (country: string, limitCount: number = 8): Promise<Product[]> => {
  console.log(`⭐ getFeaturedProductsByCountry called for: ${country}, limit: ${limitCount}`);
  
  // Simplified query without orderBy to avoid index issues
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("country", "==", country),
    where("status", "==", "active"),
    where("deleted", "==", false),
    where("isFeatured", "==", true)
  );

  console.log(`⭐ Executing featured products query...`);
  const querySnapshot = await getDocs(q);
  console.log(`⭐ Found ${querySnapshot.size} featured products`);
  
  let products = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));

  // Sort by creation date on client side
  products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Apply limit on client side
  const limitedProducts = products.slice(0, limitCount);
  console.log(`⭐ Returning ${limitedProducts.length} featured products`);
  
  return limitedProducts;
};

// Legacy function for backward compatibility
export const getFeaturedProducts = async (limitCount: number = 8): Promise<Product[]> => {
  const country = "Nigeria"; // Default to Nigeria for backward compatibility
  return getFeaturedProductsByCountry(country, limitCount);
};

/**
 * Get products by category and country
 */
export const getProductsByCategoryAndCountry = async (categoryId: string, country: string): Promise<Product[]> => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("categoryId", "==", categoryId),
    where("country", "==", country),
    where("deleted", "==", false),
    where("status", "==", "active")
  );

  const querySnapshot = await getDocs(q);
  let products = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));

  // Sort on client side to avoid index issues
  products.sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) {
      return b.isFeatured ? 1 : -1;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return products;
};

/**
 * Fetch products by category and country (user requested function)
 */
export const fetchProducts = async (categoryId: string, country: string) => {
  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);

    const q = query(
      productsRef,
      where("categoryId", "==", categoryId),
      where("country", "==", country)
    );

    const querySnapshot = await getDocs(q);

    const products = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log("✅ Products fetched:", products);
    return products;

  } catch (error) {
    console.error("❌ Error fetching products:", error);
    return [];
  }
};

// Legacy function for backward compatibility
export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  const country = "Nigeria"; // Default to Nigeria for backward compatibility
  return getProductsByCountry(country, undefined, undefined);
};

// Cart items
export const addToCart = async (userId: string, productId: string, quantity: number = 1): Promise<void> => {
  // Check if item already exists in cart
  const q = query(
    collection(db, CART_ITEMS_COLLECTION),
    where("userId", "==", userId),
    where("productId", "==", productId)
  );

  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    // Add new cart item
    await addDoc(collection(db, CART_ITEMS_COLLECTION), {
      userId,
      productId,
      quantity,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  } else {
    // Update existing cart item quantity
    const docRef = querySnapshot.docs[0].ref;
    const currentData = querySnapshot.docs[0].data() as CartItem;
    await updateDoc(docRef, {
      quantity: currentData.quantity + quantity,
      updatedAt: new Date().toISOString(),
    });
  }
};

export const removeFromCart = async (cartItemId: string): Promise<void> => {
  const docRef = doc(db, CART_ITEMS_COLLECTION, cartItemId);
  await deleteDoc(docRef);
};

export const updateCartItemQuantity = async (cartItemId: string, quantity: number): Promise<void> => {
  const docRef = doc(db, CART_ITEMS_COLLECTION, cartItemId);
  await updateDoc(docRef, {
    quantity,
    updatedAt: new Date().toISOString(),
  });
};

export const getCartItems = async (userId: string): Promise<CartItem[]> => {
  const q = query(
    collection(db, CART_ITEMS_COLLECTION),
    where("userId", "==", userId)
  );

  const querySnapshot = await getDocs(q);
  const items = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as CartItem));
  
  // Sort by createdAt in memory
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// Wishlist
export const addToWishlist = async (userId: string, productId: string): Promise<void> => {
  // Check if item already exists in wishlist
  const q = query(
    collection(db, WISHLIST_COLLECTION),
    where("userId", "==", userId),
    where("productId", "==", productId)
  );

  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    await addDoc(collection(db, WISHLIST_COLLECTION), {
      userId,
      productId,
      createdAt: new Date().toISOString(),
    });
  }
};

export const removeFromWishlist = async (wishlistItemId: string): Promise<void> => {
  const docRef = doc(db, WISHLIST_COLLECTION, wishlistItemId);
  await deleteDoc(docRef);
};

export const getWishlistItems = async (userId: string): Promise<WishlistItem[]> => {
  const q = query(
    collection(db, WISHLIST_COLLECTION),
    where("userId", "==", userId)
  );

  const querySnapshot = await getDocs(q);
  const items = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as WishlistItem));
  
  // Sort by createdAt in memory
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const isInWishlist = async (userId: string, productId: string): Promise<boolean> => {
  const q = query(
    collection(db, WISHLIST_COLLECTION),
    where("userId", "==", userId),
    where("productId", "==", productId)
  );

  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};

// Fix corrupted product data
export const fixCorruptedProduct = async (): Promise<void> => {
  console.log("🔧 Starting corrupted product fix...");
  
  try {
    const productId = "VGflhlD5ZJ09EEVaF4Uh";
    console.log("📍 Product ID to fix:", productId);
    
    // First, check if the product exists
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    const productDoc = await getDoc(productRef);
    
    if (!productDoc.exists()) {
      console.error("❌ Product not found:", productId);
      throw new Error("Product not found");
    }
    
    console.log("📄 Current product data:", productDoc.data());
    
    const updateData = {
      categoryId: "URFuJCxq6BUsHIpd2NTl", // Correct Electronics category ID
      categoryName: "Electronics", // Correct category name
      imageUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop", // Fix blob URL
      updatedAt: new Date().toISOString(),
    };
    
    console.log("🔄 Updating product with data:", updateData);
    
    await updateDoc(productRef, updateData);
    
    console.log("✅ Product update completed!");
    
    // Verify the update
    const updatedDoc = await getDoc(productRef);
    console.log("🔍 Updated product data:", updatedDoc.data());
    
  } catch (error) {
    console.error("❌ Detailed error fixing product:", {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      errorDetails: (error as any)?.details,
    });
    throw error;
  }
};

// ============ ORDERS ============

export const createOrder = async (orderData: InsertOrder): Promise<string> => {
  console.log("🛒 Creating order:", orderData);
  console.log("🛒 Order data structure check:", {
    hasCustomerId: !!orderData.customerId,
    hasMerchantId: !!orderData.merchantId,
    hasProducts: !!orderData.products && orderData.products.length > 0,
    totalAmount: orderData.totalAmount,
    paymentStatus: orderData.paymentStatus
  });
  
  try {
    const fullOrderData = {
      ...orderData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    console.log("🛒 Full order data to save:", fullOrderData);
    
    const docRef = await addDoc(collection(db, ORDERS_COLLECTION), fullOrderData);
    
    console.log("✅ Order created successfully with ID:", docRef.id);
    console.log("✅ Order collection:", ORDERS_COLLECTION);
    
    // Verify the order was saved by reading it back
    try {
      const savedDoc = await getDoc(docRef);
      if (savedDoc.exists()) {
        console.log("✅ Order verification successful:", savedDoc.data());
      } else {
        console.error("❌ Order not found after creation!");
      }
    } catch (verifyError) {
      console.error("❌ Error verifying order creation:", verifyError);
    }
    
    return docRef.id;
  } catch (error) {
    console.error("❌ Error creating order:", error);
    console.error("❌ Error details:", (error as any)?.message, (error as any)?.code);
    throw error;
  }
};

export const getOrdersByUser = async (userId: string): Promise<Order[]> => {
  console.log("🔍 getOrdersByUser called for:", userId);
  
  try {
    // First try with simple filter only (no orderBy to avoid index requirement)
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where("customerId", "==", userId)
    );

    const querySnapshot = await getDocs(q);
    console.log("📦 Found orders in Firestore:", querySnapshot.docs.length);
    
    const orders = querySnapshot.docs.map(doc => {
      const orderData = { id: doc.id, ...doc.data() } as Order;
      console.log("📋 Order:", orderData.id, orderData.createdAt);
      return orderData;
    });
    
    // Sort manually in JavaScript to avoid index requirement
    const sortedOrders = orders.sort((a, b) => {
      const aTime = new Date(a.createdAt || "").getTime();
      const bTime = new Date(b.createdAt || "").getTime();
      return bTime - aTime; // Descending order (newest first)
    });
    
    console.log("✅ Returning sorted orders:", sortedOrders.length);
    return sortedOrders;
  } catch (error) {
    console.error("❌ Error in getOrdersByUser:", error);
    throw error;
  }
};

// Get single order by ID
export const getOrderById = async (orderId: string): Promise<Order | null> => {
  console.log("🔍 getOrderById called for:", orderId);
  
  try {
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const orderData = { id: docSnap.id, ...docSnap.data() } as Order;
      console.log("✅ Order found:", orderData.id);
      return orderData;
    } else {
      console.log("❌ Order not found:", orderId);
      return null;
    }
  } catch (error) {
    console.error("❌ Error in getOrderById:", error);
    throw error;
  }
};

// Get orders by merchant (for merchant dashboard)
export const getOrdersByMerchant = async (merchantId: string): Promise<Order[]> => {
  console.log("🔍 Loading orders for merchant:", merchantId);
  
  try {
    // Use simple filter only (no orderBy to avoid index requirement)
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where("merchantId", "==", merchantId)
    );
    
    const querySnapshot = await getDocs(q);
    console.log("📦 Found merchant orders in Firestore:", querySnapshot.docs.length);
    
    const orders = querySnapshot.docs.map(doc => {
      const orderData = { id: doc.id, ...doc.data() } as Order;
      console.log("📋 Merchant Order:", orderData.id, orderData.createdAt);
      return orderData;
    });
    
    // Sort manually in JavaScript to avoid index requirement
    const sortedOrders = orders.sort((a, b) => {
      const aTime = new Date(a.createdAt || "").getTime();
      const bTime = new Date(b.createdAt || "").getTime();
      return bTime - aTime; // Descending order (newest first)
    });
    
    console.log("✅ Returning sorted merchant orders:", sortedOrders.length);
    return sortedOrders;
  } catch (error) {
    console.error("❌ Error loading merchant orders:", error);
    throw error;
  }
};

// Get all orders (admin only)
export const getAllOrders = async (): Promise<Order[]> => {
  console.log("🔍 Loading all orders (admin access)...");
  
  try {
    // Get all orders without sorting to avoid index requirement
    const q = query(collection(db, ORDERS_COLLECTION));
    
    const querySnapshot = await getDocs(q);
    console.log("📦 Found all orders in Firestore:", querySnapshot.docs.length);
    
    const orders = querySnapshot.docs.map(doc => {
      const orderData = { id: doc.id, ...doc.data() } as Order;
      return orderData;
    });
    
    // Sort manually in JavaScript to avoid index requirement
    const sortedOrders = orders.sort((a, b) => {
      const aTime = new Date(a.createdAt || "").getTime();
      const bTime = new Date(b.createdAt || "").getTime();
      return bTime - aTime; // Descending order (newest first)
    });
    
    console.log("✅ Returning sorted admin orders:", sortedOrders.length);
    return sortedOrders;
  } catch (error) {
    console.error("❌ Error loading all orders:", error);
    throw error;
  }
};

export const getOrder = async (orderId: string): Promise<Order | null> => {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Order;
  }
  return null;
};

export const updateOrderStatus = async (orderId: string, status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"): Promise<void> => {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(docRef, {
    orderStatus: status,
    updatedAt: new Date().toISOString(),
  });
};

// ============ REVIEWS ============

// Create a new review
export const createReview = async (review: InsertReview): Promise<string> => {
  console.log("🌟 Creating review:", review);
  
  try {
    const reviewData = {
      ...review,
      createdAt: new Date().toISOString(),
    };
    
    const docRef = await addDoc(collection(db, REVIEWS_COLLECTION), reviewData);
    console.log("✅ Review created successfully with ID:", docRef.id);
    
    // Update product rating and review count
    await updateProductRating(review.productId);
    
    return docRef.id;
  } catch (error) {
    console.error("❌ Error creating review:", error);
    throw error;
  }
};

// Get reviews for a specific product
export const getProductReviews = async (productId: string): Promise<Review[]> => {
  console.log("📖 Loading reviews for product:", productId);
  
  try {
    const q = query(
      collection(db, REVIEWS_COLLECTION),
      where("productId", "==", productId),
      orderBy("createdAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const reviews = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Review));
    
    console.log("📊 Product reviews loaded:", reviews.length);
    return reviews;
  } catch (error) {
    console.error("❌ Error loading product reviews:", error);
    return [];
  }
};

// Get reviews by a specific user
export const getUserReviews = async (userId: string): Promise<Review[]> => {
  console.log("👤 Loading reviews by user:", userId);
  
  try {
    const q = query(
      collection(db, REVIEWS_COLLECTION),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const reviews = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Review));
    
    console.log("📊 User reviews loaded:", reviews.length);
    return reviews;
  } catch (error) {
    console.error("❌ Error loading user reviews:", error);
    return [];
  }
};

// Check if user has already reviewed a product
export const hasUserReviewedProduct = async (userId: string, productId: string): Promise<boolean> => {
  try {
    const q = query(
      collection(db, REVIEWS_COLLECTION),
      where("userId", "==", userId),
      where("productId", "==", productId)
    );
    
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("❌ Error checking user review:", error);
    return false;
  }
};

// Check if user can review a product (has purchased and order is delivered)
export const canUserReviewProduct = async (userId: string, productId: string): Promise<boolean> => {
  try {
    // Check if user has a delivered order containing this product
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where("userId", "==", userId),
      where("orderStatus", "==", "delivered")
    );
    
    const querySnapshot = await getDocs(q);
    
    // Check if any of the delivered orders contain the product
    for (const orderDoc of querySnapshot.docs) {
      const order = orderDoc.data() as Order;
      const hasProduct = order.products.some(product => product.productId === productId);
      if (hasProduct) {
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error("❌ Error checking if user can review product:", error);
    return false;
  }
};

// Update product rating and review count after a new review
const updateProductRating = async (productId: string): Promise<void> => {
  try {
    // Get all reviews for this product
    const reviews = await getProductReviews(productId);
    
    if (reviews.length === 0) {
      return;
    }
    
    // Calculate average rating
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    // Update product with new rating and review count
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    await updateDoc(productRef, {
      rating: Number(averageRating.toFixed(1)),
      reviewCount: reviews.length,
      updatedAt: new Date().toISOString(),
    });
    
    console.log(`✅ Updated product ${productId} rating to ${averageRating.toFixed(1)} (${reviews.length} reviews)`);
  } catch (error) {
    console.error("❌ Error updating product rating:", error);
    throw error;
  }
};

// Delete a review (only by the user who created it)
export const deleteReview = async (reviewId: string, userId: string): Promise<void> => {
  try {
    // First verify the review belongs to the user
    const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId);
    const reviewSnap = await getDoc(reviewRef);
    
    if (!reviewSnap.exists()) {
      throw new Error("Review not found");
    }
    
    const review = reviewSnap.data() as Review;
    if (review.userId !== userId) {
      throw new Error("Not authorized to delete this review");
    }
    
    // Delete the review
    await deleteDoc(reviewRef);
    
    // Update product rating
    await updateProductRating(review.productId);
    
    console.log("✅ Review deleted successfully");
  } catch (error) {
    console.error("❌ Error deleting review:", error);
    throw error;
  }
};

export const updatePaymentStatus = async (orderId: string, status: "pending" | "paid" | "failed" | "refunded", reference?: string): Promise<void> => {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  const updateData: any = {
    paymentStatus: status,
    updatedAt: new Date().toISOString(),
  };
  
  if (reference) {
    updateData.paymentReference = reference;
  }
  
  await updateDoc(docRef, updateData);
};

// ============ DUMMY PRODUCT CLEANUP ============

/**
 * Identify dummy/placeholder products based on image URLs
 */
export const identifyDummyProducts = async (): Promise<Product[]> => {
  console.log("🔍 Identifying dummy/placeholder products...");
  
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION));
    const querySnapshot = await getDocs(q);
    
    const dummyProducts = querySnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Product))
      .filter(product => {
        // Check for placeholder images or common dummy product patterns
        const hasPlaceholderImage = product.images?.some(img => 
          img.includes('via.placeholder.com') ||
          img.includes('placeholder') ||
          img.includes('unsplash.com') && img.includes('w=400')
        );
        
        const hasPlaceholderImageUrl = product.imageUrl?.includes('via.placeholder.com') || 
                                      product.imageUrl?.includes('placeholder');
        
        const isDummyName = product.name?.toLowerCase().includes('beauty product') ||
                           product.name?.toLowerCase().includes('sample') ||
                           product.name?.toLowerCase().includes('dummy') ||
                           product.name?.toLowerCase().includes('test product');
        
        return hasPlaceholderImage || hasPlaceholderImageUrl || isDummyName;
      });
    
    console.log(`🔍 Found ${dummyProducts.length} dummy products`);
    return dummyProducts;
  } catch (error) {
    console.error("❌ Error identifying dummy products:", error);
    throw error;
  }
};

/**
 * Remove all dummy/placeholder products from the database
 */
export const removeDummyProducts = async (): Promise<{ removed: number; errors: string[] }> => {
  console.log("🗑️ Starting dummy product cleanup...");
  
  try {
    const dummyProducts = await identifyDummyProducts();
    const batch = writeBatch(db);
    const errors: string[] = [];
    let successCount = 0;
    
    console.log(`🗑️ Preparing to remove ${dummyProducts.length} dummy products...`);
    
    for (const product of dummyProducts) {
      try {
        const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
        batch.delete(docRef);
        successCount++;
        console.log(`📝 Queued for deletion: ${product.name} (${product.id})`);
      } catch (error) {
        const errorMsg = `Failed to queue ${product.id} for deletion: ${error}`;
        errors.push(errorMsg);
        console.error(`❌ ${errorMsg}`);
      }
    }
    
    if (successCount > 0) {
      console.log(`💾 Committing batch deletion of ${successCount} products...`);
      await batch.commit();
      console.log(`✅ Successfully removed ${successCount} dummy products`);
    }
    
    return { removed: successCount, errors };
  } catch (error) {
    console.error("❌ Error in dummy product cleanup:", error);
    throw error;
  }
};

/**
 * Remove ALL products from the database (use with extreme caution)
 */
export const removeAllProducts = async (): Promise<{ removed: number; errors: string[] }> => {
  console.log("🗑️ Starting complete product cleanup (ALL PRODUCTS)...");
  
  try {
    // Get all products
    const q = query(collection(db, PRODUCTS_COLLECTION));
    const querySnapshot = await getDocs(q);
    const allProducts = querySnapshot.docs;
    
    console.log(`🗑️ Found ${allProducts.length} total products to remove`);
    
    const errors: string[] = [];
    let totalRemoved = 0;
    
    // Process in chunks of 450 (safe limit for Firestore batch)
    const CHUNK_SIZE = 450;
    for (let i = 0; i < allProducts.length; i += CHUNK_SIZE) {
      const chunk = allProducts.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      
      console.log(`🗑️ Processing chunk ${Math.floor(i/CHUNK_SIZE) + 1} of ${Math.ceil(allProducts.length/CHUNK_SIZE)} (${chunk.length} products)`);
      
      for (const productDoc of chunk) {
        try {
          batch.delete(productDoc.ref);
          console.log(`📝 Queued for deletion: ${productDoc.id}`);
        } catch (error) {
          const errorMsg = `Failed to queue ${productDoc.id} for deletion: ${error}`;
          errors.push(errorMsg);
          console.error(`❌ ${errorMsg}`);
        }
      }
      
      try {
        console.log(`💾 Committing batch deletion of ${chunk.length} products...`);
        await batch.commit();
        totalRemoved += chunk.length;
        console.log(`✅ Successfully removed chunk ${Math.floor(i/CHUNK_SIZE) + 1} (${chunk.length} products)`);
        
        // Small delay between chunks to avoid overwhelming Firestore
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        const errorMsg = `Failed to commit batch ${Math.floor(i/CHUNK_SIZE) + 1}: ${error}`;
        errors.push(errorMsg);
        console.error(`❌ ${errorMsg}`);
      }
    }
    
    console.log(`✅ Complete cleanup finished. Removed ${totalRemoved} products total.`);
    return { removed: totalRemoved, errors };
  } catch (error) {
    console.error("❌ Error in complete product cleanup:", error);
    throw error;
  }
};

/**
 * Get all products (admin only) - includes deleted and dummy products
 */
export const getAllProductsAdmin = async (): Promise<Product[]> => {
  console.log("🔍 Loading all products (admin access)...");
  
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION));
    const querySnapshot = await getDocs(q);
    
    const products = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Product));
    
    console.log("📊 All products loaded (admin):", products.length);
    return products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error("❌ Error loading all products (admin):", error);
    return [];
  }
};

// Clear user's cart after successful order creation
export const clearUserCart = async (userId: string): Promise<void> => {
  const q = query(
    collection(db, CART_ITEMS_COLLECTION),
    where("userId", "==", userId)
  );
  
  const querySnapshot = await getDocs(q);
  const batch = writeBatch(db);
  
  querySnapshot.forEach((doc) => {
    batch.delete(doc.ref);
  });
  
  await batch.commit();
  console.log("🗑️ Cleared cart for user:", userId);
};