import { useState, useEffect } from "react";
import { ShoppingCart, Eye, Package, Truck, CheckCircle, X, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getAllOrders, updateOrderStatus, updatePaymentStatus } from "@/lib/firestore-products";
import { formatCurrency } from "@/lib/utils";
import type { Order } from "@shared/schema";

export default function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isOrderDetailsOpen, setIsOrderDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, statusFilter]);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const allOrders = await getAllOrders();
      setOrders(allOrders);
    } catch (error) {
      console.error("Error loading orders:", error);
      toast({
        title: "Error",
        description: "Failed to load orders.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shippingAddress.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shippingAddress.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(order => order.orderStatus === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['orderStatus']) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast({
        title: "Order Updated",
        description: `Order status updated to ${newStatus}.`,
      });
      await loadOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        title: "Error",
        description: "Failed to update order status.",
        variant: "destructive",
      });
    }
  };

  const handleUpdatePaymentStatus = async (orderId: string, newStatus: Order['paymentStatus']) => {
    try {
      await updatePaymentStatus(orderId, newStatus);
      toast({
        title: "Payment Updated",
        description: `Payment status updated to ${newStatus}.`,
      });
      await loadOrders();
    } catch (error) {
      console.error("Error updating payment status:", error);
      toast({
        title: "Error",
        description: "Failed to update payment status.",
        variant: "destructive",
      });
    }
  };

  const getOrderStatusIcon = (status: Order['orderStatus']) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'processing': return <Package className="w-4 h-4" />;
      case 'shipped': return <Truck className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'cancelled': return <X className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getOrderStatusColor = (status: Order['orderStatus']) => {
    switch (status) {
      case 'pending': return { variant: 'secondary', className: 'text-foreground' };
      case 'confirmed': return { variant: 'default', className: 'bg-blue-600 text-white' };
      case 'processing': return { variant: 'default', className: 'bg-blue-600 text-white' };
      case 'shipped': return { variant: 'default', className: 'bg-blue-600 text-white' };
      case 'delivered': return { variant: 'default', className: 'bg-green-600 text-white' };
      case 'cancelled': return { variant: 'destructive', className: 'text-white' };
      default: return { variant: 'secondary', className: 'text-foreground' };
    }
  };

  const getPaymentStatusColor = (status: Order['paymentStatus']) => {
    switch (status) {
      case 'pending': return { variant: 'secondary', className: 'text-foreground' };
      case 'paid': return { variant: 'default', className: 'bg-green-600 text-white' };
      case 'failed': return { variant: 'destructive', className: 'text-white' };
      case 'refunded': return { variant: 'secondary', className: 'text-foreground' };
      default: return { variant: 'secondary', className: 'text-foreground' };
    }
  };

  const ordersByStatus = {
    all: orders.length,
    pending: orders.filter(o => o.orderStatus === 'pending').length,
    confirmed: orders.filter(o => o.orderStatus === 'confirmed').length,
    processing: orders.filter(o => o.orderStatus === 'processing').length,
    shipped: orders.filter(o => o.orderStatus === 'shipped').length,
    delivered: orders.filter(o => o.orderStatus === 'delivered').length,
    cancelled: orders.filter(o => o.orderStatus === 'cancelled').length,
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Order Management
          </CardTitle>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by order ID, customer name, or customer ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger 
                className="w-40" 
                style={{ backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }}
              >
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders ({ordersByStatus.all})</SelectItem>
                <SelectItem value="pending">Pending ({ordersByStatus.pending})</SelectItem>
                <SelectItem value="confirmed">Confirmed ({ordersByStatus.confirmed})</SelectItem>
                <SelectItem value="processing">Processing ({ordersByStatus.processing})</SelectItem>
                <SelectItem value="shipped">Shipped ({ordersByStatus.shipped})</SelectItem>
                <SelectItem value="delivered">Delivered ({ordersByStatus.delivered})</SelectItem>
                <SelectItem value="cancelled">Cancelled ({ordersByStatus.cancelled})</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No orders found matching your criteria.</p>
            </div>
          ) : (
            <div className="space-y-0">
              {filteredOrders.map((order, index) => (
                <div 
                  key={order.id} 
                  className={`p-4 border-b last:border-b-0 hover:bg-accent/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <p className="font-medium">Order #{order.id?.slice(-8)}</p>
                        <Badge 
                          variant={getOrderStatusColor(order.orderStatus).variant as any} 
                          className={`flex items-center gap-1 ${getOrderStatusColor(order.orderStatus).className}`}
                        >
                          {getOrderStatusIcon(order.orderStatus)}
                          {order.orderStatus}
                        </Badge>
                        <Badge 
                          variant={getPaymentStatusColor(order.paymentStatus).variant as any}
                          className={getPaymentStatusColor(order.paymentStatus).className}
                        >
                          {order.paymentStatus}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Customer: {order.shippingAddress.firstName} {order.shippingAddress.lastName}</span>
                        <span>•</span>
                        <span>{formatCurrency(order.totalAmount)}</span>
                        <span>•</span>
                        <span>{order.products.length} items</span>
                        <span>•</span>
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Select 
                        value={order.orderStatus} 
                        onValueChange={(value) => handleUpdateOrderStatus(order.id!, value as Order['orderStatus'])}
                      >
                        <SelectTrigger 
                          className="w-32"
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

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700 [&>svg]:!text-white"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Order Details #{order.id?.slice(-8)}</DialogTitle>
                            <DialogDescription>
                              Complete order information and management options
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Customer Info */}
                            <div>
                              <h4 className="font-medium mb-2">Customer Information</h4>
                              <div className="bg-muted p-3 rounded-lg space-y-1 text-sm">
                                <p><strong>Name:</strong> {order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                                <p><strong>Phone:</strong> {order.shippingAddress.phone}</p>
                                <p><strong>Customer ID:</strong> {order.customerId}</p>
                              </div>
                            </div>

                            {/* Shipping Address */}
                            <div>
                              <h4 className="font-medium mb-2">Shipping Address</h4>
                              <div className="bg-muted p-3 rounded-lg space-y-1 text-sm">
                                <p>{order.shippingAddress.address}</p>
                                <p>{order.shippingAddress.city}, {order.shippingAddress.country}</p>
                              </div>
                            </div>

                            {/* Products */}
                            <div>
                              <h4 className="font-medium mb-2">Products ({order.products.length})</h4>
                              <div className="space-y-2">
                                {order.products.map((product, index) => (
                                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                    <div>
                                      <p className="font-medium">{product.productName}</p>
                                      <p className="text-sm text-muted-foreground">Qty: {product.quantity}</p>
                                    </div>
                                    <p className="font-medium">{formatCurrency(product.price * product.quantity)}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Order Summary */}
                            <div>
                              <h4 className="font-medium mb-2">Order Summary</h4>
                              <div className="bg-muted p-3 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span>Total Amount:</span>
                                  <span className="font-medium">{formatCurrency(order.totalAmount)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span>Payment Status:</span>
                                  <Badge 
                                    variant={getPaymentStatusColor(order.paymentStatus).variant as any}
                                    className={getPaymentStatusColor(order.paymentStatus).className}
                                  >
                                    {order.paymentStatus}
                                  </Badge>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span>Order Status:</span>
                                  <Badge 
                                    variant={getOrderStatusColor(order.orderStatus).variant as any}
                                    className={getOrderStatusColor(order.orderStatus).className}
                                  >
                                    {order.orderStatus}
                                  </Badge>
                                </div>
                                {order.paymentReference && (
                                  <div className="flex justify-between text-sm">
                                    <span>Payment Reference:</span>
                                    <span className="font-mono text-xs">{order.paymentReference}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Management Actions */}
                            <div className="flex gap-2 pt-4 border-t">
                              <Select 
                                value={order.orderStatus} 
                                onValueChange={(value) => handleUpdateOrderStatus(order.id!, value as Order['orderStatus'])}
                              >
                                <SelectTrigger 
                                  className="flex-1"
                                  style={{ backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }}
                                >
                                  <SelectValue placeholder="Update order status" />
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
                              
                              <Select 
                                value={order.paymentStatus} 
                                onValueChange={(value) => handleUpdatePaymentStatus(order.id!, value as Order['paymentStatus'])}
                              >
                                <SelectTrigger 
                                  className="flex-1"
                                  style={{ backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }}
                                >
                                  <SelectValue placeholder="Update payment status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="paid">Paid</SelectItem>
                                  <SelectItem value="failed">Failed</SelectItem>
                                  <SelectItem value="refunded">Refunded</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}