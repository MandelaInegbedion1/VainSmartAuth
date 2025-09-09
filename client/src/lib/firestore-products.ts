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
import type { Product, InsertProduct, CartItem, InsertCartItem, WishlistItem, InsertWishlistItem, Review, InsertReview } from "@shared/schema";

const PRODUCTS_COLLECTION = "products";
const CART_ITEMS_COLLECTION = "cart_items";
const WISHLIST_COLLECTION = "wishlist";
const REVIEWS_COLLECTION = "reviews";

// Products
export const createProduct = async (product: InsertProduct): Promise<string> => {
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
    ...product,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const getProduct = async (productId: string): Promise<Product | null> => {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Product;
  }
  return null;
};

export const getAllProducts = async (categoryFilter?: string, searchQuery?: string): Promise<Product[]> => {
  let q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("isActive", "==", true),
    orderBy("isFeatured", "desc"),
    orderBy("createdAt", "desc")
  );

  if (categoryFilter && categoryFilter !== "all") {
    q = query(
      collection(db, PRODUCTS_COLLECTION),
      where("isActive", "==", true),
      where("category", "==", categoryFilter),
      orderBy("isFeatured", "desc"),
      orderBy("createdAt", "desc")
    );
  }

  const querySnapshot = await getDocs(q);
  let products = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));

  // Client-side search if search query is provided
  if (searchQuery) {
    const searchLower = searchQuery.toLowerCase();
    products = products.filter(product => 
      product.name.toLowerCase().includes(searchLower) ||
      product.description.toLowerCase().includes(searchLower) ||
      product.tags?.some(tag => tag.toLowerCase().includes(searchLower))
    );
  }

  return products;
};

export const getFeaturedProducts = async (limitCount: number = 8): Promise<Product[]> => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("isActive", "==", true),
    where("isFeatured", "==", true),
    orderBy("createdAt", "desc"),
    limit(limitCount)
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));
};

export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where("isActive", "==", true),
    where("category", "==", category),
    orderBy("createdAt", "desc")
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Product));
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
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as CartItem));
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
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as WishlistItem));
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