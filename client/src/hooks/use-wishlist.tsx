import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  getWishlistItems, 
  addToWishlist as addToWishlistFirestore, 
  removeFromWishlist as removeFromWishlistFirestore,
  isInWishlist as isInWishlistFirestore
} from "@/lib/firestore-products";
import type { WishlistItem } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface WishlistContextType {
  wishlistItems: WishlistItem[];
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

export const WishlistProvider = ({ children }: WishlistProviderProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load wishlist items when user changes
  useEffect(() => {
    const loadWishlistItems = async () => {
      if (!user) {
        setWishlistItems([]);
        return;
      }

      setLoading(true);
      try {
        const items = await getWishlistItems(user.uid);
        setWishlistItems(items);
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
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your wishlist",
        variant: "destructive",
      });
      return;
    }

    try {
      await addToWishlistFirestore(user.uid, productId);
      
      // Reload wishlist items
      const items = await getWishlistItems(user.uid);
      setWishlistItems(items);

      toast({
        title: "Added to wishlist",
        description: "Item has been added to your wishlist",
        variant: "default",
      });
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
    if (!user) return;

    try {
      await removeFromWishlistFirestore(wishlistItemId);
      
      // Remove from local state
      setWishlistItems(items => items.filter(item => item.id !== wishlistItemId));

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