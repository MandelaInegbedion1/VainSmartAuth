import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { queryClient } from "@/lib/queryClient";
import type { Order } from "@shared/schema";

interface CustomerRefundDialogProps {
  order: Order;
  onRefundCreated?: () => void;
}

export function CustomerRefundDialog({ order, onRefundCreated }: CustomerRefundDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();

  // Create refund request mutation
  const createRefundMutation = useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason: string }) => {
      const token = await user?.getIdToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch('/api/refund/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orderId, reason })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create refund request');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/refund/customer'] });
      queryClient.invalidateQueries({ queryKey: ['/api/orders/customer'] });
      setIsOpen(false);
      setRefundReason("");
      onRefundCreated?.();
      toast({
        title: "Refund Request Submitted",
        description: "Your refund request has been submitted for review.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to submit refund request.",
        variant: "destructive",
      });
    }
  });

  const handleSubmitRefund = () => {
    if (!refundReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for the refund.",
        variant: "destructive",
      });
      return;
    }

    createRefundMutation.mutate({
      orderId: order.id,
      reason: refundReason.trim()
    });
  };

  // Check if order is eligible for refund
  const isEligibleForRefund = () => {
    // Cancelled or rejected orders can be refunded
    if (['cancelled', 'rejected'].includes(order.orderStatus)) {
      return true;
    }
    
    // Delivered orders can be refunded (for returns)
    if (order.orderStatus === 'delivered' && order.paymentStatus === 'paid') {
      return true;
    }
    
    return false;
  };

  const getRefundEligibilityMessage = () => {
    if (order.refundStatus !== 'none') {
      return {
        eligible: false,
        message: `Refund ${order.refundStatus}`,
        color: order.refundStatus === 'completed' ? 'green' : 
               order.refundStatus === 'rejected' ? 'red' : 'yellow'
      };
    }

    if (['cancelled', 'rejected'].includes(order.orderStatus)) {
      return {
        eligible: true,
        message: 'Eligible for refund - Order was cancelled/rejected',
        color: 'green'
      };
    }

    if (order.orderStatus === 'delivered' && order.paymentStatus === 'paid') {
      return {
        eligible: true,
        message: 'Eligible for refund - Return policy applies',
        color: 'green'
      };
    }

    if (order.paymentStatus !== 'paid') {
      return {
        eligible: false,
        message: 'Not eligible - Payment not completed',
        color: 'red'
      };
    }

    if (['processing', 'shipped'].includes(order.orderStatus)) {
      return {
        eligible: false,
        message: 'Not eligible - Order in progress',
        color: 'yellow'
      };
    }

    return {
      eligible: false,
      message: 'Not eligible for refund',
      color: 'red'
    };
  };

  const eligibility = getRefundEligibilityMessage();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm" 
          variant={eligibility.eligible ? "default" : "outline"}
          disabled={!eligibility.eligible}
          data-testid={`button-refund-${order.id}`}
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Request Refund
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Request Refund</DialogTitle>
          <DialogDescription>
            Submit a refund request for Order #{order.id.slice(-8)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order Details */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Order Total:</span>
              <span data-testid="text-order-total">₦{(order.grossTotal || order.totalAmount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-medium">Order Status:</span>
              <Badge variant="outline" data-testid="badge-order-status">
                {order.orderStatus}
              </Badge>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-medium">Payment Status:</span>
              <Badge variant="outline" data-testid="badge-payment-status">
                {order.paymentStatus}
              </Badge>
            </div>
          </div>

          {/* Eligibility Status */}
          <div className="border rounded p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                eligibility.color === 'green' ? 'text-green-600' :
                eligibility.color === 'yellow' ? 'text-yellow-600' : 'text-red-600'
              }`} />
              <div>
                <p className="text-sm font-medium">Refund Eligibility</p>
                <p className={`text-xs ${
                  eligibility.color === 'green' ? 'text-green-600' :
                  eligibility.color === 'yellow' ? 'text-yellow-600' : 'text-red-600'
                }`} data-testid="text-eligibility-message">
                  {eligibility.message}
                </p>
              </div>
            </div>
          </div>

          {/* Refund Reason */}
          {eligibility.eligible && (
            <div className="space-y-2">
              <Label htmlFor="refundReason">Reason for Refund *</Label>
              <Textarea
                id="refundReason"
                placeholder="Please explain why you are requesting a refund..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="min-h-[80px]"
                data-testid="textarea-refund-reason"
              />
              <p className="text-xs text-gray-500">
                {order.orderStatus === 'delivered' 
                  ? 'For delivered orders, please describe the issue with the product.'
                  : 'Please provide details about why you want to cancel this order.'
                }
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => setIsOpen(false)}
            data-testid="button-cancel-refund"
          >
            Cancel
          </Button>
          {eligibility.eligible && (
            <Button 
              onClick={handleSubmitRefund}
              disabled={!refundReason.trim() || createRefundMutation.isPending}
              data-testid="button-submit-refund"
            >
              {createRefundMutation.isPending ? 'Submitting...' : 'Submit Refund Request'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}