import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { getPromotionsByMerchant, createPromotion } from "@/lib/firestore-promotions";
import { getProductsByMerchant } from "@/lib/firestore-products";
import type { Promotion, Product, InsertPromotion } from "@shared/schema";
import { Plus, Tag } from "lucide-react";
import CountdownTimer from "@/components/CountdownTimer";

export default function MerchantPromotions() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    discountPercentage: 10,
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    if (user?.uid) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (!user?.uid) return;
    
    setIsLoading(true);
    try {
      const [merchantPromotions, merchantProducts] = await Promise.all([
        getPromotionsByMerchant(user.uid).catch(err => {
          console.error("Error loading promotions:", err);
          return []; // Return empty array if promotions collection doesn't exist or has permission issues
        }),
        getProductsByMerchant(user.uid),
      ]);
      
      setPromotions(merchantPromotions);
      // Only show published products for promotions
      setProducts(merchantProducts.filter(p => p.status === 'published'));
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePromotion = async () => {
    if (!user?.uid || !userProfile?.address?.country) {
      toast({
        title: "Error",
        description: "User information not found",
        variant: "destructive",
      });
      return;
    }

    if (selectedProducts.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one product",
        variant: "destructive",
      });
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      toast({
        title: "Error",
        description: "Please select start and end dates",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const promotionData: InsertPromotion = {
        title: formData.title,
        description: formData.description,
        type: "merchant",
        createdBy: user.uid,
        merchantId: user.uid,
        productIds: selectedProducts,
        discountPercentage: formData.discountPercentage,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        isActive: false,
        status: "pending_approval",
        country: userProfile.address.country,
      };

      await createPromotion(promotionData);

      toast({
        title: "Success",
        description: "Promotion created and submitted for approval",
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        discountPercentage: 10,
        startDate: "",
        endDate: "",
      });
      setSelectedProducts([]);
      setShowCreateDialog(false);

      // Reload data
      await loadData();
    } catch (error) {
      console.error("Error creating promotion:", error);
      toast({
        title: "Error",
        description: "Failed to create promotion",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProductToggle = (productId: string) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string, className?: string }> = {
      pending_approval: { variant: "outline", label: "Pending Review", className: "border-yellow-500 text-yellow-700 dark:text-yellow-500" },
      approved: { variant: "default", label: "Approved", className: "bg-green-500 text-white" },
      rejected: { variant: "destructive", label: "Rejected" },
      expired: { variant: "secondary", label: "Expired" },
    };
    
    const config = variants[status] || { variant: "outline" as const, label: status };
    return <Badge variant={config.variant} className={config.className}>{config.label}</Badge>;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return <div className="p-6">Loading promotions...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Promotions</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage flash sales for your products
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            className="!bg-blue-600 hover:!bg-blue-700 !text-white"
            data-testid="button-filter-promotions"
          >
            Filter Promotions
          </Button>
          <Button 
            onClick={() => setShowCreateDialog(true)} 
            className="!bg-blue-600 hover:!bg-blue-700 !text-white"
            data-testid="button-create-promotion"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Promotion
          </Button>
        </div>
      </div>

      {/* Promotions List */}
      <div className="space-y-4">
        {promotions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Promotions Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first promotion to boost sales with flash discounts
              </p>
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="!bg-blue-600 hover:!bg-blue-700 !text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Promotion
              </Button>
            </CardContent>
          </Card>
        ) : (
          promotions.map((promotion) => (
            <Card key={promotion.id}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold">{promotion.title}</h3>
                      {promotion.description && (
                        <p className="text-muted-foreground mt-1">{promotion.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {promotion.isActive && (
                        <Badge variant="default" className="bg-green-500">
                          Active
                        </Badge>
                      )}
                      {getStatusBadge(promotion.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Discount</p>
                      <p className="text-lg font-bold text-red-500">
                        {promotion.discountPercentage}% OFF
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Products</p>
                      <p className="text-lg font-semibold">{promotion.productIds.length}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Start Date</p>
                      <p className="text-lg font-semibold">{formatDate(promotion.startDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">End Date</p>
                      <p className="text-lg font-semibold">{formatDate(promotion.endDate)}</p>
                    </div>
                  </div>

                  {promotion.isActive && promotion.status === 'approved' && (
                    <div className="pt-2 border-t">
                      <CountdownTimer endDate={promotion.endDate} />
                    </div>
                  )}

                  {promotion.rejectionReason && (
                    <div className="p-4 bg-destructive/10 rounded-lg">
                      <p className="text-sm">
                        <span className="font-semibold text-destructive">Rejection Reason: </span>
                        {promotion.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Promotion Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Promotion</DialogTitle>
            <DialogDescription>
              Create a flash sale promotion for your products. It will be reviewed by admin before going live.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Promotion Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Summer Flash Sale"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                data-testid="input-promotion-title"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the promotion"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                data-testid="input-promotion-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="discount">Discount Percentage *</Label>
                <Input
                  id="discount"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.discountPercentage}
                  onChange={(e) => setFormData({ ...formData, discountPercentage: parseInt(e.target.value) || 0 })}
                  data-testid="input-promotion-discount"
                />
              </div>
              <div className="flex items-end">
                <div className="text-2xl font-bold text-red-500">
                  {formData.discountPercentage}% OFF
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="datetime-local"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  data-testid="input-promotion-start-date"
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  data-testid="input-promotion-end-date"
                />
              </div>
            </div>

            <div>
              <Label>Select Products * (Only published products)</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Choose which products to include in this promotion
              </p>
              <div className="border rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                {products.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No published products available
                  </p>
                ) : (
                  products.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center space-x-3 p-2 rounded hover:bg-accent"
                    >
                      <Checkbox
                        id={`product-${product.id}`}
                        checked={selectedProducts.includes(product.id)}
                        onCheckedChange={() => handleProductToggle(product.id)}
                        data-testid={`checkbox-product-${product.id}`}
                      />
                      <label
                        htmlFor={`product-${product.id}`}
                        className="flex-1 cursor-pointer flex items-center gap-3"
                      >
                        <img
                          src={product.images?.[0] || product.imageUrl}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">₦{product.price}</p>
                        </div>
                      </label>
                    </div>
                  ))
                )}
              </div>
              {selectedProducts.length > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  {selectedProducts.length} product(s) selected
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={() => {
                setShowCreateDialog(false);
                setFormData({
                  title: "",
                  description: "",
                  discountPercentage: 10,
                  startDate: "",
                  endDate: "",
                });
                setSelectedProducts([]);
              }}
              style={{ backgroundColor: '#2563eb', color: 'white' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreatePromotion}
              disabled={isSubmitting || !formData.title || selectedProducts.length === 0}
              style={{ 
                backgroundColor: isSubmitting || !formData.title || selectedProducts.length === 0 ? '#9ca3af' : '#2563eb', 
                color: 'white' 
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting && formData.title && selectedProducts.length > 0) {
                  e.currentTarget.style.backgroundColor = '#1d4ed8'
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting && formData.title && selectedProducts.length > 0) {
                  e.currentTarget.style.backgroundColor = '#2563eb'
                }
              }}
              data-testid="button-submit-promotion"
            >
              {isSubmitting ? "Creating..." : "Create Promotion"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
