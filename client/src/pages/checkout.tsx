import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, CreditCard, MapPin, User, Package, ShoppingBag, AlertCircle, Wallet } from "lucide-react";
import { usePaystackPayment } from "react-paystack";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { createOrder, clearUserCart } from "@/lib/firestore-products";
import { db } from "@/lib/firebase";
import { updateDoc, doc } from "firebase/firestore";
import { useWallet } from "@/hooks/use-wallet";
import { formatCurrency } from "@/lib/utils";
import type { InsertOrder } from "@shared/schema";

export default function Checkout() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { cartItems, cartCount, clearCart } = useCart();
  const { wallet, isWalletLoading } = useWallet();
  const { toast } = useToast();

  // Form states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("paystack");
  const [shippingInfo, setShippingInfo] = useState({
    firstName: "",
    lastName: "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Nigeria"
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (cartCount === 0) {
      toast({
        title: "Cart is empty",
        description: "Add some items to your cart before checking out",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [cartCount, navigate, toast]);

  // Block guest users - show login prompt
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-6 text-destructive" />
            <h1 className="text-3xl font-bold text-foreground mb-4">Sign In Required</h1>
            <p className="text-foreground mb-8">
              Please sign in to complete your purchase. Your cart items are safely saved.
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => navigate("/login")} data-testid="button-sign-in">
                Sign In to Checkout
              </Button>
              <Button variant="outline" onClick={() => navigate("/")}>
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate totals
  const subtotal = cartItems.reduce((total, item) => {
    return total + (item.product?.price || 0) * item.quantity;
  }, 0);
  const shipping = subtotal > 50000 ? 0 : 2000; // Free shipping over ₦50,000
  const tax = Math.round(subtotal * 0.075); // 7.5% VAT
  const total = subtotal + shipping + tax;

  // Format price in Nigerian Naira
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleInputChange = (field: string, value: string) => {
    setShippingInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Development helper to fill form with test data
  const fillTestData = () => {
    setShippingInfo(prev => ({
      ...prev,
      firstName: "John",
      lastName: "Doe",
      email: prev.email || "john.doe@example.com",
      phone: "+234 800 123 4567",
      address: "123 Test Street",
      city: "Lagos",
      state: "Lagos",
      postalCode: "100001"
    }));
  };

  // Paystack configuration
  const paystackConfig = {
    reference: new Date().getTime().toString(),
    email: shippingInfo.email,
    amount: total * 100, // Amount in kobo
    publicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || "",
    currency: "NGN",
    metadata: {
      custom_fields: [
        {
          display_name: "Customer Name",
          variable_name: "customer_name",
          value: `${shippingInfo.firstName} ${shippingInfo.lastName}`
        },
        {
          display_name: "Phone",
          variable_name: "phone",
          value: shippingInfo.phone
        }
      ]
    }
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  const handlePaystackSuccess = async (reference: any) => {
    console.log("Payment successful:", reference);
    setIsProcessing(true);
    
    try {
      // Verify payment with backend
      const response = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reference: reference.reference }),
      });
      
      if (response.ok && user) {
        // Group cart items by merchant
        const itemsByMerchant = cartItems.reduce((groups, item) => {
          const merchantId = item.product?.merchantId || "";
          if (!groups[merchantId]) {
            groups[merchantId] = [];
          }
          groups[merchantId].push(item);
          return groups;
        }, {} as Record<string, typeof cartItems>);

        // Create separate orders for each merchant
        const orderIds = [];
        for (const [merchantId, merchantItems] of Object.entries(itemsByMerchant)) {
          const merchantTotal = merchantItems.reduce((sum, item) => {
            return sum + (item.product?.price || 0) * item.quantity;
          }, 0);
          
          const orderData: InsertOrder = {
            customerId: user.uid,
            merchantId,
            products: merchantItems.map(item => ({
              productId: item.productId,
              productName: item.product?.name || "",
              quantity: item.quantity,
              price: item.product?.price || 0,
              imageUrl: item.product?.imageUrl,
            })),
            totalAmount: merchantTotal,
            paymentStatus: "paid" as const,
            orderStatus: "pending" as const,
            paymentReference: reference.reference,
            shippingAddress: {
              firstName: shippingInfo.firstName,
              lastName: shippingInfo.lastName,
              phone: shippingInfo.phone,
              address: shippingInfo.address,
              city: shippingInfo.city,
              country: shippingInfo.country,
            },
            notes: `Paid via Paystack: ${reference.reference}`,
          };

          const orderId = await createOrder(orderData);
          orderIds.push(orderId);
          console.log(`Order created for merchant ${merchantId}:`, orderId);
        }

        // Clear user's cart from Firestore
        await clearUserCart(user.uid);
        
        // Clear local cart state
        clearCart();
        
        toast({
          title: "Payment Successful!",
          description: `Your payment of ${formatPrice(total)} has been confirmed.`,
          variant: "default",
        });
        
        // Navigate to orders page
        navigate("/orders");
      } else {
        throw new Error("Payment verification failed");
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      toast({
        title: "Payment Verification Failed",
        description: "Please contact support with your transaction reference.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaystackClose = () => {
    toast({
      title: "Payment Cancelled",
      description: "Your payment was cancelled. You can try again.",
      variant: "destructive",
    });
  };

  const handlePlaceOrder = async () => {
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state'];
    const missingFields = requiredFields.filter(field => {
      const value = shippingInfo[field as keyof typeof shippingInfo];
      return !value || value.toString().trim() === '';
    });
    
    console.log("Shipping info:", shippingInfo);
    console.log("Missing fields:", missingFields);
    
    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: `Please fill in the following required fields: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    // Validate cart items have valid merchantIds
    const itemsWithoutMerchant = cartItems.filter(item => 
      !item.product?.merchantId || item.product.merchantId.trim() === ''
    );
    
    if (itemsWithoutMerchant.length > 0) {
      console.error("Cart items without valid merchantId:", itemsWithoutMerchant);
      toast({
        title: "Invalid Cart Items",
        description: "Some items in your cart have invalid merchant information. Please refresh your cart and try again.",
        variant: "destructive",
      });
      return;
    }

    if (paymentMethod === "paystack") {
      // Initialize Paystack payment
      initializePayment({
        onSuccess: handlePaystackSuccess,
        onClose: handlePaystackClose
      });
    } else if (paymentMethod === "wallet" && user) {
      // Handle wallet payment
      setIsProcessing(true);
      
      try {
        // Validate wallet data is loaded and has sufficient balance
        if (isWalletLoading) {
          throw new Error("Loading wallet data, please wait...");
        }
        
        if (!wallet || wallet.balance < (total * 100)) {
          throw new Error("Insufficient wallet balance");
        }

        // Get Firebase auth token
        const authToken = await user.getIdToken();
        // Group cart items by merchant
        const itemsByMerchant = cartItems.reduce((groups, item) => {
          const merchantId = item.product?.merchantId || "";
          if (!groups[merchantId]) {
            groups[merchantId] = [];
          }
          groups[merchantId].push(item);
          return groups;
        }, {} as Record<string, typeof cartItems>);

        // Calculate totals for proper shipping/tax allocation
        const subtotal = cartItems.reduce((sum, item) => {
          return sum + (item.product?.price || 0) * item.quantity;
        }, 0);
        
        const walletReference = `wallet_checkout_${user.uid}_${Date.now()}`;
        
        // Create orders with proper amount allocation (including proportional shipping/tax)
        const orderDetails = [];
        
        for (const [merchantId, merchantItems] of Object.entries(itemsByMerchant)) {
          const merchantSubtotal = merchantItems.reduce((sum, item) => {
            return sum + (item.product?.price || 0) * item.quantity;
          }, 0);
          
          // Allocate shipping and tax proportionally based on merchant's share of subtotal
          const merchantProportion = subtotal > 0 ? merchantSubtotal / subtotal : 0;
          const merchantShipping = shipping * merchantProportion;
          const merchantTax = tax * merchantProportion;
          const merchantTotal = merchantSubtotal + merchantShipping + merchantTax;
          
          const orderData: InsertOrder = {
            customerId: user.uid,
            merchantId,
            products: merchantItems.map(item => ({
              productId: item.productId,
              productName: item.product?.name || "",
              quantity: item.quantity,
              price: item.product?.price || 0,
              imageUrl: item.product?.imageUrl,
            })),
            totalAmount: merchantTotal, // Includes allocated shipping and tax
            paymentStatus: "pending" as const, // Will be updated after payment
            orderStatus: "pending" as const,
            paymentReference: walletReference,
            shippingAddress: {
              firstName: shippingInfo.firstName,
              lastName: shippingInfo.lastName,
              phone: shippingInfo.phone,
              address: shippingInfo.address,
              city: shippingInfo.city,
              country: shippingInfo.country,
            },
            notes: `Wallet payment in progress: ${walletReference}`,
          };

          // Create order and immediately process payment for better error handling
          try {
            const orderId = await createOrder(orderData);
            console.log(`Order created for merchant ${merchantId}:`, orderId);
            
            // Process wallet payment immediately for this order
            const idempotencyKey = `${walletReference}_${merchantId}_${orderId}`;
            
            const walletPaymentResponse = await fetch('/api/wallet/order-checkout', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
                'Idempotency-Key': idempotencyKey,
              },
              body: JSON.stringify({
                orderId: orderId,
                merchantId: merchantId,
                orderAmount: Math.round(merchantTotal * 100), // Convert to minor units (kobo)
                // Commission rate is controlled server-side for security
              }),
            });

            if (!walletPaymentResponse.ok) {
              const errorData = await walletPaymentResponse.json();
              
              // Update order status to failed
              await updateDoc(doc(db, "orders", orderId), {
                paymentStatus: "failed",
                notes: `Payment failed: ${errorData.error || 'Unknown error'}`,
                updatedAt: new Date().toISOString(),
              });
              
              throw new Error(`Wallet payment failed for order ${orderId}: ${errorData.error || 'Unknown error'}`);
            }

            const walletPaymentData = await walletPaymentResponse.json();
            console.log(`✅ Wallet payment successful for order ${orderId}:`, walletPaymentData);
            
            // Update order status to paid
            await updateDoc(doc(db, "orders", orderId), {
              paymentStatus: "paid",
              notes: `Paid via wallet: ${walletPaymentData.reference || walletReference}`,
              updatedAt: new Date().toISOString(),
            });
            
            orderDetails.push({ orderId, merchantId, amount: merchantTotal });
            
          } catch (error) {
            console.error(`Error processing order for merchant ${merchantId}:`, error);
            throw error; // Stop processing further orders if one fails
          }
        }

        // Clear user's cart from Firestore
        await clearUserCart(user.uid);
        
        // Clear local cart state
        clearCart();
        
        toast({
          title: "Payment Successful!",
          description: `Your wallet payment of ${formatPrice(total)} has been processed.`,
          variant: "default",
        });
        
        // Navigate to orders page
        navigate("/orders");
        
      } catch (error) {
        console.error("Wallet payment error:", error);
        toast({
          title: "Wallet Payment Failed",
          description: error instanceof Error ? error.message : "Could not process wallet payment. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    } else if (user) {
      // Handle cash on delivery
      setIsProcessing(true);
      try {
        // Group cart items by merchant for COD orders
        const itemsByMerchant = cartItems.reduce((groups, item) => {
          const merchantId = item.product?.merchantId || "";
          if (!groups[merchantId]) {
            groups[merchantId] = [];
          }
          groups[merchantId].push(item);
          return groups;
        }, {} as Record<string, typeof cartItems>);

        // Create separate COD orders for each merchant
        const orderIds = [];
        for (const [merchantId, merchantItems] of Object.entries(itemsByMerchant)) {
          const merchantTotal = merchantItems.reduce((sum, item) => {
            return sum + (item.product?.price || 0) * item.quantity;
          }, 0);
          
          const orderData: InsertOrder = {
            customerId: user.uid,
            merchantId,
            products: merchantItems.map(item => ({
              productId: item.productId,
              productName: item.product?.name || "",
              quantity: item.quantity,
              price: item.product?.price || 0,
              imageUrl: item.product?.imageUrl,
            })),
            totalAmount: merchantTotal,
            paymentStatus: "pending" as const,
            orderStatus: "pending" as const,
            shippingAddress: {
              firstName: shippingInfo.firstName,
              lastName: shippingInfo.lastName,
              phone: shippingInfo.phone,
              address: shippingInfo.address,
              city: shippingInfo.city,
              country: shippingInfo.country,
            },
            notes: "Cash on Delivery order",
          };

          const orderId = await createOrder(orderData);
          orderIds.push(orderId);
          console.log(`COD Order created for merchant ${merchantId}:`, orderId);
        }

        // Clear user's cart from Firestore
        await clearUserCart(user.uid);
        
        // Clear local cart state
        clearCart();
        
        toast({
          title: "Order Placed Successfully!",
          description: `Your order totaling ${formatPrice(total)} has been confirmed for cash on delivery.`,
          variant: "default",
        });
        
        // Navigate to orders page
        navigate("/orders");
      } catch (error) {
        console.error("COD Order creation error:", error);
        toast({
          title: "Order Failed",
          description: "There was an error processing your order. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    }
  };

  if (cartCount === 0) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="outline" size="sm" onClick={() => navigate("/cart")} data-testid="button-back-to-cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Checkout</h1>
              <p className="text-foreground">
                Complete your order - {cartCount} item{cartCount !== 1 ? 's' : ''} in your cart
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Shipping Information */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 justify-between">
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      Shipping Information
                    </div>
                    {import.meta.env.DEV && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={fillTestData}
                        className="text-xs"
                      >
                        Fill Test Data
                      </Button>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="text-foreground">
                        First Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="firstName"
                        value={shippingInfo.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        data-testid="input-first-name"
                        className={!shippingInfo.firstName.trim() ? "border-red-300" : ""}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-foreground">
                        Last Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="lastName"
                        value={shippingInfo.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        data-testid="input-last-name"
                        className={!shippingInfo.lastName.trim() ? "border-red-300" : ""}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="text-foreground">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={shippingInfo.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      data-testid="input-email"
                      className={!shippingInfo.email.trim() ? "border-red-300" : ""}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className="text-foreground">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      value={shippingInfo.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+234 800 000 0000"
                      data-testid="input-phone"
                      className={!shippingInfo.phone.trim() ? "border-red-300" : ""}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="address" className="text-foreground">
                      Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="address"
                      value={shippingInfo.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Street address"
                      data-testid="input-address"
                      className={!shippingInfo.address.trim() ? "border-red-300" : ""}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city" className="text-foreground">
                        City <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="city"
                        value={shippingInfo.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        data-testid="input-city"
                        className={!shippingInfo.city.trim() ? "border-red-300" : ""}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-foreground">
                        State <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="state"
                        value={shippingInfo.state}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        data-testid="input-state"
                        className={!shippingInfo.state.trim() ? "border-red-300" : ""}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input
                        id="postalCode"
                        value={shippingInfo.postalCode}
                        onChange={(e) => handleInputChange('postalCode', e.target.value)}
                        data-testid="input-postal-code"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="paystack"
                        name="payment"
                        value="paystack"
                        checked={paymentMethod === "paystack"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary"
                        data-testid="radio-paystack"
                      />
                      <label htmlFor="paystack" className="text-sm font-medium text-foreground">
                        Pay with Paystack (Card/Bank Transfer)
                      </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="cod"
                        name="payment"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary"
                        data-testid="radio-cod"
                      />
                      <label htmlFor="cod" className="text-sm font-medium text-foreground">
                        Cash on Delivery
                      </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="wallet"
                        name="payment"
                        value="wallet"
                        checked={paymentMethod === "wallet"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary"
                        data-testid="radio-wallet"
                        disabled={!wallet || wallet.balance < (total * 100)}
                      />
                      <label htmlFor="wallet" className="text-sm font-medium text-foreground flex items-center gap-2">
                        <Wallet className="w-4 h-4" />
                        Pay with Wallet
                        {!isWalletLoading && wallet && (
                          <span className="text-xs text-muted-foreground">
                            (Balance: {formatCurrency(wallet.balance / 100)})
                          </span>
                        )}
                      </label>
                    </div>
                  </div>
                  
                  {paymentMethod === "paystack" && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        💳 You will be redirected to Paystack to complete your payment securely.
                      </p>
                    </div>
                  )}
                  
                  {paymentMethod === "cod" && (
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <p className="text-sm text-orange-800">
                        💰 Payment will be collected upon delivery. Please ensure you have the exact amount ready.
                      </p>
                    </div>
                  )}
                  
                  {paymentMethod === "wallet" && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      {wallet && wallet.balance >= (total * 100) ? (
                        <p className="text-sm text-green-800">
                          💳 {formatCurrency(total)} will be deducted from your wallet balance. Remaining balance after purchase: {formatCurrency((wallet.balance - (total * 100)) / 100)}
                        </p>
                      ) : (
                        <p className="text-sm text-red-800">
                          ❌ Insufficient wallet balance. Please top up your wallet or choose a different payment method.
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Cart Items */}
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 border rounded-lg bg-white">
                        <div className="w-12 h-12 bg-muted rounded flex items-center justify-center flex-shrink-0">
                          <Package className="w-6 h-6 text-foreground" />
                        </div>
                        <div className="flex-grow min-w-0">
                          <h4 className="font-medium text-sm line-clamp-1">
                            {item.product?.name || `Product ${item.productId}`}
                          </h4>
                          <p className="text-xs text-foreground">
                            Qty: {item.quantity} × {formatPrice(item.product?.price || 0)}
                          </p>
                        </div>
                        <div className="text-sm font-medium">
                          {formatPrice((item.product?.price || 0) * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal ({cartCount} items)</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Shipping</span>
                      <span className={shipping === 0 ? "text-green-600" : ""}>
                        {shipping === 0 ? "FREE" : formatPrice(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>VAT (7.5%)</span>
                      <span>{formatPrice(tax)}</span>
                    </div>
                    {shipping === 0 && (
                      <p className="text-xs text-green-600">
                        🎉 You qualify for free shipping!
                      </p>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg" 
                    onClick={handlePlaceOrder}
                    disabled={isProcessing || !shippingInfo.email}
                    data-testid="button-place-order"
                  >
                    {isProcessing ? "Processing..." : 
                     paymentMethod === "paystack" ? `Pay ${formatPrice(total)} with Paystack` :
                     paymentMethod === "wallet" ? `Pay ${formatPrice(total)} from Wallet` :
                     `Place Order - ${formatPrice(total)}`}
                  </Button>

                  <div className="text-center text-xs text-foreground">
                    <p>By placing this order, you agree to our Terms of Service</p>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Delivery Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Free shipping on orders over ₦50,000</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span>Standard delivery: 3-5 business days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <span>Cash on delivery available</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}