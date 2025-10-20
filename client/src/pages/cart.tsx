// Import React hooks for state management
import { useState } from "react";
// Import wouter for client-side routing
import { useLocation } from "wouter";
// Import lucide icons for UI elements
import { ShoppingBag, Plus, Minus, Trash2, ArrowLeft, CreditCard } from "lucide-react";
// Import UI components from shadcn/ui library
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
// Import custom hooks for cart management, authentication, and notifications
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

// Main component for shopping cart page - displays and manages user's cart items
export default function Cart() {
  // Hook: Get navigation function for routing
  const [, navigate] = useLocation();
  // Hook: Get authenticated user and loading state
  const { user, loading: authLoading } = useAuth();
  // Hook: Get cart data and functions (items, count, add/remove/update)
  const { cartItems, cartCount, removeFromCart, updateQuantity, loading: cartLoading } = useCart();
  // Hook: Get toast notification function
  const { toast } = useToast();
  // State: Track which cart items are currently being updated (for loading states)
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());

  // Computed Value: Calculate subtotal from all cart items
  const subtotal = cartItems.reduce((total, item) => total + (item.quantity * (item.product?.price || 0)), 0);
  // Computed Value: Calculate shipping cost (free over ₦1000)
  const shipping = subtotal > 1000 ? 0 : 100; // Free shipping over ₦1000
  // Computed Value: Calculate order total (subtotal + shipping)
  const total = subtotal + shipping;

  // Event Handler: Update quantity of a cart item
  const handleUpdateQuantity = async (cartItemId: string, newQuantity: number) => {
    // Validation: Quantity must be at least 1
    if (newQuantity < 1) return;
    
    // Mark this item as updating (for loading state)
    setUpdatingItems(prev => new Set(Array.from(prev).concat(cartItemId)));
    try {
      // Call cart hook to update quantity in Firestore
      await updateQuantity(cartItemId, newQuantity);
    } finally {
      // Remove from updating set after operation completes
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(cartItemId);
        return newSet;
      });
    }
  };

  // Event Handler: Remove an item from the cart
  const handleRemoveItem = async (cartItemId: string) => {
    try {
      // Call cart hook to remove item from Firestore
      await removeFromCart(cartItemId);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    }
  };

  // Event Handler: Navigate to checkout page
  const handleCheckout = () => {
    // Validation: Cart must not be empty
    if (cartItems.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Add some items to your cart before checking out",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to checkout page to complete purchase
    navigate("/checkout");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <ShoppingBag className="w-16 h-16 mx-auto mb-6 text-foreground" />
            <h1 className="text-3xl font-bold text-foreground mb-4">Sign In Required</h1>
            <p className="text-foreground mb-8">
              Please sign in to view and manage your shopping cart.
            </p>
            <Button onClick={() => navigate("/login")} data-testid="button-sign-in">
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="default" size="sm" onClick={() => navigate("/")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Continue Shopping
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
              <p className="text-foreground">
                {cartCount === 0 ? "Your cart is empty" : `${cartCount} item${cartCount !== 1 ? 's' : ''} in your cart`}
              </p>
            </div>
          </div>

          {cartLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : cartItems.length === 0 ? (
            // Empty Cart State
            <div className="text-center py-16">
              <ShoppingBag className="w-24 h-24 mx-auto mb-6 text-foreground opacity-50" />
              <h2 className="text-2xl font-semibold text-foreground mb-4">Your cart is empty</h2>
              <p className="text-foreground mb-8 max-w-md mx-auto">
                Looks like you haven't added any items to your cart yet. 
                Start shopping to fill it up!
              </p>
              <Button onClick={() => navigate("/")} data-testid="button-start-shopping">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Start Shopping
              </Button>
            </div>
          ) : (
            // Cart Items
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items List */}
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Cart Items ({cartItems.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg bg-white shadow-sm">
                        <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {item.product?.imageUrl ? (
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name || 'Product'}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <ShoppingBag className={`w-8 h-8 text-foreground ${item.product?.imageUrl ? 'hidden' : ''}`} />
                        </div>
                        
                        <div className="flex-grow min-w-0">
                          <h3 className="font-semibold text-foreground truncate">
                            {item.product?.name || 'Product Not Found'}
                          </h3>
                          <p className="text-sm text-foreground">
                            {item.product?.description || 'No description available'}
                          </p>
                          <div className="flex items-center mt-2">
                            <span className="text-lg font-bold text-primary">₦{(item.product?.price || 0).toLocaleString()}</span>
                            <Badge variant="secondary" className="ml-2">
                              {(item.product?.stock || 0) > 0 ? 'In Stock' : 'Out of Stock'}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || updatingItems.has(item.id)}
                            data-testid={`button-decrease-${item.id}`}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          
                          <span className="w-12 text-center font-medium">
                            {item.quantity}
                          </span>
                          
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            disabled={updatingItems.has(item.id)}
                            data-testid={`button-increase-${item.id}`}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleRemoveItem(item.id)}
                          data-testid={`button-remove-${item.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal ({cartItems.length} items)</span>
                        <span>₦{subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span className={shipping === 0 ? "text-green-600" : ""}>
                          {shipping === 0 ? "FREE" : `₦${shipping.toLocaleString()}`}
                        </span>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span>₦{total.toLocaleString()}</span>
                    </div>

                    <Button 
                      className="w-full" 
                      size="lg" 
                      onClick={handleCheckout}
                      data-testid="button-checkout"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Proceed to Checkout
                    </Button>

                    <div className="text-center text-sm text-foreground">
                      <p>Secure checkout with 256-bit SSL encryption</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Shipping Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Shipping Information</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Standard delivery: 3-5 business days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      <span>Express delivery available at checkout</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}