// Role-based feature mapping for VainSmart marketplace
// Maps each user role to their available features across different panels

export const panelFeatures = {
  admin: [
    "View/manage all users",
    "Approve/reject merchants", 
    "Manage categories",
    "Remove illegal products",
    "Track all orders & payments",
    "Monitor platform wallet",
    "Resolve disputes",
    "Moderate reviews"
  ],
  merchant: [
    "Submit merchant application",
    "Upload/manage products", 
    "View/manage orders",
    "Access merchant wallet",
    "View transaction history"
  ],
  customer: [
    "Browse categories & products",
    "Add to cart/wishlist",
    "Place orders & make payments", 
    "Track orders",
    "Manage wallet & P2P transfers",
    "Leave product reviews"
  ]
} as const;

// Type definitions for role-based access
export type UserRole = keyof typeof panelFeatures;
export type AdminFeature = typeof panelFeatures.admin[number];
export type MerchantFeature = typeof panelFeatures.merchant[number]; 
export type CustomerFeature = typeof panelFeatures.customer[number];
export type Feature = AdminFeature | MerchantFeature | CustomerFeature;

// Helper function to check if a user role has access to a specific feature
export const hasFeatureAccess = (userRole: UserRole, feature: Feature): boolean => {
  return (panelFeatures[userRole] as readonly string[]).includes(feature);
};

// Helper function to get all features for a role
export const getFeaturesForRole = (userRole: UserRole): readonly string[] => {
  return panelFeatures[userRole];
};

// Collection mapping to roles (based on the Firestore schema)
export const collectionAccess = {
  users: {
    admin: ["read", "write", "delete"],
    merchant: ["read:own"], 
    customer: ["read:own", "write:own"]
  },
  merchants: {
    admin: ["read", "write", "delete"],
    merchant: ["read:own", "write:own"],
    customer: []
  },
  products: {
    admin: ["read", "write", "delete"],
    merchant: ["read", "write:own", "delete:own"],
    customer: ["read"]
  },
  categories: {
    admin: ["read", "write", "delete"],
    merchant: ["read"],
    customer: ["read"]
  },
  orders: {
    admin: ["read", "write"], 
    merchant: ["read:own", "write:own"],
    customer: ["read:own", "write:own"]
  },
  payments: {
    admin: ["read", "write"],
    merchant: ["read:own"],
    customer: ["read:own", "write:own"]
  },
  wallets: {
    admin: ["read", "write"],
    merchant: ["read:own", "write:own"],
    customer: ["read:own", "write:own"] 
  },
  transactions: {
    admin: ["read", "write"],
    merchant: ["read:own"],
    customer: ["read:own"]
  },
  cart_items: {
    admin: [],
    merchant: [],
    customer: ["read:own", "write:own", "delete:own"]
  },
  wishlist: {
    admin: [],
    merchant: [], 
    customer: ["read:own", "write:own", "delete:own"]
  },
  reviews: {
    admin: ["read", "write", "delete"],
    merchant: ["read:own", "write:own"],
    customer: ["read", "write:own", "delete:own"]
  }
} as const;

// Helper to check collection access permissions
export const hasCollectionAccess = (
  userRole: UserRole, 
  collection: keyof typeof collectionAccess, 
  operation: string
): boolean => {
  const permissions = collectionAccess[collection][userRole] as readonly string[];
  return permissions.includes(operation);
};