import { useState } from "react";
import { Check, X, Building, User, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { approveMerchant, rejectMerchant } from "@/lib/firestore";
import { useAuth } from "@/hooks/use-auth";
import type { Merchant } from "@shared/schema";

interface MerchantApprovalCardProps {
  merchant: Merchant;
  onUpdate: () => void;
}

export default function MerchantApprovalCard({ merchant, onUpdate }: MerchantApprovalCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleApprove = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      await approveMerchant(merchant.id, user.uid);
      toast({
        title: "Merchant approved",
        description: `${merchant.businessName} has been approved as a merchant.`,
        variant: "default",
      });
      onUpdate();
    } catch (error) {
      console.error("Error approving merchant:", error);
      toast({
        title: "Approval failed",
        description: "There was an error approving the merchant. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    if (!user) return;
    
    const reason = prompt("Please provide a reason for rejection:");
    if (!reason) return;
    
    setIsLoading(true);
    try {
      await rejectMerchant(merchant.id, reason);
      toast({
        title: "Merchant rejected",
        description: `${merchant.businessName} application has been rejected.`,
        variant: "default",
      });
      onUpdate();
    } catch (error) {
      console.error("Error rejecting merchant:", error);
      toast({
        title: "Rejection failed",
        description: "There was an error rejecting the merchant. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5 text-primary" />
            {merchant.businessName}
          </CardTitle>
          <Badge variant={merchant.businessType === "individual" ? "secondary" : "outline"}>
            {merchant.businessType}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Contact Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Contact:</span>
              <span>{merchant.contactFirstName} {merchant.contactLastName}</span>
            </div>
            <div className="text-sm">
              <span className="font-medium">Email:</span>
              <span className="ml-2">{merchant.email}</span>
            </div>
            <div className="text-sm">
              <span className="font-medium">Phone:</span>
              <span className="ml-2">{merchant.phone}</span>
            </div>
            <div className="text-sm">
              <span className="font-medium">Government ID:</span>
              <span className="ml-2">{merchant.governmentId}</span>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground">
            <div>Applied: {new Date(merchant.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        {/* Bank Account Details */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CreditCard className="w-4 h-4 text-muted-foreground" />
            Bank Account Details
          </div>
          {merchant.bankAccountDetails ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground ml-6">
              <div>Bank: {merchant.bankAccountDetails.bankName || "Not provided"}</div>
              <div>Account: {merchant.bankAccountDetails.accountNumber || "Not provided"}</div>
              <div>Name: {merchant.bankAccountDetails.accountName || "Not provided"}</div>
              {merchant.bankAccountDetails.routingNumber && (
                <div>Routing: {merchant.bankAccountDetails.routingNumber}</div>
              )}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground ml-6">
              Bank account details not provided
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleApprove}
            disabled={isLoading}
            className="flex-1"
            data-testid={`button-approve-${merchant.id}`}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
            ) : (
              <Check className="w-4 h-4 mr-2" />
            )}
            Approve
          </Button>
          <Button
            onClick={handleReject}
            disabled={isLoading}
            variant="destructive"
            className="flex-1"
            data-testid={`button-reject-${merchant.id}`}
          >
            <X className="w-4 h-4 mr-2" />
            Reject
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}