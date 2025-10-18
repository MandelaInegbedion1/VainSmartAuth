import { useState } from "react";
import { MessageSquare, Star, Eye, CheckCircle, X, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function DisputesReviewsManagement() {
  const [searchTerm, setSearchTerm] = useState("");

  // Mock data for disputes
  const mockDisputes = [
    {
      id: "dispute-001",
      type: "order_issue",
      status: "pending",
      customerId: "customer-123",
      merchantId: "merchant-456",
      orderId: "order-789",
      subject: "Product not as described",
      description: "The product I received doesn't match the description on the website.",
      createdAt: new Date().toISOString(),
      priority: "medium"
    },
    {
      id: "dispute-002", 
      type: "payment_issue",
      status: "resolved",
      customerId: "customer-124",
      merchantId: "merchant-457",
      orderId: "order-790",
      subject: "Double charged for order",
      description: "I was charged twice for the same order but only received one item.",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      priority: "high"
    }
  ];

  // Mock data for reviews
  const mockReviews = [
    {
      id: "review-001",
      productId: "product-123",
      productName: "Wireless Headphones",
      customerId: "customer-123",
      customerName: "John Doe",
      rating: 5,
      comment: "Excellent product! Great sound quality and very comfortable.",
      status: "approved",
      flagged: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "review-002",
      productId: "product-124", 
      productName: "Smartphone Case",
      customerId: "customer-124",
      customerName: "Jane Smith",
      rating: 1,
      comment: "Terrible quality, broke after one day. Do not buy!",
      status: "pending",
      flagged: true,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
    }
  ];

  const getDisputeStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'default';
      case 'pending': return 'secondary';
      case 'investigating': return 'secondary';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getReviewStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="disputes" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="disputes">Disputes ({mockDisputes.length})</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({mockReviews.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="disputes">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Dispute Management
              </CardTitle>
              <CardDescription>
                Manage customer and merchant disputes and complaints
              </CardDescription>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search disputes by ID, customer, or subject..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {mockDisputes.map((dispute, index) => (
                  <div 
                    key={dispute.id} 
                    className={`p-4 border-b last:border-b-0 hover:bg-accent/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-medium">{dispute.subject}</p>
                          <Badge className="bg-blue-600 text-white hover:bg-blue-700">
                            {dispute.status}
                          </Badge>
                          <Badge className="bg-blue-600 text-white hover:bg-blue-700">
                            {dispute.priority} priority
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Dispute #{dispute.id.slice(-8)}</span>
                          <span>•</span>
                          <span>Customer: {dispute.customerId}</span>
                          <span>•</span>
                          <span>Order: {dispute.orderId}</span>
                          <span>•</span>
                          <span>{new Date(dispute.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                          {dispute.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Dispute Details</DialogTitle>
                              <DialogDescription>
                                Complete dispute information and resolution actions
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4">
                              <div className="bg-muted p-4 rounded-lg">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <p className="text-muted-foreground">Dispute ID</p>
                                    <p className="font-mono">{dispute.id}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Type</p>
                                    <p>{dispute.type.replace('_', ' ')}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Status</p>
                                    <Badge variant={getDisputeStatusColor(dispute.status) as any}>
                                      {dispute.status}
                                    </Badge>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Priority</p>
                                    <Badge variant={getPriorityColor(dispute.priority) as any}>
                                      {dispute.priority}
                                    </Badge>
                                  </div>
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium mb-2">Subject</h4>
                                <p className="text-sm">{dispute.subject}</p>
                              </div>

                              <div>
                                <h4 className="font-medium mb-2">Description</h4>
                                <p className="text-sm">{dispute.description}</p>
                              </div>

                              <div>
                                <h4 className="font-medium mb-2">Admin Response</h4>
                                <Textarea
                                  placeholder="Add your response to this dispute..."
                                  className="resize-none"
                                  rows={3}
                                />
                              </div>

                              <div className="flex gap-2 pt-4 border-t">
                                <Button className="flex-1 bg-blue-600 text-white hover:bg-blue-700">
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Resolve
                                </Button>
                                <Button className="flex-1 bg-blue-600 text-white hover:bg-blue-700">
                                  <AlertTriangle className="w-4 h-4 mr-2" />
                                  Investigate
                                </Button>
                                <Button className="flex-1 bg-red-600 text-white hover:bg-red-700">
                                  <X className="w-4 h-4 mr-2" />
                                  Reject
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Review Moderation
              </CardTitle>
              <CardDescription>
                Monitor and moderate product reviews from customers
              </CardDescription>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search reviews by product, customer, or content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {mockReviews.map((review, index) => (
                  <div 
                    key={review.id} 
                    className={`p-4 border-b last:border-b-0 hover:bg-accent/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-medium">{review.productName}</p>
                          <div className="flex">{renderStars(review.rating)}</div>
                          <Badge variant={getReviewStatusColor(review.status) as any}>
                            {review.status}
                          </Badge>
                          {review.flagged && (
                            <Badge variant="destructive">Flagged</Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>By: {review.customerName}</span>
                          <span>•</span>
                          <span>Customer: {review.customerId}</span>
                          <span>•</span>
                          <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <p className="text-sm max-w-2xl">
                          {review.comment}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {review.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button size="sm" variant="destructive">
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {review.status === 'approved' && (
                          <Button size="sm" variant="outline">
                            <X className="w-4 h-4 mr-1" />
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}