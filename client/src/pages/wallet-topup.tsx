import { useState, useEffect } from 'react';
import { ArrowLeft, Wallet, CreditCard, Plus, AlertCircle, CheckCircle } from 'lucide-react';
import { Link } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { loadPaystackScript, initializeWalletTopUp, verifyWalletTopUpPayment, validateTopUpAmount, formatAmount } from '@/lib/paystack-utils';
import { getWallet } from '@/lib/firestore-wallets';
import type { Wallet as WalletType } from '@shared/schema';

export default function WalletTopUpPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [wallet, setWallet] = useState<WalletType | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(true);
  const [paystackLoaded, setPaystackLoaded] = useState(false);

  // Quick amount buttons
  const quickAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

  // Load wallet data
  useEffect(() => {
    const fetchWallet = async () => {
      if (!user) return;
      
      try {
        setWalletLoading(true);
        const userWallet = await getWallet(user.uid);
        setWallet(userWallet);
      } catch (error) {
        console.error('❌ Error loading wallet:', error);
        toast({
          title: "Error loading wallet",
          description: "Could not load your wallet information. Please try again.",
          variant: "destructive",
        });
      } finally {
        setWalletLoading(false);
      }
    };

    if (user && !authLoading) {
      fetchWallet();
    }
  }, [user, authLoading, toast]);

  // Load Paystack script
  useEffect(() => {
    const initPaystack = async () => {
      try {
        await loadPaystackScript();
        setPaystackLoaded(true);
      } catch (error) {
        console.error('❌ Failed to load Paystack:', error);
        toast({
          title: "Payment system unavailable",
          description: "Could not load payment system. Please refresh the page.",
          variant: "destructive",
        });
      }
    };

    initPaystack();
  }, [toast]);

  // Handle form submission
  const handleTopUp = async () => {
    if (!user || !paystackLoaded) {
      toast({
        title: "Cannot process payment",
        description: "Please wait for the payment system to load.",
        variant: "destructive",
      });
      return;
    }

    const numAmount = parseFloat(amount);
    
    // Validate amount
    const validation = validateTopUpAmount(numAmount);
    if (!validation.valid) {
      toast({
        title: "Invalid amount",
        description: validation.error,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Initialize Paystack payment
      initializeWalletTopUp(
        user,
        numAmount,
        // Success callback
        async (response) => {
          console.log('🎉 Payment initiated successfully:', response);
          
          // Get Firebase auth token for authentication
          const authToken = await user.getIdToken();
          
          // Verify payment with backend
          const verification = await verifyWalletTopUpPayment(response.reference, authToken);
          
          if (verification.success) {
            toast({
              title: "Top-up successful!",
              description: `₦${numAmount.toLocaleString()} has been added to your wallet.`,
            });
            
            // Update wallet display
            if (wallet) {
              setWallet({
                ...wallet,
                balance: verification.newBalance || wallet.balance + (numAmount * 100),
                lastUpdated: new Date().toISOString(),
              });
            }
            
            // Clear form
            setAmount('');
          } else {
            toast({
              title: "Top-up failed",
              description: verification.error || "Could not process your payment. Please contact support.",
              variant: "destructive",
            });
          }
          
          setIsLoading(false);
        },
        // Close callback
        () => {
          console.log('💳 Payment popup closed');
          setIsLoading(false);
        }
      );
    } catch (error) {
      console.error('❌ Error initiating payment:', error);
      toast({
        title: "Payment error",
        description: error instanceof Error ? error.message : "Could not start payment process.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  // Loading states
  if (authLoading || walletLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Wallet className="h-6 w-6" />
                  <div>
                    <CardTitle>Loading Wallet...</CardTitle>
                    <CardDescription>Please wait while we load your wallet information.</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Authentication Required</CardTitle>
                <CardDescription>Please log in to access your wallet.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full" data-testid="button-login">
                  <Link href="/login">Log In</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild data-testid="button-back">
              <Link href="/wallet">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Top Up Wallet</h1>
              <p className="text-muted-foreground">Add money to your VainSmart wallet</p>
            </div>
          </div>

          {/* Current Balance Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Wallet className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                  <p className="text-2xl font-bold" data-testid="text-current-balance">
                    {wallet ? formatAmount(wallet.balance) : '₦0.00'}
                  </p>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Payment System Status */}
          {!paystackLoaded && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Loading payment system... Please wait before making a top-up.
              </AlertDescription>
            </Alert>
          )}

          {/* Top-up Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Top Up Amount
              </CardTitle>
              <CardDescription>
                Enter the amount you want to add to your wallet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Amount Input */}
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₦)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8"
                    min="100"
                    max="1000000"
                    step="1"
                    disabled={isLoading || !paystackLoaded}
                    data-testid="input-amount"
                  />
                </div>
              </div>

              {/* Quick Amount Buttons */}
              <div>
                <Label className="text-sm font-medium">Quick amounts</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {quickAmounts.map((quickAmount) => (
                    <Button
                      key={quickAmount}
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(quickAmount.toString())}
                      disabled={isLoading || !paystackLoaded}
                      data-testid={`button-quick-amount-${quickAmount}`}
                    >
                      ₦{quickAmount.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Summary */}
              {amount && parseFloat(amount) >= 100 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Top-up amount:</span>
                    <span className="font-medium" data-testid="text-topup-amount">
                      ₦{parseFloat(amount).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>New balance will be:</span>
                    <span className="font-medium text-primary" data-testid="text-new-balance">
                      {wallet ? formatAmount(wallet.balance + (parseFloat(amount) * 100)) : '₦0.00'}
                    </span>
                  </div>
                </div>
              )}

              {/* Pay Button */}
              <Button
                onClick={handleTopUp}
                disabled={
                  !amount || 
                  parseFloat(amount) < 100 || 
                  parseFloat(amount) > 1000000 || 
                  isLoading || 
                  !paystackLoaded
                }
                className="w-full"
                data-testid="button-pay-with-paystack"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Pay with Paystack
                  </>
                )}
              </Button>

              {/* Payment Info */}
              <div className="text-xs text-muted-foreground space-y-1">
                <p className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  Secure payment powered by Paystack
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  Instant wallet credit after successful payment
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  Minimum: ₦100, Maximum: ₦1,000,000
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>• Top-ups are processed instantly after successful payment</p>
              <p>• You can use your wallet balance to pay for orders</p>
              <p>• All transactions are secure and encrypted</p>
              <p>• Contact support if you experience any issues</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}