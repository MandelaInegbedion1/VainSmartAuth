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
