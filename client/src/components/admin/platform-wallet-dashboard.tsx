import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { usePlatformWallet } from "@/hooks/use-wallet";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { 
  Building2, 
  TrendingUp, 
  DollarSign,
  Plus,
  AlertCircle
} from "lucide-react";

export default function PlatformWalletDashboard() {
  const { 
    platformWallet, 
    isPlatformWalletLoading, 
    createPlatformWallet, 
    addCommission,
    isCreatingPlatformWallet,
    isAddingCommission
  } = usePlatformWallet();
  
  const { toast } = useToast();
  const [commissionAmount, setCommissionAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreatePlatformWallet = async () => {
    try {
      setError(null);
      await createPlatformWallet();
      toast({
        title: "Platform Wallet Created",
        description: "Platform wallet has been successfully created.",
      });
    } catch (error) {
      console.error("Error creating platform wallet:", error);
      setError(error instanceof Error ? error.message : "Failed to create platform wallet");
    }
  };

  const handleAddCommission = async () => {
    try {
      setError(null);
      const amount = parseFloat(commissionAmount);
      
      if (isNaN(amount) || amount <= 0) {
        setError("Please enter a valid amount greater than 0");
        return;
      }

      await addCommission(amount);
      toast({
        title: "Commission Added",
        description: `Successfully added ${formatCurrency(amount)} to platform wallet.`,
      });
      setCommissionAmount("");
    } catch (error) {
      console.error("Error adding commission:", error);
      setError(error instanceof Error ? error.message : "Failed to add commission");
    }
  };

  if (isPlatformWalletLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted animate-pulse rounded-lg" />
        <div className="h-32 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (!platformWallet) {
    return (
      <Card data-testid="card-create-platform-wallet">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Create Platform Wallet
          </CardTitle>
          <CardDescription>
            Set up the platform wallet to collect commissions from all transactions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4" data-testid="alert-create-error">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <Button 
            onClick={handleCreatePlatformWallet} 
            disabled={isCreatingPlatformWallet}
            data-testid="button-create-platform-wallet"
          >
            {isCreatingPlatformWallet ? "Creating..." : "Create Platform Wallet"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="container-platform-wallet">
      {/* Platform Wallet Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-current-balance">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-current-balance">
              {formatCurrency(platformWallet.balance)}
            </div>
            <p className="text-xs text-muted-foreground">
              Available platform funds
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-commission">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commission Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-commission">
              {formatCurrency(platformWallet.totalCommissionEarned || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Lifetime commission earnings
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-wallet-status">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wallet Status</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" data-testid="badge-wallet-status">Active</Badge>
              <Badge variant="outline" data-testid="badge-wallet-type">{platformWallet.walletType}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last updated: {new Date(platformWallet.lastUpdated).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Add Commission */}
      <Card data-testid="card-add-commission">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Commission
          </CardTitle>
          <CardDescription>
            Manually add commission to the platform wallet (for testing or manual adjustments).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4" data-testid="alert-commission-error">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <Label htmlFor="commission-amount">Commission Amount</Label>
              <Input
                id="commission-amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={commissionAmount}
                onChange={(e) => setCommissionAmount(e.target.value)}
                data-testid="input-commission-amount"
              />
            </div>
            <Button 
              onClick={handleAddCommission}
              disabled={isAddingCommission || !commissionAmount}
              data-testid="button-add-commission"
            >
              {isAddingCommission ? "Adding..." : "Add Commission"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Platform Wallet Details */}
      <Card data-testid="card-wallet-details">
        <CardHeader>
          <CardTitle>Wallet Details</CardTitle>
          <CardDescription>Platform wallet information and settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Wallet ID</Label>
              <div className="text-sm text-muted-foreground font-mono" data-testid="text-wallet-id">
                {platformWallet.id}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Currency</Label>
              <div className="text-sm text-muted-foreground" data-testid="text-wallet-currency">
                {platformWallet.currency}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Created At</Label>
              <div className="text-sm text-muted-foreground" data-testid="text-wallet-created">
                {new Date(platformWallet.createdAt).toLocaleString()}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Last Updated</Label>
              <div className="text-sm text-muted-foreground" data-testid="text-wallet-updated">
                {new Date(platformWallet.lastUpdated).toLocaleString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}