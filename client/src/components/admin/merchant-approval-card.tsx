import { useState } from "react";
import { Check, X, Building, User, CreditCard, ExternalLink, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { approveMerchant, rejectMerchant } from "@/lib/firestore";
import { useAuth } from "@/hooks/use-auth";
import type { Merchant } from "@shared/schema";

interface MerchantApprovalCardProps {
  merchant: Merchant & { uid: string };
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
      await approveMerchant(merchant.uid, user.uid);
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
      await rejectMerchant(merchant.uid, reason);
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
          <Badge variant={merchant.businessType === "Individual" ? "secondary" : "outline"}>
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
              <span className="ml-2">
                {merchant.governmentId && typeof merchant.governmentId === 'object' 
                  ? `${merchant.governmentId.idType} - ${merchant.governmentId.idNumber}`
                  : merchant.governmentId || "Not provided"
                }
              </span>
            </div>
            {merchant.cacNumber && (
              <div className="text-sm">
                <span className="font-medium">CAC Number:</span>
                <span className="ml-2">{merchant.cacNumber}</span>
              </div>
            )}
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
            </div>
          ) : (
            <div className="text-sm text-muted-foreground ml-6">
              Bank account details not provided
            </div>
          )}
        </div>

        {/* Verification Actions */}
        <div className="space-y-2 pt-4">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Verification
          </h4>
          <div className="flex gap-2 flex-wrap">
            {merchant.governmentId && typeof merchant.governmentId === 'object' && (
              <Button
                onClick={() => {
                  let url = "";
                  switch (merchant.governmentId.idType) {
                    case "NIN":
                      url = "https://nimc.gov.ng";
                      break;
                    case "Driver's License":
                      url = "https://www.nigeriadriverslicence.org/dlnVerification.aspx";
                      break;
                    case "International Passport":
                      url = "https://portal.immigration.gov.ng";
                      break;
                  }
                  window.open(url, "_blank");
                }}
                size="sm"
                className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                data-testid={`button-verify-id-${merchant.uid}`}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Verify ID
              </Button>
            )}
            
            {merchant.businessType === "Organization" && merchant.cacNumber && (
              <Button
                onClick={() => {
                  window.open("https://search.cac.gov.ng", "_blank");
                }}
                size="sm"
                className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                data-testid={`button-verify-cac-${merchant.uid}`}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Verify CAC
              </Button>
            )}
          </div>
        </div>

        {/* Approval Actions */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleApprove}
            disabled={isLoading}
            className="flex-1 !bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
            data-testid={`button-approve-${merchant.uid}`}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
            ) : (
              <Check className="w-4 h-4 mr-2" />
            )}
            Approve Merchant
          </Button>
          <Button
            onClick={handleReject}
            disabled={isLoading}
            className="flex-1 !bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
            data-testid={`button-reject-${merchant.uid}`}
          >
            <X className="w-4 h-4 mr-2" />
            Reject Merchant
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}