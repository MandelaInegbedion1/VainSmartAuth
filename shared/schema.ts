import { z } from "zod";

// Enhanced User Profile Schema for Firestore
export const userProfileSchema = z.object({
  uid: z.string(), // Firebase Auth UID
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email(),
  phone: z.string().min(1, "Phone number is required"),
  dob: z.string().min(1, "Date of birth is required"), // Format: YYYY-MM-DD
  address: z.object({
    continent: z.string().min(1, "Continent is required"),
    region: z.string().min(1, "Region is required"),
    country: z.string().min(1, "Country is required"),
    city: z.string().min(1, "City is required"),
  }),
  role: z.enum(["customer", "merchant", "admin"]).default("customer"),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().optional(), // ISO date string
});

// Merchant Registration Schema for Firestore
export const merchantSchema = z.object({
  id: z.string(), // Firestore document ID
  uid: z.string(), // Firebase Auth UID of the user who registered
  businessName: z.string().min(1, "Business name is required"),
  businessType: z.enum(["individual", "organization"]),
  contactPerson: z.string().min(1, "Contact person is required"),
  idNumber: z.string().min(1, "ID/CAC number is required"),
  bankDetails: z.object({
    bankName: z.string().min(1, "Bank name is required"),
    accountNumber: z.string().min(1, "Account number is required"),
    accountName: z.string().min(1, "Account name is required"),
    routingNumber: z.string().optional(),
  }),
  approved: z.boolean().default(false),
  approvedBy: z.string().optional(), // UID of admin who approved
  approvedAt: z.string().optional(), // ISO date string
  rejectedAt: z.string().optional(), // ISO date string
  rejectionReason: z.string().optional(),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

// Insert schemas for forms
export const insertUserProfileSchema = userProfileSchema.omit({
  uid: true,
  role: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMerchantSchema = merchantSchema.omit({
  id: true,
  uid: true,
  approved: true,
  approvedBy: true,
  approvedAt: true,
  rejectedAt: true,
  rejectionReason: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UserProfile = z.infer<typeof userProfileSchema>;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type Merchant = z.infer<typeof merchantSchema>;
export type InsertMerchant = z.infer<typeof insertMerchantSchema>;

// Address schema for forms
export const addressSchema = z.object({
  continent: z.string().optional(),
  region: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  street: z.string().optional(),
  postalCode: z.string().optional(),
});

// Bank details schema for merchant forms
export const bankDetailsSchema = z.object({
  bankName: z.string().min(1, "Bank name is required"),
  accountNumber: z.string().min(1, "Account number is required"),
  accountName: z.string().min(1, "Account name is required"),
  routingNumber: z.string().optional(),
});

// Products schema for marketplace (Firestore)
export const productSchema = z.object({
  id: z.string(), // Firestore document ID
  name: z.string().min(1, "Product name is required"),
  description: z.string().min(1, "Product description is required"),
  price: z.number().positive("Price must be positive"),
  originalPrice: z.number().positive().optional(),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().optional(),
  imageUrl: z.string().url("Must be a valid image URL"),
  imageUrls: z.array(z.string().url()).optional(),
  merchantId: z.string().min(1, "Merchant ID is required"),
  stock: z.number().int().min(0, "Stock cannot be negative").default(0),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().int().min(0).default(0),
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

// Cart items schema (Firestore)
export const cartItemSchema = z.object({
  id: z.string(), // Firestore document ID
  userId: z.string().min(1, "User ID is required"),
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").default(1),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

// Wishlist schema (Firestore)
export const wishlistSchema = z.object({
  id: z.string(), // Firestore document ID
  userId: z.string().min(1, "User ID is required"),
  productId: z.string().min(1, "Product ID is required"),
  createdAt: z.string(), // ISO date string
});

// Product reviews schema (Firestore)
export const reviewSchema = z.object({
  id: z.string(), // Firestore document ID
  productId: z.string().min(1, "Product ID is required"),
  userId: z.string().min(1, "User ID is required"),
  userName: z.string().min(1, "User name is required"),
  rating: z.number().int().min(1).max(5, "Rating must be between 1 and 5"),
  comment: z.string().optional(),
  createdAt: z.string(), // ISO date string
});

// Product categories
export const categories = [
  "Electronics",
  "Fashion", 
  "Home & Garden",
  "Sports",
  "Books",
  "Beauty",
  "Automotive",
  "Food",
  "Health",
  "Services"
] as const;

// Product insert schemas for forms
export const insertProductSchema = productSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCartItemSchema = cartItemSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWishlistSchema = wishlistSchema.omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = reviewSchema.omit({
  id: true,
  createdAt: true,
});

// Types
export type Product = z.infer<typeof productSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type CartItem = z.infer<typeof cartItemSchema>;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type WishlistItem = z.infer<typeof wishlistSchema>;
export type InsertWishlistItem = z.infer<typeof insertWishlistSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type ProductCategory = typeof categories[number];
