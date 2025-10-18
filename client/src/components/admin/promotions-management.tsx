import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { 
  getAllPromotions, 
  getPendingPromotions, 
  approvePromotion, 
  rejectPromotion,
  activatePromotion,
  deactivatePromotion,
  applyPromotionToProducts,
  removePromotionFromProducts
} from "@/lib/firestore-promotions";
import type { Promotion } from "@shared/schema";
import { Check, X, Play, Pause, Tag } from "lucide-react";
import CountdownTimer from "@/components/CountdownTimer";

export default function PromotionsManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [pendingPromotions, setPendingPromotions] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    setIsLoading(true);
    try {
      const [all, pending] = await Promise.all([
        getAllPromotions(),
        getPendingPromotions()
      ]);
      setPromotions(all);
      setPendingPromotions(pending);
    } catch (error) {
      console.error("Error loading promotions:", error);
      toast({
        title: "Error",
        description: "Failed to load promotions",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (promotion: Promotion) => {
    if (!user?.uid) return;
    
    setIsProcessing(true);
    try {
      await approvePromotion(promotion.id, user.uid);
      
      // Apply promotion to products
      await applyPromotionToProducts(
        promotion.id,
        promotion.productIds,
        promotion.discountPercentage,
        promotion.endDate
      );
      
      toast({
        title: "Success",
        description: "Promotion approved and applied to products",
      });
      
      await loadPromotions();
    } catch (error) {
      console.error("Error approving promotion:", error);
      toast({
        title: "Error",
        description: "Failed to approve promotion",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!user?.uid || !selectedPromotion || !rejectionReason.trim()) return;
    
    setIsProcessing(true);
    try {
      await rejectPromotion(selectedPromotion.id, user.uid, rejectionReason);
      
      toast({
        title: "Success",
        description: "Promotion rejected",
      });
      
      setShowRejectDialog(false);
      setRejectionReason("");
      setSelectedPromotion(null);
      
      await loadPromotions();
    } catch (error) {
      console.error("Error rejecting promotion:", error);
      toast({
        title: "Error",
        description: "Failed to reject promotion",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleActivate = async (promotion: Promotion) => {
    setIsProcessing(true);
    try {
      await activatePromotion(promotion.id);
      
      toast({
        title: "Success",
        description: "Promotion activated",
      });
      
      await loadPromotions();
    } catch (error: any) {
      console.error("Error activating promotion:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to activate promotion",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeactivate = async (promotion: Promotion) => {
    setIsProcessing(true);
    try {
      await deactivatePromotion(promotion.id);
      
      // Remove promotion from products
      await removePromotionFromProducts(promotion.productIds);
      
      toast({
        title: "Success",
        description: "Promotion deactivated and removed from products",
      });
      
      await loadPromotions();
    } catch (error) {
      console.error("Error deactivating promotion:", error);
      toast({
        title: "Error",
        description: "Failed to deactivate promotion",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const labels: Record<string, string> = {
      pending_approval: "Pending",
      approved: "Approved",
      rejected: "Rejected",
      expired: "Expired",
    };
    
    const label = labels[status] || status;
    return <Badge className="bg-blue-600 text-white">{label}</Badge>;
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
      {/* Pending Promotions for Approval */}
      {pendingPromotions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              Pending Promotions
              <Badge className="ml-2 bg-blue-600 text-white">
                {pendingPromotions.length}
              </Badge>
            </CardTitle>
            <CardDescription>
              Review and approve/reject promotion requests from merchants
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingPromotions.map((promotion) => (
                <Card key={promotion.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{promotion.title}</h4>
                        {promotion.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {promotion.description}
                          </p>
                        )}
                      </div>
                      {getStatusBadge(promotion.status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Discount:</span>
                        <p className="font-semibold text-red-500">{promotion.discountPercentage}% OFF</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Products:</span>
                        <p className="font-semibold">{promotion.productIds.length}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Start Date:</span>
                        <p className="font-semibold">{formatDate(promotion.startDate)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">End Date:</span>
                        <p className="font-semibold">{formatDate(promotion.endDate)}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(promotion)}
                        disabled={isProcessing}
                        className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                        data-testid={`button-approve-promotion-${promotion.id}`}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedPromotion(promotion);
                          setShowRejectDialog(true);
                        }}
                        disabled={isProcessing}
                        className="!bg-red-600 !text-white !border-red-600 hover:!bg-red-700"
                        data-testid={`button-reject-promotion-${promotion.id}`}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Promotions */}
      <Card>
        <CardHeader>
          <CardTitle>All Promotions</CardTitle>
          <CardDescription>
            Manage all promotions across the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {promotions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No promotions found
              </p>
            ) : (
              promotions.map((promotion) => (
                <Card key={promotion.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{promotion.title}</h4>
                        {promotion.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {promotion.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {promotion.isActive && (
                          <Badge className="bg-blue-600 text-white">
                            Active
                          </Badge>
                        )}
                        {getStatusBadge(promotion.status)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Discount:</span>
                        <p className="font-semibold text-red-500">{promotion.discountPercentage}% OFF</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Products:</span>
                        <p className="font-semibold">{promotion.productIds.length}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Type:</span>
                        <p className="font-semibold capitalize">{promotion.type}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Country:</span>
                        <p className="font-semibold">{promotion.country}</p>
                      </div>
                    </div>

                    {promotion.isActive && promotion.status === 'approved' && (
                      <div className="pt-2">
                        <CountdownTimer 
                          endDate={promotion.endDate} 
                          className="text-sm"
                        />
                      </div>
                    )}

                    {promotion.status === 'approved' && (
                      <div className="flex gap-2">
                        {!promotion.isActive ? (
                          <Button
                            size="sm"
                            onClick={() => handleActivate(promotion)}
                            disabled={isProcessing}
                            className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                          >
                            <Play className="h-4 w-4 mr-1" />
                            Activate
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleDeactivate(promotion)}
                            disabled={isProcessing}
                            className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                          >
                            <Pause className="h-4 w-4 mr-1" />
                            Deactivate
                          </Button>
                        )}
                      </div>
                    )}

                    {promotion.rejectionReason && (
                      <div className="mt-2 p-3 bg-destructive/10 rounded-md">
                        <p className="text-sm">
                          <span className="font-semibold text-destructive">Rejection Reason: </span>
                          {promotion.rejectionReason}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rejection Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Promotion</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this promotion. This will be visible to the merchant.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter rejection reason..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="min-h-[100px]"
            data-testid="input-rejection-reason"
          />
          <DialogFooter>
            <Button
              onClick={() => {
                setShowRejectDialog(false);
                setRejectionReason("");
                setSelectedPromotion(null);
              }}
              className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={!rejectionReason.trim() || isProcessing}
              className="!bg-red-600 !text-white !border-red-600 hover:!bg-red-700"
              data-testid="button-confirm-reject"
            >
              Reject Promotion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
