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
  const wishlistItems: WishlistItemWithProduct[] = [];
  
  for (const item of localWishlist) {
    try {
      const product = await getProduct(item.productId);
      if (product) {
        wishlistItems.push({
          id: `local-${item.productId}`, // Temporary ID for localStorage items
          productId: item.productId,
          userId: 'guest',
          createdAt: new Date().toISOString(),
          product
        });
      }
    } catch (error) {
      console.error(`Failed to load product ${item.productId}:`, error);
    }
  }
  
  return wishlistItems;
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
          
          // Hydrate each item with full product details
          const hydratedItems: WishlistItemWithProduct[] = [];
          for (const item of items) {
            try {
              const product = await getProduct(item.productId);
              if (product) {
                hydratedItems.push({ ...item, product });
              }
            } catch (error) {
              console.error(`Failed to load product ${item.productId}:`, error);
              hydratedItems.push({ ...item, product: undefined });
            }
          }
          setWishlistItems(hydratedItems);
          
          // Migrate any localStorage wishlist items to Firestore
          const localWishlist = getLocalStorageWishlist();
          if (localWishlist.length > 0) {
            for (const localItem of localWishlist) {
              await addToWishlistFirestore(user.uid, localItem.productId);
            }
            // Clear localStorage after migration
            localStorage.removeItem('wishlist');
            // Reload wishlist items and hydrate with product details
            const updatedItems = await getWishlistItems(user.uid);
            const hydratedUpdatedItems: WishlistItemWithProduct[] = [];
            for (const item of updatedItems) {
              try {
                const product = await getProduct(item.productId);
                if (product) {
                  hydratedUpdatedItems.push({ ...item, product });
                }
              } catch (error) {
                console.error(`Failed to load product ${item.productId}:`, error);
                hydratedUpdatedItems.push({ ...item, product: undefined });
              }
            }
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
        // Authenticated user - save to Firestore
        await addToWishlistFirestore(user.uid, productId);
        
        // Reload wishlist items and hydrate with product details
        const items = await getWishlistItems(user.uid);
        const hydratedItems: WishlistItemWithProduct[] = [];
        for (const item of items) {
          try {
            const product = await getProduct(item.productId);
            if (product) {
              hydratedItems.push({ ...item, product });
            }
          } catch (error) {
            console.error(`Failed to load product ${item.productId}:`, error);
            hydratedItems.push({ ...item, product: undefined });
          }
        }
        setWishlistItems(hydratedItems);

        toast({
          title: "Added to wishlist",
          description: "Item has been added to your wishlist",
          variant: "default",
        });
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