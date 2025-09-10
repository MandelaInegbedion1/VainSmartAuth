import { z } from "zod";
import { pgTable, serial, varchar, text, integer, decimal, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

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
  contactFirstName: z.string().min(1, "Contact first name is required"),
  contactLastName: z.string().min(1, "Contact last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone number is required"),
  governmentId: z.string().min(1, "Government ID is required"),
  bankAccountDetails: z.object({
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
  categoryId: z.string().min(1, "Category ID is required"),
  categoryName: z.string().min(1, "Category name is required"), // For easy filtering
  country: z.string().min(1, "Country is required"), // Location-based filtering
  subcategory: z.string().optional(),
  imageUrl: z.string().url("Must be a valid image URL"),
  imageUrls: z.array(z.string().url()).optional(),
  merchantId: z.string().min(1, "Merchant ID is required"),
  stock: z.number().int().min(0, "Stock cannot be negative").default(0),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().int().min(0).default(0),
  tags: z.array(z.string()).optional(),
  status: z.enum(["active", "deleted", "draft"]).default("active"),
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

// Orders schema for marketplace (Firestore)
export const orderSchema = z.object({
  id: z.string(), // Firestore document ID (orderId)
  customerId: z.string().min(1, "Customer ID is required"),
  merchantId: z.string().min(1, "Merchant ID is required"),
  products: z.array(z.object({
    productId: z.string(),
    productName: z.string(),
    quantity: z.number().int().positive(),
    price: z.number().positive(),
    imageUrl: z.string().url().optional(),
  })),
  totalAmount: z.number().positive("Total amount must be positive"),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).default("pending"),
  orderStatus: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]).default("pending"),
  paymentReference: z.string().optional(), // Paystack payment reference
  shippingAddress: z.object({
    firstName: z.string(),
    lastName: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
    country: z.string(),
  }),
  notes: z.string().optional(),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

// Category schema for Firestore collections
export const categorySchema = z.object({
  id: z.string(), // Firestore document ID
  name: z.string().min(1, "Category name is required"),
  country: z.string().min(1, "Country is required"),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().optional(), // ISO date string
});

// Product categories (for seeding)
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

// Category insert schema for forms
export const insertCategorySchema = categorySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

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

export const insertOrderSchema = orderSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type Category = z.infer<typeof categorySchema>;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Product = z.infer<typeof productSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type CartItem = z.infer<typeof cartItemSchema>;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type WishlistItem = z.infer<typeof wishlistSchema>;
export type InsertWishlistItem = z.infer<typeof insertWishlistSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Order = z.infer<typeof orderSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type ProductCategory = typeof categories[number];

// ============ DRIZZLE POSTGRESQL TABLES ============

// Products table
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  categoryId: varchar("category_id", { length: 100 }).notNull(),
  categoryName: varchar("category_name", { length: 100 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  imageUrl: text("image_url"),
  merchantId: varchar("merchant_id", { length: 100 }).notNull(),
  stock: integer("stock").notNull().default(0),
  rating: decimal("rating", { precision: 2, scale: 1 }).notNull().default("0"),
  reviewCount: integer("review_count").notNull().default(0),
  tags: jsonb("tags").$type<string[]>().default([]),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Categories table
export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Merchants table  
export const merchants = pgTable("merchants", {
  id: serial("id").primaryKey(),
  uid: varchar("uid", { length: 100 }).notNull(), // Firebase Auth UID
  businessName: varchar("business_name", { length: 255 }).notNull(),
  businessType: varchar("business_type", { length: 50 }).notNull(),
  contactFirstName: varchar("contact_first_name", { length: 100 }).notNull(),
  contactLastName: varchar("contact_last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  governmentId: varchar("government_id", { length: 100 }).notNull(),
  bankAccountDetails: jsonb("bank_account_details").$type<{
    bankName: string;
    accountNumber: string;
    accountName: string;
    routingNumber?: string;
  }>().notNull(),
  approved: boolean("approved").notNull().default(false),
  approvedBy: varchar("approved_by", { length: 100 }),
  approvedAt: timestamp("approved_at"),
  rejectedAt: timestamp("rejected_at"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Cart items table
export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 100 }).notNull(),
  productId: integer("product_id").notNull(),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Wishlist table
export const wishlist = pgTable("wishlist", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 100 }).notNull(),
  productId: integer("product_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Generate Drizzle schemas from tables
export const insertProductSchema = createInsertSchema(products);
export const selectProductSchema = createSelectSchema(products);
export const insertCategorySchema = createInsertSchema(categoriesTable);
export const selectCategorySchema = createSelectSchema(categoriesTable);
export const insertMerchantSchema = createInsertSchema(merchants);
export const selectMerchantSchema = createSelectSchema(merchants);

// Export types for the new tables
export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;
export type Category = typeof categoriesTable.$inferSelect;
export type InsertCategory = typeof categoriesTable.$inferInsert;
export type Merchant = typeof merchants.$inferSelect;
export type InsertMerchant = typeof merchants.$inferInsert;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;
export type WishlistItem = typeof wishlist.$inferSelect;
export type InsertWishlistItem = typeof wishlist.$inferInsert;
