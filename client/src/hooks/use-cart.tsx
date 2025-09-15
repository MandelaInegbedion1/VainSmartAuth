import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  getCartItems, 
  addToCart as addToCartFirestore, 
  removeFromCart as removeFromCartFirestore,
  updateCartItemQuantity as updateCartItemQuantityFirestore,
  getProduct
} from "@/lib/firestore-products";
import type { CartItem, Product } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType>({
  cartItems: [],
  cartCount: 0,
  addToCart: async () => {},
  removeFromCart: async () => {},
  updateQuantity: async () => {},
  clearCart: () => {},
  loading: false,
});

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load cart items when user changes
  useEffect(() => {
    const loadCartItems = async () => {
      setLoading(true);
      try {
        if (user) {
          // Load from Firestore for registered users
          const items = await getCartItems(user.uid);
          setCartItems(items);
          
          // Migrate any localStorage cart items to Firestore
          const localCart = getLocalStorageCart();
          if (localCart.length > 0) {
            for (const localItem of localCart) {
              await addToCartFirestore(user.uid, localItem.productId, localItem.quantity);
            }
            // Clear localStorage after migration
            localStorage.removeItem('cart');
            // Reload cart items
            const updatedItems = await getCartItems(user.uid);
            setCartItems(updatedItems);
          }
        } else {
          // Load from localStorage for guests
          const localCart = await loadLocalStorageCartWithProducts();
          setCartItems(localCart);
        }
      } catch (error) {
        console.error("Error loading cart items:", error);
        // Don't show cart loading errors to admin users
        const isCurrentlyOnAdminPage = window.location.pathname.startsWith('/admin');
        if (!isCurrentlyOnAdminPage) {
          toast({
            title: "Error",
            description: "Failed to load cart items",
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadCartItems();
  }, [user, toast]);

  const addToCart = async (productId: string, quantity: number = 1) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your cart",
        variant: "destructive",
      });
      return;
    }

    try {
      await addToCartFirestore(user.uid, productId, quantity);
      
      // Reload cart items
      const items = await getCartItems(user.uid);
      setCartItems(items);

      toast({
        title: "Added to cart",
        description: "Item has been added to your cart",
        variant: "default",
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    if (!user) return;

    try {
      await removeFromCartFirestore(cartItemId);
      
      // Remove from local state
      setCartItems(items => items.filter(item => item.id !== cartItemId));

      toast({
        title: "Removed from cart",
        description: "Item has been removed from your cart",
        variant: "default",
      });
    } catch (error) {
      console.error("Error removing from cart:", error);
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (!user || quantity < 1) return;

    try {
      await updateCartItemQuantityFirestore(cartItemId, quantity);
      
      // Update local state
      setCartItems(items => 
        items.map(item => 
          item.id === cartItemId ? { ...item, quantity } : item
        )
      );
    } catch (error) {
      console.error("Error updating cart quantity:", error);
      toast({
        title: "Error",
        description: "Failed to update item quantity",
        variant: "destructive",
      });
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const value = {
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    loading,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};