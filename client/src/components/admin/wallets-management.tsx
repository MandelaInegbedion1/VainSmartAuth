import { useState, useEffect } from "react";
import { Wallet, CreditCard, Plus, Minus, Eye, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getAllWallets, getAllTransactions, getPlatformWallet } from "@/lib/firestore-wallets";
import { formatCurrency } from "@/lib/utils";
import type { Wallet as WalletType, Transaction } from "@shared/schema";

export default function WalletsManagement() {
  const [wallets, setWallets] = useState<WalletType[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [platformWallet, setPlatformWallet] = useState<WalletType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWallet, setSelectedWallet] = useState<WalletType | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<string>("all");
  const { toast } = useToast();

  useEffect(() => {
    loadWalletsAndTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, transactionTypeFilter]);

  const loadWalletsAndTransactions = async () => {
    setIsLoading(true);
    try {
      const [walletsData, transactionsData, platformWalletData] = await Promise.all([
        getAllWallets(),
        getAllTransactions(),
        getPlatformWallet()
      ]);
      
      setWallets(walletsData);
      setTransactions(transactionsData);
      setPlatformWallet(platformWalletData);
    } catch (error) {
      console.error("Error loading wallets and transactions:", error);
      toast({
        title: "Error",
        description: "Failed to load wallets and transactions.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    if (searchTerm) {
      filtered = filtered.filter(transaction => 
        transaction.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.fromUserId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.toUserId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (transaction.description && transaction.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        transaction.reference?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (transactionTypeFilter !== "all") {
      filtered = filtered.filter(transaction => transaction.type === transactionTypeFilter);
    }

    // Sort by date, most recent first
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setFilteredTransactions(filtered);
  };

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'top_up': 
      case 'refund': 
      case 'commission': 
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'withdrawal': 
      case 'order_payment': 
        return <Minus className="w-4 h-4 text-red-600" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'top_up': 
      case 'refund': 
      case 'commission': 
        return 'text-green-600';
      case 'withdrawal': 
      case 'order_payment': 
        return 'text-red-600';
      default: return 'text-muted-foreground';
    }
  };

  const getTransactionStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'completed': return 'default';
      case 'pending': return 'secondary';
      case 'failed': return 'destructive';
      case 'cancelled': return 'destructive';
      case 'processing': return 'secondary';
      default: return 'secondary';
    }
  };

  const getWalletTypeColor = (type: WalletType['walletType']) => {
    switch (type) {
      case 'platform': return 'default';
      case 'merchant': return 'secondary';
      case 'customer': return 'outline';
      default: return 'secondary';
    }
  };

  // Calculate statistics
  const totalWalletsBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  const totalTransactions = transactions.length;
  const totalIncoming = transactions.filter(t => ['top_up', 'refund', 'commission'].includes(t.type)).reduce((sum, t) => sum + t.amount, 0);
  const totalOutgoing = transactions.filter(t => ['withdrawal', 'order_payment'].includes(t.type)).reduce((sum, t) => sum + t.amount, 0);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Platform Wallet</p>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(platformWallet?.balance || 0)}
                </div>
              </div>
              <Wallet className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total User Wallets</p>
                <div className="text-2xl font-bold">
                  {formatCurrency(totalWalletsBalance)}
                </div>
                <p className="text-xs text-muted-foreground">{wallets.length} wallets</p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Incoming</p>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalIncoming)}
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Outgoing</p>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(totalOutgoing)}
                </div>
              </div>
              <TrendingDown className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Wallets and Transactions Tabs */}
      <Tabs defaultValue="wallets" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="wallets">Wallets ({wallets.length})</TabsTrigger>
          <TabsTrigger value="transactions">Transactions ({totalTransactions})</TabsTrigger>
        </TabsList>

        <TabsContent value="wallets">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                Wallet Management
              </CardTitle>
              <CardDescription>
                View and manage all platform wallet balances and activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              {wallets.length === 0 ? (
                <div className="text-center py-8">
                  <Wallet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No wallets found.</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {wallets.map((wallet, index) => (
                    <div 
                      key={wallet.id} 
                      className={`p-4 border-b last:border-b-0 hover:bg-accent/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-medium">Wallet ID: {wallet.id}</p>
                            <Badge variant={getWalletTypeColor(wallet.walletType) as any}>
                              {wallet.walletType}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>Balance: <span className="font-medium text-foreground">{formatCurrency(wallet.balance)}</span></span>
                            <span>•</span>
                            <span>Currency: {wallet.currency}</span>
                            <span>•</span>
                            <span>Created: {new Date(wallet.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedWallet(wallet)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-lg">
                            <DialogHeader>
                              <DialogTitle>Wallet Details</DialogTitle>
                              <DialogDescription>
                                Complete wallet information for {wallet.id}
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4">
                              <div className="bg-muted p-4 rounded-lg">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <p className="text-muted-foreground">Wallet ID</p>
                                    <p className="font-mono">{wallet.id}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Type</p>
                                    <Badge variant={getWalletTypeColor(wallet.walletType) as any}>
                                      {wallet.walletType}
                                    </Badge>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Balance</p>
                                    <p className="font-medium text-lg">{formatCurrency(wallet.balance)}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Currency</p>
                                    <p>{wallet.currency}</p>
                                  </div>
                                  {wallet.pendingSettlement && (
                                    <>
                                      <div>
                                        <p className="text-muted-foreground">Pending Settlement</p>
                                        <p className="font-medium">{formatCurrency(wallet.pendingSettlement)}</p>
                                      </div>
                                    </>
                                  )}
                                  {wallet.totalCommissionEarned && (
                                    <>
                                      <div>
                                        <p className="text-muted-foreground">Total Commission</p>
                                        <p className="font-medium">{formatCurrency(wallet.totalCommissionEarned)}</p>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div>
                                <p className="text-sm text-muted-foreground mb-2">Recent Transactions</p>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                  {transactions
                                    .filter(t => t.fromWalletId === wallet.id || t.toWalletId === wallet.id)
                                    .slice(0, 5)
                                    .map(transaction => (
                                      <div key={transaction.id} className="flex items-center justify-between p-2 bg-muted rounded">
                                        <div className="flex items-center gap-2">
                                          {getTransactionIcon(transaction.type)}
                                          <span className="text-sm">{transaction.description || transaction.type}</span>
                                        </div>
                                        <span className={`text-sm font-medium ${getTransactionColor(transaction.type)}`}>
                                          {formatCurrency(transaction.amount)}
                                        </span>
                                      </div>
                                    ))}
                                  {transactions.filter(t => t.fromWalletId === wallet.id || t.toWalletId === wallet.id).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">No transactions found</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Transaction Management
              </CardTitle>
              <CardDescription>
                View and monitor all platform transactions
              </CardDescription>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search by transaction ID, wallet ID, reference, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={transactionTypeFilter} onValueChange={setTransactionTypeFilter}>
                  <SelectTrigger 
                    className="w-48"
                    style={{ backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' }}
                  >
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="P2P">P2P Transfer</SelectItem>
                    <SelectItem value="order_payment">Order Payment</SelectItem>
                    <SelectItem value="refund">Refund</SelectItem>
                    <SelectItem value="commission">Commission</SelectItem>
                    <SelectItem value="top_up">Top Up</SelectItem>
                    <SelectItem value="withdrawal">Withdrawal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No transactions found matching your criteria.</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {filteredTransactions.map((transaction, index) => (
                    <div 
                      key={transaction.id} 
                      className={`p-4 border-b last:border-b-0 hover:bg-accent/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            {getTransactionIcon(transaction.type)}
                            <p className="font-medium">{transaction.description || transaction.type}</p>
                            <Badge variant={getTransactionStatusColor(transaction.status) as any}>
                              {transaction.status}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>Type: {transaction.type}</span>
                            <span>•</span>
                            <span>{new Date(transaction.createdAt).toLocaleString()}</span>
                            {transaction.reference && (
                              <>
                                <span>•</span>
                                <span>Ref: {transaction.reference}</span>
                              </>
                            )}
                            {(transaction.fromUserId || transaction.toUserId) && (
                              <>
                                <span>•</span>
                                <span>
                                  From: {transaction.fromUserId || 'N/A'} → To: {transaction.toUserId || 'N/A'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          <p className={`text-lg font-bold ${getTransactionColor(transaction.type)}`}>
                            {formatCurrency(transaction.amount)}
                          </p>
                          {transaction.fee > 0 && (
                            <p className="text-sm text-muted-foreground">
                              Fee: {formatCurrency(transaction.fee)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}