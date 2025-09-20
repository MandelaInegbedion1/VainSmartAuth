import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  getWishlistItems, 
  addToWishlist as addToWishlistFirestore, 
  removeFromWishlist as removeFromWishlistFirestore,
  isInWishlist as isInWishlistFirestore,
  getProduct
} from "@/lib/firestore-products";
import type { WishlistItem, Product } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Extended type for wishlist items with product data
interface WishlistItemWithProduct extends WishlistItem {
  product?: Product;
}

interface WishlistContextType {
  wishlistItems: WishlistItemWithProduct[];
  wishlistCount: number;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (wishlistItemId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistItems: [],
  wishlistCount: 0,
  addToWishlist: async () => {},
  removeFromWishlist: async () => {},
  isInWishlist: () => false,
  loading: false,
});

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};

interface WishlistProviderProps {
  children: ReactNode;
}

// Helper functions for localStorage wishlist management
const getLocalStorageWishlist = (): Array<{productId: string}> => {
  try {
    const stored = localStorage.getItem('wishlist');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const setLocalStorageWishlist = (items: Array<{productId: string}>) => {
  localStorage.setItem('wishlist', JSON.stringify(items));
};

const loadLocalStorageWishlistWithProducts = async (): Promise<WishlistItemWithProduct[]> => {
  const localWishlist = getLocalStorageWishlist();
  
  // Load product data in parallel
  const productPromises = localWishlist.map(async (item) => {
    try {
      const product = await getProduct(item.productId);
      if (product) {
        return {
          id: `local-${item.productId}`, // Temporary ID for localStorage items
          productId: item.productId,
          userId: 'guest',
          createdAt: new Date().toISOString(),
          product
        };
      }
      return null;
    } catch (error) {
      console.error(`Failed to load product ${item.productId}:`, error);
      return null;
    }
  });
  
  const results = await Promise.all(productPromises);
  return results.filter(item => item !== null) as WishlistItemWithProduct[];
};

export const WishlistProvider = ({ children }: WishlistProviderProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wishlistItems, setWishlistItems] = useState<WishlistItemWithProduct[]>([]);
  const [loading, setLoading] = useState(false);

  // Load wishlist items when user changes
  useEffect(() => {
    const loadWishlistItems = async () => {
      setLoading(true);
      try {
        if (user) {
          // Load from Firestore for registered users
          const items = await getWishlistItems(user.uid);
          
          // Hydrate each item with full product details in parallel
          const productPromises = items.map(async (item) => {
            try {
              const product = await getProduct(item.productId);
              if (product) {
                return { ...item, product };
              }
              return { ...item, product: undefined };
            } catch (error) {
              console.error(`Failed to load product ${item.productId}:`, error);
              return { ...item, product: undefined };
            }
          });
          
          const hydratedItems = await Promise.all(productPromises);
          setWishlistItems(hydratedItems);
          
          // Migrate any localStorage wishlist items to Firestore
          const localWishlist = getLocalStorageWishlist();
          if (localWishlist.length > 0) {
            for (const localItem of localWishlist) {
              await addToWishlistFirestore(user.uid, localItem.productId);
            }
            // Clear localStorage after migration
            localStorage.removeItem('wishlist');
            // Reload wishlist items and hydrate with product details in parallel
            const updatedItems = await getWishlistItems(user.uid);
            const migrationProductPromises = updatedItems.map(async (item) => {
              try {
                const product = await getProduct(item.productId);
                if (product) {
                  return { ...item, product };
                }
                return { ...item, product: undefined };
              } catch (error) {
                console.error(`Failed to load product ${item.productId}:`, error);
                return { ...item, product: undefined };
              }
            });
            
            const hydratedUpdatedItems = await Promise.all(migrationProductPromises);
            setWishlistItems(hydratedUpdatedItems);
          }
        } else {
          // Load from localStorage for guests
          const localWishlist = await loadLocalStorageWishlistWithProducts();
          setWishlistItems(localWishlist);
        }
      } catch (error) {
        console.error("Error loading wishlist items:", error);
        toast({
          title: "Error",
          description: "Failed to load wishlist items",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadWishlistItems();
  }, [user, toast]);

  const addToWishlist = async (productId: string) => {
    try {
      if (user) {
        // Check if item already exists
        const existingItem = wishlistItems.find(item => item.productId === productId);
        if (existingItem) {
          toast({
            title: "Already in wishlist",
            description: "This item is already in your wishlist",
            variant: "default",
          });
          return;
        }
        
        // Get product data for optimistic update
        const product = await getProduct(productId);
        if (!product) {
          throw new Error("Product not found");
        }
        
        // Optimistic update - immediately add to state
        const tempId = `temp-${Date.now()}`;
        const newWishlistItem: WishlistItemWithProduct = {
          id: tempId,
          productId,
          userId: user.uid,
          createdAt: new Date().toISOString(),
          product
        };
        
        setWishlistItems(items => [...items, newWishlistItem]);
        
        // Show success message immediately
        toast({
          title: "Added to wishlist",
          description: "Item has been added to your wishlist",
          variant: "default",
        });
        
        // Save to Firestore in background
        try {
          await addToWishlistFirestore(user.uid, productId);
          
          // Get the real wishlist item data from Firestore to replace temp ID
          const firestoreItems = await getWishlistItems(user.uid);
          const realItem = firestoreItems.find(item => item.productId === productId);
          if (realItem) {
            setWishlistItems(items => 
              items.map(item => 
                item.id === tempId 
                  ? { ...item, id: realItem.id }
                  : item
              )
            );
          }
        } catch (firestoreError) {
          // Revert optimistic update on failure
          setWishlistItems(items => items.filter(item => item.id !== tempId));
          
          toast({
            title: "Error",
            description: "Failed to add item to wishlist",
            variant: "destructive",
          });
          throw firestoreError;
        }
      } else {
        // Guest user - save to localStorage
        const localWishlist = getLocalStorageWishlist();
        const existingItem = localWishlist.find(item => item.productId === productId);
        
        if (!existingItem) {
          // Add new item to wishlist
          localWishlist.push({ productId });
          setLocalStorageWishlist(localWishlist);
          
          // Reload wishlist from localStorage
          const wishlistItems = await loadLocalStorageWishlistWithProducts();
          setWishlistItems(wishlistItems);

          toast({
            title: "Added to wishlist",
            description: "Item saved to your wishlist. Sign in to sync!",
            variant: "default",
          });
        } else {
          toast({
            title: "Already in wishlist",
            description: "This item is already in your wishlist",
            variant: "default",
          });
        }
      }
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      toast({
        title: "Error",
        description: "Failed to add item to wishlist",
        variant: "destructive",
      });
    }
  };

  const removeFromWishlist = async (wishlistItemId: string) => {
    try {
      if (user) {
        // Authenticated user - remove from Firestore
        await removeFromWishlistFirestore(wishlistItemId);
        
        // Remove from local state
        setWishlistItems(items => items.filter(item => item.id !== wishlistItemId));
      } else {
        // Guest user - remove from localStorage
        // Extract productId from the wishlistItemId (format: "local-{productId}")
        const productId = wishlistItemId.replace('local-', '');
        const localWishlist = getLocalStorageWishlist();
        const updatedWishlist = localWishlist.filter(item => item.productId !== productId);
        
        setLocalStorageWishlist(updatedWishlist);
        
        // Reload wishlist from localStorage
        const wishlistItems = await loadLocalStorageWishlistWithProducts();
        setWishlistItems(wishlistItems);
      }

      toast({
        title: "Removed from wishlist",
        description: "Item has been removed from your wishlist",
        variant: "default",
      });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      toast({
        title: "Error",
        description: "Failed to remove item from wishlist",
        variant: "destructive",
      });
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlistItems.some(item => item.productId === productId);
  };

  const wishlistCount = wishlistItems.length;

  const value = {
    wishlistItems,
    wishlistCount,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    loading,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};