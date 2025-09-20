import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useWallet, useTransactions } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { formatCurrency } from "@/lib/utils";
import { 
  Wallet, 
  Plus, 
  Send, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import P2PTransferDialog from "@/components/wallet/p2p-transfer-dialog";
import type { Transaction } from "@shared/schema";

export default function WalletDashboard() {
  const { user } = useAuth();
  const { wallet, isWalletLoading, createWallet, isCreatingWallet } = useWallet();
  const { transactions, isTransactionsLoading } = useTransactions();
  const [isP2PDialogOpen, setIsP2PDialogOpen] = useState(false);

  const handleCreateWallet = async () => {
    if (!user?.uid) return;
    try {
      await createWallet({ walletType: "customer" });
    } catch (error) {
      console.error("Error creating wallet:", error);
    }
  };

  const getTransactionIcon = (transaction: Transaction) => {
    if (transaction.fromUserId === user?.uid) {
      return <ArrowUpRight className="w-4 h-4 text-red-500" />;
    } else {
      return <ArrowDownLeft className="w-4 h-4 text-green-500" />;
    }
  };

  const getTransactionStatusIcon = (status: Transaction["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "failed":
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "pending":
      case "processing":
        return <Clock className="w-4 h-4 text-orange-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTransactionAmount = (transaction: Transaction) => {
    const isOutgoing = transaction.fromUserId === user?.uid;
    const sign = isOutgoing ? "-" : "+";
    const color = isOutgoing ? "text-red-600" : "text-green-600";
    return (
      <span className={color}>
        {sign}{formatCurrency(transaction.amount)}
      </span>
    );
  };

  if (isWalletLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted animate-pulse rounded-lg" />
        <div className="h-64 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (!wallet) {
    return (
      <Card data-testid="card-create-wallet">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Create Your Wallet
          </CardTitle>
          <CardDescription>
            Set up your VainSmart wallet to receive refunds, make transfers, and manage your funds.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleCreateWallet} 
            disabled={isCreatingWallet}
            data-testid="button-create-wallet"
          >
            {isCreatingWallet ? "Creating..." : "Create Wallet"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="container-wallet-dashboard">
      {/* Wallet Balance Card */}
      <Card data-testid="card-wallet-balance">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              My Wallet
            </div>
            <Badge variant="outline" data-testid="badge-wallet-type">{wallet.walletType}</Badge>
          </CardTitle>
          <CardDescription>Your VainSmart wallet balance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="text-3xl font-bold" data-testid="text-wallet-balance">
                {formatCurrency(wallet.balance)}
              </div>
              <p className="text-sm text-muted-foreground">
                Last updated: {new Date(wallet.lastUpdated).toLocaleDateString()}
              </p>
            </div>
            
            <div className="flex gap-2">
              <Button size="sm" variant="outline" asChild data-testid="button-top-up">
                <Link href="/wallet/topup">
                  <Plus className="w-4 h-4 mr-1" />
                  Top Up
                </Link>
              </Button>
              <Button 
                size="sm" 
                onClick={() => setIsP2PDialogOpen(true)}
                data-testid="button-send-money"
              >
                <Send className="w-4 h-4 mr-1" />
                Send Money
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions */}
      <Tabs defaultValue="recent" data-testid="tabs-transactions">
        <TabsList>
          <TabsTrigger value="recent" data-testid="tab-recent">Recent Transactions</TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">All Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="recent" className="mt-4">
          <Card data-testid="card-recent-transactions">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest wallet transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {isTransactionsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="text-no-transactions">
                  No transactions yet. Start by sending money or topping up your wallet.
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((transaction, index) => (
                    <div key={transaction.id} data-testid={`transaction-${index}`}>
                      <div className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          {getTransactionIcon(transaction)}
                          <div>
                            <div className="font-medium">
                              {transaction.type === "P2P" ? "P2P Transfer" : transaction.type}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {transaction.description || "No description"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(transaction.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getTransactionStatusIcon(transaction.status)}
                          <div className="text-right">
                            <div className="font-medium">
                              {getTransactionAmount(transaction)}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {transaction.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {index < transactions.slice(0, 5).length - 1 && <Separator />}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="mt-4">
          <Card data-testid="card-all-transactions">
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Complete history of all your wallet transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {isTransactionsLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="text-no-transactions-all">
                  No transactions found.
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((transaction, index) => (
                    <div key={transaction.id} data-testid={`transaction-all-${index}`}>
                      <div className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          {getTransactionIcon(transaction)}
                          <div>
                            <div className="font-medium">
                              {transaction.type === "P2P" ? "P2P Transfer" : transaction.type}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {transaction.description || "No description"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(transaction.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getTransactionStatusIcon(transaction.status)}
                          <div className="text-right">
                            <div className="font-medium">
                              {getTransactionAmount(transaction)}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {transaction.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {index < transactions.length - 1 && <Separator />}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* P2P Transfer Dialog */}
      <P2PTransferDialog 
        isOpen={isP2PDialogOpen}
        onClose={() => setIsP2PDialogOpen(false)}
        currentBalance={wallet.balance}
      />
    </div>
  );
}