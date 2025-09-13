import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, ArrowLeft, Calendar, DollarSign } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

// Mock orders data - in a real app this would come from the database
const mockOrders = [
  {
    id: "ORD-2024-001",
    date: "2024-03-15",
    status: "delivered",
    total: 159.99,
    items: [
      { name: "Wireless Headphones", quantity: 1, price: 89.99 },
      { name: "Phone Case", quantity: 2, price: 35.00 }
    ]
  },
  {
    id: "ORD-2024-002", 
    date: "2024-03-10",
    status: "shipped",
    total: 45.50,
    items: [
      { name: "Bluetooth Speaker", quantity: 1, price: 45.50 }
    ]
  },
  {
    id: "ORD-2024-003",
    date: "2024-03-08", 
    status: "processing",
    total: 299.99,
    items: [
      { name: "Smart Watch", quantity: 1, price: 299.99 }
    ]
  }
];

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

export default function Orders() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (mockOrders.length === 0) {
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
            <p className="text-muted-foreground mt-1">Track your purchase history</p>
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
          <p className="text-muted-foreground mt-1">
            {mockOrders.length} {mockOrders.length === 1 ? 'order' : 'orders'} placed
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {mockOrders.map((order) => (
          <Card key={order.id} className="hover-elevate" data-testid={`card-order-${order.id}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Order {order.id}
                </CardTitle>
                <Badge 
                  variant={getStatusVariant(order.status)}
                  data-testid={`badge-status-${order.id}`}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(order.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long", 
                    day: "numeric"
                  })}
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Total: ${order.total.toFixed(2)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground mb-2">Items Ordered:</h4>
                {order.items.map((item, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between py-2 border-b last:border-b-0"
                    data-testid={`item-${order.id}-${index}`}
                  >
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-medium">${item.price.toFixed(2)}</p>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between items-center mt-4 pt-4 border-t">
                <div className={`text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status === "delivered" && "✓ Delivered"}
                  {order.status === "shipped" && "🚚 Shipped"}
                  {order.status === "processing" && "⏳ Processing"}
                  {order.status === "cancelled" && "❌ Cancelled"}
                </div>
                <Button variant="outline" size="sm" data-testid={`button-view-order-${order.id}`}>
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}