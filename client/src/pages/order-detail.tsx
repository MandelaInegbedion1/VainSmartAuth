import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Package, Calendar, MapPin, CreditCard, Truck, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getOrderById } from "@/lib/firestore-products";
import type { Order } from "@shared/schema";

const formatCurrency = (amount: number) => {
  return `₦${amount.toLocaleString()}`;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "delivered":
      return "bg-green-600 text-white hover:bg-green-700";
    case "shipped":
      return "bg-blue-600 text-white hover:bg-blue-700";
    case "processing":
      return "bg-orange-600 text-white hover:bg-orange-700";
    case "cancelled":
      return "bg-red-600 text-white hover:bg-red-700";
    default:
      return "bg-gray-600 text-white hover:bg-gray-700";
  }
};

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const { user } = useAuth();
  const { toast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOrder = async () => {
      if (!params?.id || !user) return;

      setIsLoading(true);
      try {
        const orderData = await getOrderById(params.id);
        
        console.log("🔍 Order data:", orderData);
        console.log("🔍 Current user UID:", user.uid);
        
        if (!orderData) {
          toast({
            title: "Order not found",
            description: "The order you're looking for doesn't exist.",
            variant: "destructive",
          });
          return;
        }

        // Verify this order belongs to the current user OR user is a merchant with products in this order
        const isMerchantOrder = orderData.products?.some(product => {
          console.log("🔍 Checking product merchantId:", product.merchantId, "against user UID:", user.uid);
          return product.merchantId === user.uid;
        });
        const isCustomerOrder = orderData.customerId === user.uid;
        
        console.log("🔍 Is merchant order:", isMerchantOrder);
        console.log("🔍 Is customer order:", isCustomerOrder);
        
        if (!isCustomerOrder && !isMerchantOrder) {
          toast({
            title: "Access denied",
            description: "You don't have permission to view this order.",
            variant: "destructive",
          });
          return;
        }

        setOrder(orderData);
      } catch (error) {
        console.error("Error loading order:", error);
        toast({
          title: "Error loading order",
          description: "Failed to load order details. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadOrder();
  }, [params?.id, user, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-6">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Order Not Found</h3>
            <p className="text-muted-foreground mb-6">
              The order you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <Button asChild data-testid="button-back-to-orders">
              <Link href="/orders">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Orders
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" asChild data-testid="button-back">
            <Link href="/orders">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Orders
            </Link>
          </Button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="heading-order-detail">
              <Package className="w-8 h-8" />
              Order #{order.id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-muted-foreground mt-1">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(order.orderStatus)} data-testid="badge-order-status">
              {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
            </Badge>
            <Badge className={order.paymentStatus === 'paid' ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-600 text-white'} data-testid="badge-payment-status">
              {order.paymentStatus}
            </Badge>
          </div>
        </div>

        {/* Order Timeline */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5" />
              Order Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className={`mt-1 rounded-full p-1 ${order.orderStatus === 'delivered' || order.orderStatus === 'shipped' || order.orderStatus === 'processing' ? 'bg-green-600' : 'bg-gray-300'}`}>
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Order Placed</p>
                  <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className={`mt-1 rounded-full p-1 ${order.orderStatus === 'delivered' || order.orderStatus === 'shipped' ? 'bg-green-600' : 'bg-gray-300'}`}>
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Shipped</p>
                  <p className="text-sm text-muted-foreground">
                    {order.orderStatus === 'shipped' || order.orderStatus === 'delivered' ? 'Order has been shipped' : 'Waiting for shipment'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className={`mt-1 rounded-full p-1 ${order.orderStatus === 'delivered' ? 'bg-green-600' : 'bg-gray-300'}`}>
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Delivered</p>
                  <p className="text-sm text-muted-foreground">
                    {order.orderStatus === 'delivered' ? 'Order delivered successfully' : 'Not delivered yet'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Ordered */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Items Ordered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {order.products.map((item, index) => (
                <div key={index} className="flex items-center gap-4 pb-4 border-b last:border-b-0" data-testid={`item-${index}`}>
                  {item.imageUrl && (
                    <img 
                      src={item.imageUrl} 
                      alt={item.productName}
                      className="w-20 h-20 rounded-md object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(item.price)} each</p>
                  </div>
                  <p className="font-bold">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span data-testid="text-subtotal">{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span data-testid="text-total">{formatCurrency(order.grossTotal || order.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shipping & Payment Info */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="font-medium">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </p>
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.country}</p>
                <p>{order.shippingAddress.phone}</p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="font-medium">{order.paymentStatus}</span>
                </div>
                {order.paymentReference && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reference:</span>
                    <span className="font-mono text-xs break-all">{order.paymentReference}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount Paid:</span>
                  <span className="font-medium">{formatCurrency(order.grossTotal || order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notes */}
        {order.notes && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Order Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground break-words">{order.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
