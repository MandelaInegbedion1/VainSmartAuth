import { useState, useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Eye, Image as ImageIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getPendingProducts, approveProduct, rejectProduct, suspendProduct } from "@/lib/firestore-products";
import { useAuth } from "@/hooks/use-auth";
import type { Product } from "@shared/schema";

interface PendingProductsManagementProps {
  onCountChange?: () => void;
}

export default function PendingProductsManagement({ onCountChange }: PendingProductsManagementProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isSuspendDialogOpen, setIsSuspendDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [suspendReason, setSuspendReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    loadPendingProducts();
  }, []);

  const loadPendingProducts = async () => {
    setIsLoading(true);
    try {
      console.log("🔍 DEBUG: Loading pending products...");
      const pendingProducts = await getPendingProducts();
      console.log("🔍 DEBUG: Pending products fetched:", pendingProducts.length, pendingProducts);
      
      // Debug: Check all products in database
      const { collection, getDocs } = await import('firebase/firestore');
      const { db } = await import('@/lib/firebase');
      const allProductsSnapshot = await getDocs(collection(db, 'products'));
      const allProducts = allProductsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      console.log("🔍 DEBUG: ALL products count:", allProducts.length);
      console.log("🔍 DEBUG: ALL products details:", allProducts.map((p: any) => ({ id: p.id, name: p.name, status: p.status, deleted: p.deleted })));
      
      setProducts(pendingProducts);
    } catch (error) {
      console.error("Error loading pending products:", error);
      toast({
        title: "Error",
        description: "Failed to load pending products.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (product: Product) => {
    if (!user?.uid || !userProfile?.role) return;
    
    setIsProcessing(true);
    try {
      await approveProduct(product.id, user.uid, userProfile.role);
      toast({
        title: "Product Approved",
        description: `"${product.name}" has been published to the marketplace.`,
      });
      await loadPendingProducts();
      // Update the badge count in the sidebar
      onCountChange?.();
    } catch (error) {
      console.error("Error approving product:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to approve product.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedProduct || !user?.uid || !userProfile?.role || !rejectReason.trim()) return;
    
    setIsProcessing(true);
    try {
      await rejectProduct(selectedProduct.id, user.uid, rejectReason, userProfile.role);
      toast({
        title: "Product Rejected",
        description: `"${selectedProduct.name}" has been rejected.`,
      });
      setIsRejectDialogOpen(false);
      setRejectReason("");
      setSelectedProduct(null);
      await loadPendingProducts();
      // Update the badge count in the sidebar
      onCountChange?.();
    } catch (error) {
      console.error("Error rejecting product:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to reject product.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuspend = async () => {
    if (!selectedProduct || !user?.uid || !userProfile?.role || !suspendReason.trim()) return;
    
    setIsProcessing(true);
    try {
      await suspendProduct(selectedProduct.id, user.uid, suspendReason, userProfile.role);
      toast({
        title: "Product Suspended",
        description: `"${selectedProduct.name}" has been suspended.`,
      });
      setIsSuspendDialogOpen(false);
      setSuspendReason("");
      setSelectedProduct(null);
      await loadPendingProducts();
      // Update the badge count in the sidebar
      onCountChange?.();
    } catch (error) {
      console.error("Error suspending product:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to suspend product.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pending Product Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Pending Product Approvals</CardTitle>
              <CardDescription>
                Review and approve merchant product submissions ({products.length} pending)
              </CardDescription>
            </div>
            <Button variant="outline" onClick={loadPendingProducts}>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No pending products to review
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <Card key={product.id} className="overflow-hidden">
                  <div className="flex gap-4 p-4">
                    {/* Product Image */}
                    <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                      {product.imageUrl || product.images?.[0] ? (
                        <img 
                          src={product.imageUrl || product.images[0]} 
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-lg truncate">{product.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {product.description}
                          </p>
                          <div className="flex gap-2 mt-2 flex-wrap">
                            <Badge variant="outline">{product.categoryName}</Badge>
                            <Badge variant="outline">{product.country}</Badge>
                            <Badge variant="outline">₦{product.price.toLocaleString()}</Badge>
                            <Badge variant="outline">Stock: {product.stock}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            Submitted: {new Date(product.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedProduct(product);
                          setIsViewDialogOpen(true);
                        }}
                        data-testid={`button-view-product-${product.id}`}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => handleApprove(product)}
                        disabled={isProcessing}
                        data-testid={`button-approve-product-${product.id}`}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelectedProduct(product);
                          setIsRejectDialogOpen(true);
                        }}
                        disabled={isProcessing}
                        data-testid={`button-reject-product-${product.id}`}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-orange-500 text-orange-600 hover:bg-orange-50"
                        onClick={() => {
                          setSelectedProduct(product);
                          setIsSuspendDialogOpen(true);
                        }}
                        disabled={isProcessing}
                        data-testid={`button-suspend-product-${product.id}`}
                      >
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Suspend
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Product Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Product Name</Label>
                  <p className="font-medium">{selectedProduct.name}</p>
                </div>
                <div>
                  <Label>Price</Label>
                  <p className="font-medium">₦{selectedProduct.price.toLocaleString()}</p>
                </div>
                <div>
                  <Label>Category</Label>
                  <p className="font-medium">{selectedProduct.categoryName}</p>
                </div>
                <div>
                  <Label>Stock</Label>
                  <p className="font-medium">{selectedProduct.stock}</p>
                </div>
                <div>
                  <Label>Country</Label>
                  <p className="font-medium">{selectedProduct.country}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge>{selectedProduct.status}</Badge>
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <p className="text-sm text-muted-foreground mt-1">{selectedProduct.description}</p>
              </div>
              <div>
                <Label>Product Images</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {selectedProduct.images?.map((image, index) => (
                    <img 
                      key={index}
                      src={image} 
                      alt={`${selectedProduct.name} - ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Product Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Product</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting "{selectedProduct?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectReason">Rejection Reason</Label>
              <Textarea
                id="rejectReason"
                placeholder="Enter the reason for rejection..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                data-testid="textarea-reject-reason"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={!rejectReason.trim() || isProcessing}
                data-testid="button-confirm-reject"
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Suspend Product Dialog */}
      <Dialog open={isSuspendDialogOpen} onOpenChange={setIsSuspendDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suspend Product</DialogTitle>
            <DialogDescription>
              Please provide a reason for suspending "{selectedProduct?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="suspendReason">Suspension Reason</Label>
              <Textarea
                id="suspendReason"
                placeholder="Enter the reason for suspension..."
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                rows={4}
                data-testid="textarea-suspend-reason"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsSuspendDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                className="bg-orange-600 hover:bg-orange-700"
                onClick={handleSuspend}
                disabled={!suspendReason.trim() || isProcessing}
                data-testid="button-confirm-suspend"
              >
                Confirm Suspension
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
