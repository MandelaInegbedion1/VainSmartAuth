import { z } from "zod";

// Enhanced User Profile Schema for Firestore
export const userProfileSchema = z.object({
  uid: z.string(), // Firebase Auth UID
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  fullName: z.string().optional(), // Computed field for search: "firstName lastName"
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
  status: z.enum(["active", "suspended"]).default("active"),
  suspensionReason: z.string().optional(),
  suspendedBy: z.string().optional(), // Admin UID who suspended the user
  suspendedAt: z.string().optional(), // ISO date string
  reactivatedBy: z.string().optional(), // Admin UID who reactivated the user
  reactivatedAt: z.string().optional(), // ISO date string
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().optional(), // ISO date string
});

// Base merchant schema with common fields
const baseMerchantSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  businessType: z.enum(["Distributor", "Wholesaler", "Retailer"]),
  contactFirstName: z.string().min(1, "Contact first name is required"),
  contactLastName: z.string().min(1, "Contact last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone number is required"),
  bankAccountDetails: z.object({
    bankName: z.string().min(1, "Bank name is required"),
    accountNumber: z.string().min(1, "Account number is required"),
    accountName: z.string().min(1, "Account name is required"),
  }),
  approved: z.boolean().default(false),
  status: z.enum(["active", "suspended"]).default("active"),
  suspensionReason: z.string().optional(),
  suspendedBy: z.string().optional(), // Admin UID who suspended the merchant
  suspendedAt: z.string().optional(), // ISO date string
  reactivatedBy: z.string().optional(), // Admin UID who reactivated the merchant
  reactivatedAt: z.string().optional(), // ISO date string
  rejectionReason: z.string().optional(), // Reason for rejection if not approved
  createdAt: z.string(), // ISO date string
});

// Merchant Registration Schema for Firestore - Discriminated Union
// Document ID will be Firebase Auth UID
export const merchantSchema = z.discriminatedUnion("merchantType", [
  // Individual merchants need government ID, CAC is optional
  baseMerchantSchema.extend({
    merchantType: z.literal("Individual"),
    governmentId: z.object({
      idType: z.enum(["NIN", "Driver's License", "International Passport"]),
      idNumber: z.string().min(1, "ID number is required"),
    }),
    cacNumber: z.string().optional(),
  }),
  // Organization merchants need CAC number, government ID is optional
  baseMerchantSchema.extend({
    merchantType: z.literal("Organization"),
    cacNumber: z.string().min(1, "CAC number is required"),
    governmentId: z.object({
      idType: z.enum(["NIN", "Driver's License", "International Passport"]),
      idNumber: z.string(),
    }).optional(),
  }),
]);

// Insert schemas for forms
export const insertUserProfileSchema = userProfileSchema.omit({
  uid: true,
  role: true,
  createdAt: true,
  updatedAt: true,
});

// Base insert merchant schema without approved and createdAt fields
const baseInsertMerchantSchema = baseMerchantSchema.omit({
  approved: true,
  createdAt: true,
});

// Insert merchant schema - discriminated union approach
export const insertMerchantSchema = z.discriminatedUnion("merchantType", [
  // Individual merchants insert schema
  baseInsertMerchantSchema.extend({
    merchantType: z.literal("Individual"),
    governmentId: z.object({
      idType: z.enum(["NIN", "Driver's License", "International Passport"]),
      idNumber: z.string().min(1, "ID number is required"),
    }),
    cacNumber: z.string().optional(),
  }),
  // Organization merchants insert schema
  baseInsertMerchantSchema.extend({
    merchantType: z.literal("Organization"),
    cacNumber: z.string().min(1, "CAC number is required"),
    governmentId: z.object({
      idType: z.enum(["NIN", "Driver's License", "International Passport"]),
      idNumber: z.string(),
    }).optional(),
  }),
]);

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
  imageUrl: z.string().optional(), // Legacy field for compatibility
  images: z.array(z.string().url()).min(1, "At least one image is required"),
  merchantId: z.string().min(1, "Merchant ID is required"),
  stock: z.number().int().min(0, "Stock cannot be negative").default(0),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().int().min(0).default(0),
  tags: z.array(z.string()).optional(),
  status: z.enum(["pending_approval", "published", "rejected", "suspended", "draft"]).default("pending_approval"),
  deleted: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  // Promotion/Flash Sale fields
  discountPrice: z.number().positive().optional(), // Sale price when on promotion
  flashSaleEndDate: z.string().optional(), // ISO date string - when flash sale ends
  isFlashSale: z.boolean().default(false), // True if currently in flash sale
  promotionId: z.string().optional(), // Link to promotion if part of one
  // Approval fields
  approvedBy: z.string().optional(), // Admin UID who approved
  approvedAt: z.string().optional(), // ISO date string
  rejectedBy: z.string().optional(), // Admin UID who rejected
  rejectedAt: z.string().optional(), // ISO date string
  rejectionReason: z.string().optional(),
  suspendedBy: z.string().optional(), // Admin UID who suspended
  suspendedAt: z.string().optional(), // ISO date string
  suspensionReason: z.string().optional(),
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
    subtotal: z.number().positive(), // Product subtotal (price * quantity)
  })),
  totalAmount: z.number().positive("Total amount must be positive"), // Backward compatibility
  grossTotal: z.number().positive("Gross total must be positive"), // Total order value before commission
  merchantEarnings: z.number().positive("Merchant earnings must be positive"), // Amount after commission deduction
  platformEarnings: z.number().min(0, "Platform earnings cannot be negative"), // Commission amount
  commissionRate: z.number().min(0).max(1).default(0.10), // Commission rate (default 10%)
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).default("pending"),
  orderStatus: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "rejected"]).default("pending"),
  refundStatus: z.enum(["none", "requested", "approved", "rejected", "completed"]).default("none"),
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
  icon: z.string().optional(), // Emoji or icon for category
  subcategories: z.array(z.string()).optional().default([]), // List of subcategories
  isActive: z.boolean().default(true),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().optional(), // ISO date string
});

// Platform wallet constant
export const PLATFORM_WALLET_ID = "platformWallet" as const;

// Wallet schema for Firestore (Customer, Merchant, Platform wallets)
export const walletSchema = z.object({
  id: z.string(), // Firestore document ID (customerId, merchantId, or PLATFORM_WALLET_ID)
  balance: z.number().int().min(0, "Balance cannot be negative").default(0), // Amount in minor units (kobo for NGN)
  pendingSettlement: z.number().int().min(0).optional(), // For merchant wallets only, in minor units
  totalCommissionEarned: z.number().int().min(0).optional(), // For platform wallet only, in minor units
  currency: z.string().default("NGN"),
  walletType: z.enum(["customer", "merchant", "platform"]),
  lastUpdated: z.string(), // ISO date string
  createdAt: z.string(), // ISO date string
});

// Transaction schema for Firestore
export const transactionSchema = z.object({
  id: z.string(), // Firestore document ID
  type: z.enum(["P2P", "order_payment", "refund", "commission", "top_up", "withdrawal"]),
  fromUserId: z.string().optional(), // Sender for P2P transfers
  toUserId: z.string().optional(), // Receiver for P2P transfers
  fromWalletId: z.string().optional(), // Source wallet ID
  toWalletId: z.string().optional(), // Destination wallet ID
  orderId: z.string().optional(), // Related order for order payments
  amount: z.number().int().positive("Amount must be positive"), // Amount in minor units (kobo for NGN)
  fee: z.number().int().min(0).default(0), // Transaction fee in minor units
  currency: z.string().default("NGN"),
  status: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).default("pending"),
  reference: z.string().optional(), // Payment gateway reference (for idempotency)
  description: z.string().optional(),
  metadata: z.record(z.any()).optional(), // Additional transaction data
  paymentMethod: z.enum(["wallet", "paystack", "flutterwave", "bank_transfer"]).optional(),
  gatewayResponse: z.record(z.any()).optional(), // Payment gateway response
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().optional(), // ISO date string
});

// Product categories (for seeding)
export const categories = [
  "Publishing",
  "Phones/Mobile services",
  "Pets & Animal",
  "Properties/Rent",
  "Sports",
  "Fashion/Clothing",
  "General Services",
  "Science & Technology",
  "Food & Restaurants",
  "Entertainment",
  "Electronic products",
  "Building/construction",
  "Miscellaneous"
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

export const insertWalletSchema = walletSchema.omit({
  id: true,
  createdAt: true,
  lastUpdated: true,
});

export const insertTransactionSchema = transactionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Withdrawal Requests schema for Firestore
export const withdrawalRequestSchema = z.object({
  id: z.string(), // Firestore document ID (requestId)
  merchantId: z.string().min(1, "Merchant ID is required"),
  amount: z.number().int().positive("Amount must be positive"), // Amount in minor units (kobo for NGN)
  currency: z.string().default("NGN"),
  bankDetails: z.object({
    bankName: z.string().min(1, "Bank name is required"),
    accountNumber: z.string().min(1, "Account number is required"),
    accountName: z.string().min(1, "Account name is required"),
  }),
  status: z.enum(["pending", "approved", "rejected", "processing", "completed"]).default("pending"),
  requestedAt: z.string(), // ISO date string
  processedAt: z.string().optional(), // ISO date string when approved/rejected
  processedBy: z.string().optional(), // Admin UID who processed the request
  rejectionReason: z.string().optional(), // Reason for rejection if rejected
  transactionReference: z.string().optional(), // Payment reference when completed
  notes: z.string().optional(),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().optional(), // ISO date string
});

// Refund schema for Firestore (/refunds/{refundId})
export const refundSchema = z.object({
  id: z.string(), // Firestore document ID
  orderId: z.string().min(1, "Order ID is required"),
  customerId: z.string().min(1, "Customer ID is required"),
  merchantId: z.string().min(1, "Merchant ID is required"),
  refundAmount: z.number().int().positive("Refund amount must be positive"), // Amount in minor units (kobo)
  commissionReversed: z.number().int().min(0, "Commission reversed cannot be negative"), // Platform commission to reverse (kobo)
  reason: z.string().min(1, "Refund reason is required"),
  status: z.enum(["pending", "approved", "rejected", "completed"]).default("pending"),
  rejectionReason: z.string().optional(), // Reason for rejection if status is rejected
  requestedBy: z.enum(["customer", "admin"]), // Who initiated the refund
  processedBy: z.string().optional(), // Admin ID who processed the refund
  processedAt: z.string().optional(), // ISO date string when processed
  originalOrderAmount: z.number().int().positive(), // Original order amount for reference (kobo)
  merchantDeduction: z.number().int().min(0), // Amount to deduct from merchant wallet (kobo)
  customerCredit: z.number().int().positive(), // Amount to credit to customer wallet (kobo)
  transactionId: z.string().optional(), // Transaction ID for atomic refund operation
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

// Notifications schema for Firestore
export const notificationSchema = z.object({
  id: z.string(), // Firestore document ID
  userId: z.string().min(1, "User ID is required"), // Recipient user ID
  type: z.enum(["withdrawal_approved", "withdrawal_rejected", "refund_approved", "refund_rejected", "refund_processed", "order_status", "payment", "system", "marketing"]),
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  data: z.record(z.any()).optional(), // Additional notification data
  read: z.boolean().default(false),
  emailSent: z.boolean().default(false),
  smsSent: z.boolean().default(false),
  pushSent: z.boolean().default(false),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  expiresAt: z.string().optional(), // ISO date string for auto-cleanup
  createdAt: z.string(), // ISO date string
  readAt: z.string().optional(), // ISO date string when read
});

// Insert schemas for new entities
export const insertWithdrawalRequestSchema = withdrawalRequestSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  requestedAt: true,
  processedAt: true,
  processedBy: true,
});

export const insertRefundSchema = refundSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  processedAt: true,
  processedBy: true,
  transactionId: true,
});

export const insertNotificationSchema = notificationSchema.omit({
  id: true,
  createdAt: true,
  readAt: true,
});

// Promotions Schema (Flash Sales, Discounts, Special Offers)
export const promotionSchema = z.object({
  id: z.string(), // Firestore document ID
  title: z.string().min(1, "Promotion title is required"),
  description: z.string().optional(),
  type: z.enum(["admin", "merchant"]), // Who created it
  createdBy: z.string(), // Admin or Merchant UID
  merchantId: z.string().optional(), // Only for merchant promotions
  productIds: z.array(z.string()).min(1, "At least one product is required"), // Products in promotion
  discountPercentage: z.number().min(1).max(100), // Discount percentage (1-100%)
  startDate: z.string(), // ISO date string
  endDate: z.string(), // ISO date string
  isActive: z.boolean().default(false), // Currently active
  status: z.enum(["pending_approval", "approved", "rejected", "expired"]).default("pending_approval"),
  approvedBy: z.string().optional(), // Admin UID who approved
  approvedAt: z.string().optional(), // ISO date string
  rejectedBy: z.string().optional(), // Admin UID who rejected
  rejectedAt: z.string().optional(), // ISO date string
  rejectionReason: z.string().optional(),
  country: z.string().min(1, "Country is required"), // Location-based promotions
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

export const insertPromotionSchema = promotionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedBy: true,
  approvedAt: true,
  rejectedBy: true,
  rejectedAt: true,
  rejectionReason: true,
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
export type Wallet = z.infer<typeof walletSchema>;
export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type WithdrawalRequest = z.infer<typeof withdrawalRequestSchema>;
export type InsertWithdrawalRequest = z.infer<typeof insertWithdrawalRequestSchema>;
export type Refund = z.infer<typeof refundSchema>;
export type InsertRefund = z.infer<typeof insertRefundSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Promotion = z.infer<typeof promotionSchema>;
export type InsertPromotion = z.infer<typeof insertPromotionSchema>;
export type ProductCategory = typeof categories[number];