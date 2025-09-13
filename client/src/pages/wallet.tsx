import { ArrowLeft, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import WalletDashboard from "@/components/wallet/wallet-dashboard";

export default function WalletPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/profile">
          <Button variant="ghost" size="sm" data-testid="button-back-profile">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Profile
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2" data-testid="heading-wallet">
            <Wallet className="w-8 h-8" />
            My Wallet
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your funds, send money, and view transaction history
          </p>
        </div>
      </div>

      <WalletDashboard />
    </div>
  );
}