import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Clock, CheckCircle, XCircle, AlertCircle, Eye, Search, Filter, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Custom Naira Icon Component
const NairaIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <text x="50%" y="70%" textAnchor="middle" fontSize="16" fontWeight="bold" fill="currentColor" stroke="none">₦</text>
  </svg>
);

interface WithdrawalRequest {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantEmail: string;
  amount: number;
  currency: string;
  status: "pending" | "approved" | "rejected" | "processing" | "completed";
  bankDetails: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
  requestedAt: string;
  processedAt?: string;
  rejectionReason?: string;
  notes?: string;
}

export default function WithdrawalsManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
  const [isProcessingDialogOpen, setIsProcessingDialogOpen] = useState(false);
  const [processingAction, setProcessingAction] = useState<"approve" | "reject" | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Fetch all withdrawal requests (admin view)
  const { data: withdrawalRequests, isLoading, refetch } = useQuery({
    queryKey: ['admin-withdrawal-requests'],
    queryFn: async () => {
      const token = await user?.getIdToken();
      if (!token) throw new Error('Authentication required');
      
      const response = await fetch('/api/withdrawal/admin/requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch withdrawal requests');
      }
      
      return response.json();
    },
    enabled: !!user,
  });

  // Process withdrawal request mutation
  const processWithdrawalMutation = useMutation({
    mutationFn: async (data: { 
      requestId: string; 
      action: "approve" | "reject"; 
      rejectionReason?: string; 
    }) => {
      const token = await user?.getIdToken();
      if (!token) throw new Error('Authentication required');
      
      const response = await fetch(`/api/withdrawal/admin/${data.action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          requestId: data.requestId, 
          rejectionReason: data.rejectionReason 
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to process request');
      }
      
      return response.json();
    },
    onSuccess: (data, variables) => {
      const actionText = variables.action === 'approve' ? 'approved' : 'rejected';
      toast({
        title: `Request ${actionText}`,
        description: data?.message || `Withdrawal request has been ${actionText}.`,
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['admin-withdrawal-requests'] });
      setIsProcessingDialogOpen(false);
      setSelectedRequest(null);
      setProcessingAction(null);
      setRejectionReason("");
    },
    onError: (error: any) => {
      toast({
        title: "Action Failed",
        description: error.message || "Failed to process withdrawal request.",
        variant: "destructive",
      });
    },
  });

  const handleProcessRequest = (request: WithdrawalRequest, action: "approve" | "reject") => {
    setSelectedRequest(request);
    setProcessingAction(action);
    setIsProcessingDialogOpen(true);
  };

  const confirmProcessRequest = () => {
    if (!selectedRequest || !processingAction) return;

    if (processingAction === "reject" && !rejectionReason.trim()) {
      toast({
        title: "Rejection Reason Required",
        description: "Please provide a reason for rejecting the withdrawal request.",
        variant: "destructive",
      });
      return;
    }

    processWithdrawalMutation.mutate({
      requestId: selectedRequest.id,
      action: processingAction,
      rejectionReason: processingAction === "reject" ? rejectionReason.trim() : undefined,
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { icon: Clock, text: "Pending", bgColor: "bg-blue-600" },
      approved: { icon: CheckCircle, text: "Approved", bgColor: "bg-blue-600" },
      rejected: { icon: XCircle, text: "Rejected", bgColor: "bg-red-600" },
      processing: { icon: Clock, text: "Processing", bgColor: "bg-blue-600" },
      completed: { icon: CheckCircle, text: "Completed", bgColor: "bg-blue-600" },
    };

    const config = variants[status as keyof typeof variants] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge className={`${config.bgColor} text-white hover:opacity-90 flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Filter requests based on search and status
  const filteredRequests = withdrawalRequests?.filter((request: WithdrawalRequest) => {
    const matchesSearch = searchTerm === "" || 
      request.merchantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.merchantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.bankDetails.bankName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const pendingCount = withdrawalRequests?.filter((r: WithdrawalRequest) => r.status === 'pending').length || 0;
  const totalAmount = filteredRequests.reduce((sum: number, request: WithdrawalRequest) => sum + request.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Requests</p>
                <p className="text-2xl font-bold" data-testid="text-pending-count">{pendingCount}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold" data-testid="text-total-requests">
                  {withdrawalRequests?.length || 0}
                </p>
              </div>
              <NairaIcon className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold" data-testid="text-total-amount">
                  {formatAmount(totalAmount)}
                </p>
              </div>
              <NairaIcon className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <NairaIcon className="w-5 h-5" />
              Withdrawal Requests
            </span>
            <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </CardTitle>
          <CardDescription>Review and process merchant withdrawal requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by merchant name, email, or bank..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-requests"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                data-testid="select-status-filter"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 border rounded-lg animate-pulse">
                  <div className="flex justify-between items-start mb-2">
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                    <div className="h-6 bg-muted rounded w-20" />
                  </div>
                  <div className="h-3 bg-muted rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : filteredRequests.length > 0 ? (
            <div className="space-y-4">
              {filteredRequests.map((request: WithdrawalRequest) => (
                <div 
                  key={request.id}
                  className="p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                  data-testid={`withdrawal-request-${request.id}`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold" data-testid={`text-merchant-${request.id}`}>
                          {request.merchantName}
                        </span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-2xl font-bold text-primary" data-testid={`text-amount-${request.id}`}>
                          {formatAmount(request.amount)}
                        </span>
                      </div>
                      
                      <div className="text-sm text-muted-foreground">
                        <div>{request.merchantEmail}</div>
                        <div>
                          {request.bankDetails.bankName} • {request.bankDetails.accountNumber} 
                          • {request.bankDetails.accountName}
                        </div>
                        <div>Requested: {formatDate(request.requestedAt)}</div>
                      </div>
                      
                      {request.notes && (
                        <div className="text-sm">
                          <strong>Notes:</strong> {request.notes}
                        </div>
                      )}
                      
                      {request.rejectionReason && (
                        <Alert variant="destructive" className="mt-2">
                          <XCircle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Rejection Reason:</strong> {request.rejectionReason}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                      {getStatusBadge(request.status)}
                      
                      {request.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleProcessRequest(request, "approve")}
                            data-testid={`button-approve-${request.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleProcessRequest(request, "reject")}
                            data-testid={`button-reject-${request.id}`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <NairaIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Withdrawal Requests</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" 
                  ? "No requests match your current filters." 
                  : "No withdrawal requests have been submitted yet."
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processing Dialog */}
      <Dialog open={isProcessingDialogOpen} onOpenChange={setIsProcessingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {processingAction === "approve" ? "Approve" : "Reject"} Withdrawal Request
            </DialogTitle>
            <DialogDescription>
              {selectedRequest && (
                <>
                  You are about to {processingAction} a withdrawal request from{" "}
                  <strong>{selectedRequest.merchantName}</strong> for{" "}
                  <strong>{formatAmount(selectedRequest.amount)}</strong>.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          
          {processingAction === "reject" && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="rejectionReason">Rejection Reason *</Label>
                <Textarea
                  id="rejectionReason"
                  placeholder="Please provide a clear reason for rejecting this withdrawal request..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  data-testid="input-rejection-reason"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProcessingDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant={processingAction === "approve" ? "default" : "destructive"}
              onClick={confirmProcessRequest}
              disabled={processWithdrawalMutation.isPending}
              data-testid="button-confirm-action"
            >
              {processWithdrawalMutation.isPending 
                ? "Processing..." 
                : `${processingAction === "approve" ? "Approve" : "Reject"} Request`
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}