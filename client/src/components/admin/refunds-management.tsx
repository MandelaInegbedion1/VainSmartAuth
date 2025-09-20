import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, X, Eye, RefreshCw, DollarSign, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Refund } from "@shared/schema";

interface RefundWithOrderInfo extends Refund {
  orderInfo?: {
    totalAmount: number;
    customerName: string;
    merchantName: string;
  };
}

export function RefundsManagement() {
  const [selectedRefund, setSelectedRefund] = useState<RefundWithOrderInfo | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const { toast } = useToast();

  // Fetch all refund requests
  const { data: refunds = [], isLoading, error } = useQuery({
    queryKey: ['/api/refund/admin/requests'],
    queryFn: async () => {
      const response = await fetch('/api/refund/admin/requests', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken') || 'admin-token'}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch refunds');
      }
      return response.json() as Promise<RefundWithOrderInfo[]>;
    }
  });

  // Approve refund mutation
  const approveRefundMutation = useMutation({
    mutationFn: async (refundId: string) => {
      const response = await fetch(`/api/refund/admin/approve/${refundId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken') || 'admin-token'}`
        }
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to approve refund');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/refund/admin/requests'] });
      toast({
        title: "Refund Approved",
        description: "The refund has been processed successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to approve refund.",
        variant: "destructive",
      });
    }
  });

  // Reject refund mutation
  const rejectRefundMutation = useMutation({
    mutationFn: async ({ refundId, rejectionReason }: { refundId: string; rejectionReason: string }) => {
      const response = await fetch(`/api/refund/admin/reject/${refundId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken') || 'admin-token'}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rejectionReason })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to reject refund');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/refund/admin/requests'] });
      setIsRejectDialogOpen(false);
      setRejectionReason("");
      toast({
        title: "Refund Rejected",
        description: "The refund request has been rejected.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to reject refund.",
        variant: "destructive",
      });
    }
  });

  const handleApproveRefund = (refund: RefundWithOrderInfo) => {
    approveRefundMutation.mutate(refund.id);
  };

  const handleRejectRefund = (refund: RefundWithOrderInfo) => {
    setSelectedRefund(refund);
    setIsRejectDialogOpen(true);
  };

  const confirmRejectRefund = () => {
    if (selectedRefund && rejectionReason.trim()) {
      rejectRefundMutation.mutate({
        refundId: selectedRefund.id,
        rejectionReason: rejectionReason.trim()
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200" data-testid={`badge-status-${status}`}>Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200" data-testid={`badge-status-${status}`}>Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200" data-testid={`badge-status-${status}`}>Rejected</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200" data-testid={`badge-status-${status}`}>Completed</Badge>;
      default:
        return <Badge variant="outline" data-testid={`badge-status-${status}`}>{status}</Badge>;
    }
  };

  const formatCurrency = (amountInKobo: number) => {
    return `₦${(amountInKobo / 100).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Refund Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8" data-testid="loading-refunds">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            Loading refunds...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Refund Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-red-600" data-testid="error-refunds">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
            Error loading refunds: {error.message}
          </div>
        </CardContent>
      </Card>
    );
  }

  const pendingRefunds = refunds.filter(refund => refund.status === 'pending');
  const processedRefunds = refunds.filter(refund => refund.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Pending Refunds */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pending Refund Requests ({pendingRefunds.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingRefunds.length === 0 ? (
            <div className="text-center py-8 text-gray-500" data-testid="no-pending-refunds">
              No pending refund requests
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRefunds.map((refund) => (
                <div key={refund.id} className="border rounded-lg p-4 space-y-3" data-testid={`refund-card-${refund.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium">Order #{refund.orderId.slice(-8)}</h3>
                      <p className="text-sm text-gray-600">
                        Requested by: {refund.requestedBy === 'customer' ? 'Customer' : 'Admin'}
                      </p>
                      <p className="text-sm text-gray-600">
                        Amount: {formatCurrency(refund.refundAmount)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Requested: {formatDate(refund.createdAt)}
                      </p>
                    </div>
                    {getStatusBadge(refund.status)}
                  </div>

                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-sm">
                      <strong>Reason:</strong> {refund.reason}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" data-testid={`button-view-${refund.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Refund Details</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 text-sm">
                          <div>
                            <strong>Order ID:</strong> #{refund.orderId.slice(-8)}
                          </div>
                          <div>
                            <strong>Customer ID:</strong> {refund.customerId.slice(0, 8)}...
                          </div>
                          <div>
                            <strong>Merchant ID:</strong> {refund.merchantId.slice(0, 8)}...
                          </div>
                          <div>
                            <strong>Refund Amount:</strong> {formatCurrency(refund.refundAmount)}
                          </div>
                          <div>
                            <strong>Commission Reversed:</strong> {formatCurrency(refund.commissionReversed)}
                          </div>
                          <div>
                            <strong>Merchant Deduction:</strong> {formatCurrency(refund.merchantDeduction)}
                          </div>
                          <div>
                            <strong>Customer Credit:</strong> {formatCurrency(refund.customerCredit)}
                          </div>
                          <div>
                            <strong>Reason:</strong> {refund.reason}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          size="sm" 
                          variant="default"
                          disabled={approveRefundMutation.isPending}
                          data-testid={`button-approve-${refund.id}`}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          {approveRefundMutation.isPending ? 'Processing...' : 'Approve'}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Approve Refund</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to approve this refund of {formatCurrency(refund.refundAmount)}? 
                            This action will:
                            <ul className="list-disc ml-4 mt-2">
                              <li>Credit the customer's wallet</li>
                              <li>Deduct from the merchant's wallet</li>
                              <li>Reverse platform commission</li>
                            </ul>
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel data-testid={`button-cancel-approve-${refund.id}`}>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleApproveRefund(refund)}
                            data-testid={`button-confirm-approve-${refund.id}`}
                          >
                            Approve Refund
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleRejectRefund(refund)}
                      disabled={rejectRefundMutation.isPending}
                      data-testid={`button-reject-${refund.id}`}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processed Refunds */}
      <Card>
        <CardHeader>
          <CardTitle>Processed Refunds ({processedRefunds.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {processedRefunds.length === 0 ? (
            <div className="text-center py-8 text-gray-500" data-testid="no-processed-refunds">
              No processed refunds
            </div>
          ) : (
            <div className="space-y-4">
              {processedRefunds.map((refund) => (
                <div key={refund.id} className="border rounded-lg p-4 space-y-3" data-testid={`processed-refund-${refund.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium">Order #{refund.orderId.slice(-8)}</h3>
                      <p className="text-sm text-gray-600">
                        Amount: {formatCurrency(refund.refundAmount)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Processed: {refund.processedAt ? formatDate(refund.processedAt) : 'N/A'}
                      </p>
                      {refund.status === 'rejected' && refund.rejectionReason && (
                        <p className="text-sm text-red-600">
                          Rejection reason: {refund.rejectionReason}
                        </p>
                      )}
                    </div>
                    {getStatusBadge(refund.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reject Refund Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Refund Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this refund request. The customer will be notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectionReason">Rejection Reason</Label>
              <Textarea
                id="rejectionReason"
                placeholder="Enter the reason for rejecting this refund..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="mt-1"
                data-testid="textarea-rejection-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsRejectDialogOpen(false)}
              data-testid="button-cancel-reject"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={confirmRejectRefund}
              disabled={!rejectionReason.trim() || rejectRefundMutation.isPending}
              data-testid="button-confirm-reject"
            >
              {rejectRefundMutation.isPending ? 'Rejecting...' : 'Reject Refund'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}