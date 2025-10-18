import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, ArrowLeft, Calendar, Banknote, Eye, Truck, MapPin, User, CreditCard } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getOrdersByMerchant, updateOrderStatus } from "@/lib/firestore-products";
import type { Order } from "@shared/schema";

const getStatusBadge = (status: string) => {
  const statusConfig = {
    delivered: { label: "Delivered", className: "bg-green-600 text-white" },
    shipped: { label: "Shipped", className: "bg-blue-600 text-white" },
    processing: { label: "Processing", className: "bg-orange-500 text-white" },
    confirmed: { label: "Confirmed", className: "bg-indigo-600 text-white" },
    pending: { label: "Pending", className: "bg-yellow-500 text-white" },
    cancelled: { label: "Cancelled", className: "bg-red-600 text-white" },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || { 
    label: status.charAt(0).toUpperCase() + status.slice(1), 
    className: "bg-gray-400 text-white" 
  };
  
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
};

// Helper function to format currency
const formatCurrency = (amount: number) => {
  return `₦${amount.toLocaleString()}`;
};

// Helper function to format date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export default function MerchantOrders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  useEffect(() => {
    if (user?.uid) {
      loadMerchantOrders();
    }
  }, [user?.uid]);

  const loadMerchantOrders = async () => {
    if (!user?.uid) return;
    
    setIsLoading(true);
    try {
      const merchantOrders = await getOrdersByMerchant(user.uid);
      setOrders(merchantOrders);
    } catch (error) {
      console.error("Error loading merchant orders:", error);
      toast({
        title: "Error loading orders",
        description: "There was an error loading your orders. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setUpdatingOrder(orderId);
    try {
      await updateOrderStatus(orderId, newStatus as any);
      toast({
        title: "Order status updated",
        description: `Order status has been updated to ${newStatus}.`,
      });
      
      // Update the local state
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { ...order, orderStatus: newStatus as any, updatedAt: new Date().toISOString() }
            : order
        )
      );
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        title: "Update failed",
        description: "There was an error updating the order status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUpdatingOrder(null);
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
          <Link href="/merchant/dashboard">
            <Button variant="ghost" size="sm" data-testid="button-back-dashboard">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="heading-merchant-orders">My Orders</h1>
            <p className="text-muted-foreground mt-1">Loading your orders...</p>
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
        <div className="flex items-center gap-4 mb-6">
          <Link href="/merchant/dashboard">
            <Button variant="ghost" size="sm" data-testid="button-back-dashboard">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="heading-merchant-orders">My Orders</h1>
            <p className="text-muted-foreground mt-1">Manage your order fulfillment</p>
          </div>
        </div>

        <Card className="max-w-md mx-auto text-center" data-testid="card-no-orders">
          <CardContent className="pt-6">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
            <p className="text-muted-foreground mb-6">
              You haven't received any orders for your products yet. Orders will appear here when customers purchase your items.
            </p>
            <Button asChild data-testid="button-manage-products">
              <Link href="/merchant/products">
                Manage Products
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/merchant/dashboard">
          <Button variant="ghost" size="sm" data-testid="button-back-dashboard">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-merchant-orders">My Orders</h1>
          <p className="text-muted-foreground mt-1">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} to manage
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <Card key={order.id} className="hover-elevate" data-testid={`card-order-${order.id}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Order #{order.id.slice(-8).toUpperCase()}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {getStatusBadge(order.orderStatus)}
                  <span 
                    className={`px-2 py-1 rounded-md text-xs font-semibold ${order.paymentStatus === 'paid' ? 'bg-green-600 text-white' : 'bg-gray-400 text-white'}`}
                    data-testid={`badge-payment-status-${order.id}`}
                  >
                    {order.paymentStatus === 'paid' ? 'Paid' : order.paymentStatus}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(order.createdAt)}
                </div>
                <div className="flex items-center gap-1">
                  <Banknote className="w-4 h-4" />
                  Total: {formatCurrency(order.totalAmount)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Customer Information */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="flex items-center gap-1 text-muted-foreground mb-1">
                        <User className="w-4 h-4" />
                        Customer Details:
                      </p>
                      <p className="font-medium">
                        {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                      </p>
                      <p>{order.shippingAddress.phone}</p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1 text-muted-foreground mb-1">
                        <MapPin className="w-4 h-4" />
                        Shipping Address:
                      </p>
                      <p>{order.shippingAddress.address}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.country}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">Items to Ship:</h4>
                  {order.products.map((item, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between py-2 border-b last:border-b-0"
                      data-testid={`item-${order.id}-${index}`}
                    >
                      <div className="flex items-center gap-3">
                        {item.imageUrl && (
                          <img 
                            src={item.imageUrl} 
                            alt={item.productName}
                            className="w-12 h-12 rounded-md object-cover"
                          />
                        )}
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                {/* Order Status Management */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Update Order Status:</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Update customers on their order progress
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Select 
                        value={order.orderStatus} 
                        onValueChange={(value) => handleStatusUpdate(order.id, value)}
                        disabled={updatingOrder === order.id}
                        data-testid={`select-order-status-${order.id}`}
                      >
                        <SelectTrigger 
                          className="w-[180px]"
                          style={{ backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      {updatingOrder === order.id && (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                      )}
                    </div>
                  </div>
                </div>

                {order.notes && (
                  <div className="bg-amber-50 dark:bg-amber-950/20 p-3 rounded-lg border border-amber-200 dark:border-amber-800">
                    <p className="text-sm text-muted-foreground">Customer Notes:</p>
                    <p className="text-sm font-medium">{order.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <Button 
                    size="sm" 
                    data-testid={`button-view-order-${order.id}`} 
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => navigate(`/orders/${order.id}`)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View Full Details
                  </Button>
                  <Button 
                    size="sm" 
                    data-testid={`button-contact-customer-${order.id}`} 
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => {
                      const customerEmail = order.email || 'customer@example.com';
                      const subject = `Regarding Order #${order.id.slice(-8).toUpperCase()}`;
                      const body = `Hello ${order.shippingAddress.firstName},\n\nRegarding your order #${order.id.slice(-8).toUpperCase()}...\n\nBest regards`;
                      window.location.href = `mailto:${customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                    }}
                  >
                    <CreditCard className="w-4 h-4 mr-1" />
                    Contact Customer
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}