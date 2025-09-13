import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, Package, Truck, CheckCircle, MapPin, Clock, Phone, Mail } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

// Mock tracking data
const mockTrackingData = {
  "ORD-2024-001": {
    orderNumber: "ORD-2024-001",
    status: "delivered",
    items: ["Wireless Headphones", "Phone Case"],
    estimatedDelivery: "2024-03-20",
    trackingNumber: "VS123456789",
    timeline: [
      { date: "2024-03-15", time: "10:30 AM", status: "Order Placed", description: "Your order has been confirmed" },
      { date: "2024-03-15", time: "2:15 PM", status: "Processing", description: "Order is being prepared for shipment" },
      { date: "2024-03-16", time: "11:00 AM", status: "Shipped", description: "Package has been shipped from our facility" },
      { date: "2024-03-18", time: "9:45 AM", status: "In Transit", description: "Package is on its way to delivery address" },
      { date: "2024-03-20", time: "3:30 PM", status: "Delivered", description: "Package delivered successfully" }
    ]
  },
  "ORD-2024-002": {
    orderNumber: "ORD-2024-002", 
    status: "shipped",
    items: ["Bluetooth Speaker"],
    estimatedDelivery: "2024-03-22",
    trackingNumber: "VS987654321",
    timeline: [
      { date: "2024-03-10", time: "2:20 PM", status: "Order Placed", description: "Your order has been confirmed" },
      { date: "2024-03-11", time: "9:30 AM", status: "Processing", description: "Order is being prepared for shipment" },
      { date: "2024-03-12", time: "4:15 PM", status: "Shipped", description: "Package has been shipped from our facility" },
      { date: "2024-03-14", time: "11:20 AM", status: "In Transit", description: "Package is on its way to delivery address" }
    ]
  }
};

export default function TrackOrder() {
  const { user } = useAuth();
  const [trackingQuery, setTrackingQuery] = useState("");
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleTrackOrder = () => {
    setIsSearching(true);
    // Simulate API call delay
    setTimeout(() => {
      const result = mockTrackingData[trackingQuery as keyof typeof mockTrackingData];
      setTrackingResult(result || null);
      setIsSearching(false);
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "text-green-600";
      case "shipped":
      case "in transit":
        return "text-blue-600";
      case "processing":
        return "text-orange-600";
      default:
        return "text-gray-600";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "shipped":
      case "in transit":
        return <Truck className="w-5 h-5 text-blue-600" />;
      default:
        return <Package className="w-5 h-5 text-orange-600" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <Button variant="ghost" size="sm" data-testid="button-back-home">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Home
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-track-order">Track Your Order</h1>
          <p className="text-muted-foreground mt-1">Enter your order number to track your package</p>
        </div>
      </div>

      {/* Tracking Input */}
      <Card className="mb-8" data-testid="card-tracking-input">
        <CardHeader>
          <CardTitle>Enter Tracking Information</CardTitle>
          <CardDescription>
            Enter your order number or tracking number to get real-time updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 max-w-md">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Order number (e.g., ORD-2024-001)"
                value={trackingQuery}
                onChange={(e) => setTrackingQuery(e.target.value)}
                data-testid="input-tracking-query"
              />
            </div>
            <Button 
              onClick={handleTrackOrder}
              disabled={!trackingQuery.trim() || isSearching}
              data-testid="button-track-order"
            >
              {isSearching ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
              ) : (
                <Search className="w-4 h-4 mr-2" />
              )}
              Track
            </Button>
          </div>
          
          {/* Sample tracking numbers for demo */}
          <div className="mt-4 text-sm text-muted-foreground">
            <p>Try these sample orders: <code>ORD-2024-001</code> or <code>ORD-2024-002</code></p>
          </div>
        </CardContent>
      </Card>

      {/* Tracking Results */}
      {trackingQuery && !isSearching && (
        <>
          {trackingResult ? (
            <div className="space-y-6" data-testid="div-tracking-results">
              {/* Order Summary */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Order {trackingResult.orderNumber}
                      </CardTitle>
                      <CardDescription>
                        Tracking Number: {trackingResult.trackingNumber}
                      </CardDescription>
                    </div>
                    <Badge 
                      variant={trackingResult.status === "delivered" ? "default" : "secondary"}
                      className="text-sm"
                    >
                      {trackingResult.status.charAt(0).toUpperCase() + trackingResult.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-muted-foreground">Items</p>
                      <p>{trackingResult.items.join(", ")}</p>
                    </div>
                    <div>
                      <p className="font-medium text-muted-foreground">Estimated Delivery</p>
                      <p>{new Date(trackingResult.estimatedDelivery).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                      })}</p>
                    </div>
                    <div>
                      <p className="font-medium text-muted-foreground">Current Status</p>
                      <div className={`flex items-center gap-1 ${getStatusColor(trackingResult.status)}`}>
                        {getStatusIcon(trackingResult.status)}
                        <span className="font-medium">{trackingResult.status.charAt(0).toUpperCase() + trackingResult.status.slice(1)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tracking Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle>Delivery Timeline</CardTitle>
                  <CardDescription>Track your package's journey from order to delivery</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {trackingResult.timeline.map((event: any, index: number) => (
                      <div key={index} className="flex items-start gap-4" data-testid={`timeline-event-${index}`}>
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                          event.status.toLowerCase() === trackingResult.status.toLowerCase() 
                            ? 'border-primary bg-primary text-primary-foreground' 
                            : 'border-muted bg-background text-muted-foreground'
                        }`}>
                          {getStatusIcon(event.status)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{event.status}</p>
                            {event.status.toLowerCase() === trackingResult.status.toLowerCase() && (
                              <Badge variant="outline" className="text-xs">Current</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {event.date} at {event.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card data-testid="card-no-tracking-found">
              <CardContent className="pt-6 text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">Order Not Found</h3>
                <p className="text-muted-foreground mb-6">
                  We couldn't find an order with number "{trackingQuery}". Please check your order number and try again.
                </p>
                <Button variant="outline" onClick={() => {setTrackingQuery(""); setTrackingResult(null)}}>
                  Try Again
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Help Section */}
      <Card className="mt-8" data-testid="card-tracking-help">
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
          <CardDescription>Can't find your order or need assistance?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-medium">Call Us</p>
                <p className="text-sm text-muted-foreground">+234 800 123 4567</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-medium">Email Support</p>
                <p className="text-sm text-muted-foreground">support@vainsmart.com</p>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <p className="text-sm text-muted-foreground">
              <strong>Tip:</strong> You can also track your orders by signing in to your account and visiting the "My Orders" section.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}