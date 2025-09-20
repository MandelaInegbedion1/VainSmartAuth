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

// Extended type for cart items with product data
interface CartItemWithProduct extends CartItem {
  product?: Product;
}
import { useToast } from "@/hooks/use-toast";

interface CartContextType {
  cartItems: CartItemWithProduct[];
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

// Helper functions for localStorage cart management
const getLocalStorageCart = (): Array<{productId: string, quantity: number}> => {
  try {
    if (typeof localStorage === 'undefined') {
      console.warn('localStorage is not available');
      return [];
    }
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

const setLocalStorageCart = (items: Array<{productId: string, quantity: number}>) => {
  try {
    if (typeof localStorage === 'undefined') {
      console.warn('localStorage is not available');
      return;
    }
    localStorage.setItem('cart', JSON.stringify(items));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    throw new Error('Failed to save cart data');
  }
};

const loadLocalStorageCartWithProducts = async (): Promise<CartItemWithProduct[]> => {
  const localCart = getLocalStorageCart();
  
  // Load product data in parallel
  const productPromises = localCart.map(async (item) => {
    try {
      const product = await getProduct(item.productId);
      if (product) {
        return {
          id: `local-${item.productId}`, // Temporary ID for localStorage items
          productId: item.productId,
          quantity: item.quantity,
          userId: 'guest',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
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
  return results.filter(item => item !== null) as CartItemWithProduct[];
};

export const CartProvider = ({ children }: CartProviderProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItemWithProduct[]>([]);
  const [loading, setLoading] = useState(false);

  // Load cart items when user changes
  useEffect(() => {
    const loadCartItems = async () => {
      setLoading(true);
      try {
        if (user) {
          // Load from Firestore for authenticated users
          const firestoreItems = await getCartItems(user.uid);
          
          // Load product data for each cart item in parallel
          const productPromises = firestoreItems.map(async (item) => {
            try {
              const product = await getProduct(item.productId);
              if (product) {
                return {
                  ...item,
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
          const cartItemsWithProducts = results.filter(item => item !== null) as CartItemWithProduct[];
          
          setCartItems(cartItemsWithProducts);
          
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
            
            const migrationProductPromises = updatedItems.map(async (item) => {
              try {
                const product = await getProduct(item.productId);
                if (product) {
                  return {
                    ...item,
                    product
                  };
                }
                return null;
              } catch (error) {
                console.error(`Failed to load product ${item.productId}:`, error);
                return null;
              }
            });
            
            const migrationResults = await Promise.all(migrationProductPromises);
            const updatedCartItemsWithProducts = migrationResults.filter(item => item !== null) as CartItemWithProduct[];
            setCartItems(updatedCartItemsWithProducts);
          }
        } else {
          // Load from localStorage for guests
          const localCart = await loadLocalStorageCartWithProducts();
          setCartItems(localCart);
        }
      } catch (error) {
        console.error("Error loading cart items:", error);
        toast({
          title: "Error",
          description: "Failed to load cart items",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadCartItems();
  }, [user, toast]);

  const addToCart = async (productId: string, quantity: number = 1) => {
    try {
      if (user) {
        // First verify the product exists
        const product = await getProduct(productId);
        if (!product) {
          throw new Error("Product not found");
        }
        
        // Optimistic update - immediately add to state
        const existingItem = cartItems.find(item => item.productId === productId);
        const tempId = `temp-${Date.now()}`;
        
        if (existingItem) {
          // Update existing item quantity immediately
          setCartItems(items => 
            items.map(item => 
              item.productId === productId 
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          );
        } else {
          // Add new item immediately with temporary ID
          const newCartItem: CartItemWithProduct = {
            id: tempId,
            productId,
            quantity,
            userId: user.uid,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            product
          };
          setCartItems(items => [...items, newCartItem]);
        }
        
        // Show success message immediately
        toast({
          title: "Added to cart",
          description: "Item has been added to your cart",
          variant: "default",
        });
        
        // Save to Firestore in background
        try {
          await addToCartFirestore(user.uid, productId, quantity);
          
          // Get the real cart item data from Firestore to replace temp ID
          if (!existingItem) {
            const firestoreItems = await getCartItems(user.uid);
            const realItem = firestoreItems.find(item => item.productId === productId);
            if (realItem) {
              setCartItems(items => 
                items.map(item => 
                  item.id === tempId 
                    ? { ...item, id: realItem.id }
                    : item
                )
              );
            }
          }
        } catch (firestoreError) {
          // Revert optimistic update on failure
          if (existingItem) {
            setCartItems(items => 
              items.map(item => 
                item.productId === productId 
                  ? { ...item, quantity: item.quantity - quantity }
                  : item
              )
            );
          } else {
            setCartItems(items => items.filter(item => item.id !== tempId));
          }
          
          toast({
            title: "Error",
            description: "Failed to add item to cart",
            variant: "destructive",
          });
          throw firestoreError;
        }
      } else {
        // First verify the product exists
        const product = await getProduct(productId);
        if (!product) {
          throw new Error("Product not found");
        }
        
        // Guest user - save to localStorage
        const localCart = getLocalStorageCart();
        const existingItemIndex = localCart.findIndex(item => item.productId === productId);
        
        if (existingItemIndex >= 0) {
          // Update existing item quantity
          localCart[existingItemIndex].quantity += quantity;
        } else {
          // Add new item
          localCart.push({ productId, quantity });
        }
        
        setLocalStorageCart(localCart);
        
        // Immediately add to state without reloading
        const newCartItem: CartItemWithProduct = {
          id: `local-${productId}`,
          productId,
          quantity: existingItemIndex >= 0 ? localCart[existingItemIndex].quantity : quantity,
          userId: 'guest',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          product
        };
        
        if (existingItemIndex >= 0) {
          // Update existing item in state
          setCartItems(items => 
            items.map(item => 
              item.productId === productId 
                ? { ...item, quantity: localCart[existingItemIndex].quantity }
                : item
            )
          );
        } else {
          // Add new item to state
          setCartItems(items => [...items, newCartItem]);
        }

        toast({
          title: "Added to cart",
          description: "Item saved to your cart. Sign in to checkout!",
          variant: "default",
        });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      console.error("Error type:", typeof error);
      console.error("Error constructor:", error?.constructor?.name);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }
      
      // Check if it's a Firebase auth error
      if (error && typeof error === 'object' && 'code' in error) {
        console.error("Firebase error code:", (error as any).code);
        console.error("Firebase error message:", (error as any).message);
      }
      
      toast({
        title: "Error",
        description: `Failed to add item to cart: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
      if (user) {
        // Authenticated user - remove from Firestore
        await removeFromCartFirestore(cartItemId);
        
        // Remove from local state
        setCartItems(items => items.filter(item => item.id !== cartItemId));
      } else {
        // Guest user - remove from localStorage
        // Extract productId from the cartItemId (format: "local-{productId}")
        const productId = cartItemId.replace('local-', '');
        const localCart = getLocalStorageCart();
        const updatedCart = localCart.filter(item => item.productId !== productId);
        
        setLocalStorageCart(updatedCart);
        
        // Reload cart from localStorage
        const cartItems = await loadLocalStorageCartWithProducts();
        setCartItems(cartItems);
      }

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