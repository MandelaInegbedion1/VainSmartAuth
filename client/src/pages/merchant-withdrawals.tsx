import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Wallet, DollarSign, Clock, CheckCircle, XCircle, ArrowLeft, Plus, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface WithdrawalRequest {
  id: string;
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

interface MerchantWallet {
  id: string;
  balance: number;
  currency: string;
  walletType: string;
}

export default function MerchantWithdrawals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [notes, setNotes] = useState("");

  // Fetch merchant wallet balance
  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet', user?.uid],
    queryFn: async () => {
      const token = await user?.getIdToken();
      if (!token) throw new Error('Authentication required');
      
      const response = await fetch(`/api/wallet/${user?.uid}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch wallet data');
      }
      
      return response.json();
    },
    enabled: !!user?.uid,
  });

  // Fetch withdrawal requests
  const { data: withdrawalRequests, isLoading: requestsLoading } = useQuery({
    queryKey: ['withdrawal-requests', user?.uid],
    queryFn: async () => {
      const token = await user?.getIdToken();
      if (!token) throw new Error('Authentication required');
      
      const response = await fetch('/api/withdrawal/requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch withdrawal requests');
      }
      
      return response.json();
    },
    enabled: !!user?.uid,
  });

  // Create withdrawal request mutation
  const createWithdrawalMutation = useMutation({
    mutationFn: async (data: { amount: number; notes?: string }) => {
      const token = await user?.getIdToken();
      if (!token) throw new Error('Authentication required');
      
      const response = await fetch('/api/withdrawal/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to submit withdrawal request');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Withdrawal Request Submitted",
        description: data.message || "Your withdrawal request has been submitted for review.",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['withdrawal-requests'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      setIsDialogOpen(false);
      setWithdrawalAmount("");
      setNotes("");
    },
    onError: (error: any) => {
      toast({
        title: "Request Failed",
        description: error.message || "Failed to submit withdrawal request.",
        variant: "destructive",
      });
    },
  });

  const handleWithdrawalSubmit = () => {
    const amount = parseFloat(withdrawalAmount);
    
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid withdrawal amount.",
        variant: "destructive",
      });
      return;
    }

    if (wallet && amount > wallet.balance) {
      toast({
        title: "Insufficient Balance",
        description: `Your available balance is ₦${wallet.balance.toLocaleString()}.`,
        variant: "destructive",
      });
      return;
    }

    createWithdrawalMutation.mutate({
      amount,
      notes: notes.trim() || undefined,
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
      pending: { variant: "secondary" as const, icon: Clock, text: "Pending" },
      approved: { variant: "default" as const, icon: CheckCircle, text: "Approved" },
      rejected: { variant: "destructive" as const, icon: XCircle, text: "Rejected" },
      processing: { variant: "secondary" as const, icon: Clock, text: "Processing" },
      completed: { variant: "default" as const, icon: CheckCircle, text: "Completed" },
    };

    const config = variants[status as keyof typeof variants] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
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

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
              <p className="text-muted-foreground">Please log in to access withdrawal requests.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">Withdrawal Requests</h1>
            <p className="text-muted-foreground">Manage your earnings and withdrawal requests</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Wallet Overview */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  Wallet Balance
                </CardTitle>
                <CardDescription>Your available earnings</CardDescription>
              </CardHeader>
              <CardContent>
                {walletLoading ? (
                  <div className="space-y-4">
                    <div className="h-8 bg-muted rounded animate-pulse" />
                    <div className="h-4 bg-muted rounded animate-pulse" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-3xl font-bold text-primary" data-testid="text-wallet-balance">
                      {wallet ? formatAmount(wallet.balance) : '₦0'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Available for withdrawal
                    </div>
                    
                    <Separator />
                    
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          className="w-full" 
                          disabled={!wallet || wallet.balance <= 0}
                          data-testid="button-request-withdrawal"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Request Withdrawal
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-background">
                        <DialogHeader>
                          <DialogTitle>Request Withdrawal</DialogTitle>
                          <DialogDescription>
                            Enter the amount you want to withdraw from your wallet.
                          </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="amount">Withdrawal Amount</Label>
                            <Input
                              id="amount"
                              type="number"
                              placeholder="0.00"
                              value={withdrawalAmount}
                              onChange={(e) => setWithdrawalAmount(e.target.value)}
                              data-testid="input-withdrawal-amount"
                            />
                            <div className="text-sm text-muted-foreground mt-1">
                              Available: {wallet ? formatAmount(wallet.balance) : '₦0'}
                            </div>
                          </div>
                          
                          <div>
                            <Label htmlFor="notes">Notes (Optional)</Label>
                            <Textarea
                              id="notes"
                              placeholder="Add any additional notes for your withdrawal request..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              data-testid="input-withdrawal-notes"
                            />
                          </div>
                          
                          <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                              Withdrawal requests are reviewed within 24 hours. Funds will be transferred to your registered bank account.
                            </AlertDescription>
                          </Alert>
                        </div>
                        
                        <DialogFooter>
                          <Button 
                            onClick={() => setIsDialogOpen(false)}
                            data-testid="button-cancel-withdrawal"
                            className="bg-blue-600 text-white hover:bg-blue-700"
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleWithdrawalSubmit}
                            disabled={createWithdrawalMutation.isPending}
                            data-testid="button-submit-withdrawal"
                            className="bg-blue-600 text-white hover:bg-blue-700"
                          >
                            {createWithdrawalMutation.isPending ? "Submitting..." : "Submit Request"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Withdrawal Requests History */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Withdrawal History
                </CardTitle>
                <CardDescription>Track your withdrawal requests and their status</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div className="h-4 bg-muted rounded animate-pulse w-24" />
                          <div className="h-6 bg-muted rounded animate-pulse w-16" />
                        </div>
                        <div className="h-4 bg-muted rounded animate-pulse w-32 mb-2" />
                        <div className="h-3 bg-muted rounded animate-pulse w-40" />
                      </div>
                    ))}
                  </div>
                ) : withdrawalRequests && withdrawalRequests.length > 0 ? (
                  <div className="space-y-4">
                    {withdrawalRequests.map((request: WithdrawalRequest) => (
                      <div 
                        key={request.id} 
                        className="p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                        data-testid={`withdrawal-request-${request.id}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="space-y-1">
                            <div className="font-semibold" data-testid={`text-amount-${request.id}`}>
                              {formatAmount(request.amount)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {request.bankDetails.bankName} • {request.bankDetails.accountNumber}
                            </div>
                          </div>
                          <div className="text-right space-y-2">
                            {getStatusBadge(request.status)}
                            <div className="text-xs text-muted-foreground">
                              {formatDate(request.requestedAt)}
                            </div>
                          </div>
                        </div>
                        
                        {request.notes && (
                          <div className="text-sm text-muted-foreground mb-2">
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
                        
                        {request.processedAt && (
                          <div className="text-xs text-muted-foreground mt-2">
                            Processed on {formatDate(request.processedAt)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <h3 className="text-lg font-semibold mb-2">No Withdrawal Requests</h3>
                    <p className="text-muted-foreground">
                      You haven't made any withdrawal requests yet.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}