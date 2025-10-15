import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Package, ArrowLeft, Calendar, Eye, Truck, ChevronDown, Star, MessageSquare, X } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getOrdersByUser, createOrder, updateOrderStatus } from "@/lib/firestore-products";
import ProductReview from "@/components/ProductReview";
import { CustomerRefundDialog } from "@/components/refund/customer-refund-dialog";
import type { Order, Product, InsertOrder } from "@shared/schema";

const getStatusVariant = (status: string) => {
  switch (status) {
    case "delivered":
      return "default";
    case "shipped":
      return "secondary";
    case "processing":
      return "outline";
    case "cancelled":
      return "destructive";
    default:
      return "outline";
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "delivered":
      return "text-green-600";
    case "shipped":
      return "text-blue-600";
    case "processing":
      return "text-orange-600";
    case "cancelled":
      return "text-red-600";
    default:
      return "text-gray-600";
  }
};

// Helper function to format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Helper function to format date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export default function Orders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      loadUserOrders();
    }
  }, [user?.uid]);

  const loadUserOrders = async () => {
    if (!user?.uid) return;
    
    setIsLoading(true);
    try {
      console.log("🔍 Loading orders for user:", user.uid);
      const userOrders = await getOrdersByUser(user.uid);
      console.log("📦 Found orders:", userOrders.length, userOrders);
      setOrders(userOrders);
    } catch (error) {
      console.error("❌ Error loading orders:", error);
      toast({
        title: "Error loading orders",
        description: "There was an error loading your orders. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      console.log("🚫 Cancelling order:", orderId);
      await updateOrderStatus(orderId, "cancelled");
      
      toast({
        title: "Order cancelled",
        description: "Your order has been successfully cancelled.",
        variant: "default",
      });
      
      // Reload orders to show the updated status
      await loadUserOrders();
    } catch (error) {
      console.error("❌ Error cancelling order:", error);
      toast({
        title: "Error cancelling order",
        description: "There was an error cancelling your order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const createTestOrder = async () => {
    if (!user?.uid) {
      toast({
        title: "Authentication required",
        description: "Please sign in to create a test order.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      console.log("🧪 Creating test order for user:", user.uid);
      
      const testOrderData: InsertOrder = {
        customerId: user.uid,
        merchantId: "NHLEr9JedjWKPG3mSHfrzhjHUgr2", // Use a known merchant ID
        products: [
          {
            productId: "test-product-1",
            productName: "Test Product 1",
            quantity: 1,
            price: 10000,
            subtotal: 10000,
            imageUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop",
          }
        ],
        totalAmount: 10000,
        grossTotal: 10000,
        merchantEarnings: 9000, // 90% after 10% commission
        platformEarnings: 1000, // 10% commission
        commissionRate: 0.10,
        paymentStatus: "paid" as const,
        orderStatus: "processing" as const,
        refundStatus: "none" as const,
        paymentReference: `test-${Date.now()}`,
        shippingAddress: {
          firstName: "Test",
          lastName: "User",
          phone: "+234 800 000 0000",
          address: "123 Test Street",
          city: "Lagos",
          country: "Nigeria",
        },
        notes: "Test order created for debugging",
      };

      const orderId = await createOrder(testOrderData);
      console.log("✅ Test order created with ID:", orderId);
      
      toast({
        title: "Test order created!",
        description: `Order ID: ${orderId}`,
        variant: "default",
      });
      
      // Reload orders to show the new test order
      await loadUserOrders();
    } catch (error) {
      console.error("❌ Error creating test order:", error);
      toast({
        title: "Failed to create test order",
        description: "Check the console for detailed error information.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Shop
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="heading-orders">My Orders</h1>
            <p className="text-muted-foreground mt-1">Loading your order history...</p>
          </div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Shop
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="heading-orders">My Orders</h1>
              <p className="text-muted-foreground mt-1">Track your purchase history</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              size="sm" 
              className="bg-blue-600 text-white hover:bg-blue-700"
              onClick={loadUserOrders}
              disabled={isLoading}
              data-testid="button-refresh-orders"
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </Button>
            {import.meta.env.DEV && (
              <Button 
                size="sm" 
                className="bg-blue-600 text-white hover:bg-blue-700"
                onClick={createTestOrder}
                disabled={isLoading}
                data-testid="button-create-test-order"
              >
                Create Test Order
              </Button>
            )}
          </div>
        </div>

        <Card className="max-w-md mx-auto text-center" data-testid="card-no-orders">
          <CardContent className="pt-6">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
            <p className="text-muted-foreground mb-6">
              You haven't placed any orders yet. Start shopping to see your order history here!
            </p>
            <Button asChild data-testid="button-start-shopping">
              <Link href="/">
                Start Shopping
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm" data-testid="button-back-home">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Shop
          </Button>
        </Link>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground" data-testid="heading-orders">My Orders</h1>
          <p className="text-muted-foreground mt-1">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <Card key={order.id} className="hover-elevate" data-testid={`card-order-${order.id}`}>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 min-w-0">
                  <Package className="w-5 h-5 flex-shrink-0" />
                  <span className="truncate">Order #{order.id.slice(-8).toUpperCase()}</span>
                </CardTitle>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge 
                    variant={getStatusVariant(order.orderStatus)}
                    data-testid={`badge-order-status-${order.id}`}
                  >
                    {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                  </Badge>
                  <Badge 
                    className={order.paymentStatus === 'paid' ? 'bg-green-600 text-white hover:bg-green-700' : ''} 
                    variant={order.paymentStatus === 'paid' ? 'default' : 'secondary'} 
                    data-testid={`badge-payment-status-${order.id}`}
                  >
                    {order.paymentStatus}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(order.createdAt)}
                </div>
                <div className="flex items-center gap-1">
                  Total: {formatCurrency(order.totalAmount)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground mb-2">Items Ordered:</h4>
                {order.products.map((item, index) => (
                  <div 
                    key={index} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b last:border-b-0"
                    data-testid={`item-${order.id}-${index}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.imageUrl && (
                        <img 
                          src={item.imageUrl} 
                          alt={item.productName}
                          className="w-12 h-12 rounded-md object-cover flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium break-words">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-medium flex-shrink-0 text-right">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Shipping Address:</p>
                    <p className="font-medium">
                      {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                    </p>
                    <p className="break-words">{order.shippingAddress.address}</p>
                    <p>{order.shippingAddress.city}, {order.shippingAddress.country}</p>
                    <p className="break-words">{order.shippingAddress.phone}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Payment Details:</p>
                    <p className="font-medium">Status: {order.paymentStatus}</p>
                    {order.paymentReference && (
                      <p className="text-xs text-muted-foreground break-all overflow-hidden">
                        <span className="font-medium">Ref:</span> {order.paymentReference}
                      </p>
                    )}
                    {order.notes && (
                      <div className="mt-2">
                        <p className="text-muted-foreground">Notes:</p>
                        <p className="text-sm break-words">{order.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-6">
                <Button 
                  size="sm" 
                  className="bg-blue-600 text-white hover:bg-blue-700"
                  asChild
                  data-testid={`button-view-order-${order.id}`}
                >
                  <Link href={`/orders/${order.id}`}>
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Link>
                </Button>
                
                {/* Cancel button for pending orders */}
                {order.orderStatus === "pending" && (
                  <Button 
                    size="sm" 
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => cancelOrder(order.id)}
                    data-testid={`button-cancel-order-${order.id}`}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Cancel Order
                  </Button>
                )}
                {(order.orderStatus === "shipped" || order.orderStatus === "processing") && (
                  <Button 
                    size="sm" 
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    data-testid={`button-track-order-${order.id}`}
                  >
                    <Truck className="w-4 h-4 mr-1" />
                    Track Package
                  </Button>
                )}
                {order.orderStatus === "delivered" && (
                  <Collapsible>
                    <CollapsibleTrigger asChild>
                      <Button 
                        size="sm" 
                        className="bg-blue-600 text-white hover:bg-blue-700"
                        data-testid={`button-review-order-${order.id}`}
                      >
                        <Star className="w-4 h-4 mr-1" />
                        Review Products
                        <ChevronDown className="w-4 h-4 ml-1" />
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-4">
                      <div className="space-y-4 border-t pt-4">
                        <h4 className="flex items-center gap-2 font-medium text-foreground">
                          <MessageSquare className="w-4 h-4" />
                          Review Your Delivered Items
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Share your experience with the products you received to help other customers make informed decisions.
                        </p>
                        {order.products.map((item, index) => {
                          // Create a Product object for the review component
                          const productForReview: Product = {
                            id: item.productId,
                            name: item.productName,
                            description: "",
                            price: item.price,
                            originalPrice: item.price,
                            categoryId: "",
                            categoryName: "",
                            country: "",
                            imageUrl: item.imageUrl,
                            images: item.imageUrl ? [item.imageUrl] : [],
                            merchantId: "",
                            stock: 0,
                            rating: 0,
                            reviewCount: 0,
                            tags: [],
                            status: "published" as const,
                            deleted: false,
                            isFeatured: false,
                            isFlashSale: false,
                            createdAt: "",
                            updatedAt: ""
                          };

                          return (
                            <div key={`${order.id}-review-${index}`} className="space-y-3">
                              <ProductReview 
                                product={productForReview}
                                onReviewSubmitted={() => {
                                  toast({
                                    title: "Review submitted",
                                    description: `Your review for "${item.productName}" has been posted.`,
                                  });
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}
                
                {/* Refund button for eligible orders */}
                <CustomerRefundDialog 
                  order={order} 
                  onRefundCreated={() => loadUserOrders()}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}