// Import React hooks for state management
import { useState } from "react";
// Import lucide icons for UI elements
import { Store, Building, Eye, Ban, Clock, CheckCircle, XCircle, Package, DollarSign } from "lucide-react";
// Import UI components from shadcn/ui library
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
// Import toast hook for displaying notifications
import { useToast } from "@/hooks/use-toast";
// Import Firestore functions for merchant management operations
import { suspendMerchant, reactivateMerchant } from "@/lib/firestore";
// Import function to fetch merchant's products
import { getProductsByMerchant } from "@/lib/firestore-products";
// Import merchant approval card component
import MerchantApprovalCard from "@/components/admin/merchant-approval-card";
// Import TypeScript type definitions
import type { Merchant, Product } from "@shared/schema";

// TypeScript interface defining the props for MerchantsManagement component
interface MerchantsManagementProps {
  merchants: (Merchant & { uid: string })[]; // Array of all merchants (approved, rejected, suspended)
  pendingMerchants: (Merchant & { uid: string })[]; // Array of merchants awaiting approval
  onUpdate: () => void; // Callback function to refresh data after changes
  currentAdminUid: string; // UID of the currently logged-in admin
}

// Main component for admin merchant management
export default function MerchantsManagement({ 
  merchants, 
  pendingMerchants, 
  onUpdate, 
  currentAdminUid 
}: MerchantsManagementProps) {
  // State: Currently selected merchant for viewing details or actions
  const [selectedMerchant, setSelectedMerchant] = useState<(Merchant & { uid: string }) | null>(null);
  // State: List of products belonging to the selected merchant
  const [merchantProducts, setMerchantProducts] = useState<Product[]>([]);
  // State: Reason provided when suspending a merchant
  const [suspensionReason, setSuspensionReason] = useState("");
  // State: Loading indicator for suspend/reactivate operations
  const [isLoading, setIsLoading] = useState(false);
  // State: Loading indicator for fetching merchant products
  const [loadingProducts, setLoadingProducts] = useState(false);
  // State: Controls visibility of merchant details dialog
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  // Get toast notification function
  const { toast } = useToast();

  // Computed Values: Filter merchants by approval status
  const approvedMerchants = merchants.filter(m => m.approved); // Merchants approved and active
  const rejectedMerchants = merchants.filter(m => m.approved === false && m.rejectionReason); // Merchants rejected with reason
  const suspendedMerchants = merchants.filter(m => m.status === "suspended"); // Merchants currently suspended

  // Event Handler: Suspend a merchant account with a reason
  const handleSuspendMerchant = async (merchant: Merchant & { uid: string }) => {
    // Validation: Suspension reason is required
    if (!suspensionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for suspension.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Call Firestore function to suspend merchant
      await suspendMerchant(merchant.uid, currentAdminUid, suspensionReason);
      toast({
        title: "Merchant suspended",
        description: `${merchant.businessName} has been suspended.`,
      });
      // Reset form state
      setSuspensionReason("");
      setSelectedMerchant(null);
      // Trigger parent component refresh
      onUpdate();
    } catch (error) {
      console.error("Error suspending merchant:", error);
      toast({
        title: "Error",
        description: "Failed to suspend merchant. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Event Handler: Reactivate a suspended merchant account
  const handleReactivateMerchant = async (merchant: Merchant & { uid: string }) => {
    setIsLoading(true);
    try {
      // Call Firestore function to reactivate merchant
      await reactivateMerchant(merchant.uid, currentAdminUid);
      toast({
        title: "Merchant reactivated",
        description: `${merchant.businessName} has been reactivated.`,
      });
      setSelectedMerchant(null);
      // Trigger parent component refresh
      onUpdate();
    } catch (error) {
      console.error("Error reactivating merchant:", error);
      toast({
        title: "Error",
        description: "Failed to reactivate merchant. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper Function: Load all products for a specific merchant
  const loadMerchantProducts = async (merchantId: string) => {
    setLoadingProducts(true);
    try {
      // Fetch products from Firestore for the merchant
      const products = await getProductsByMerchant(merchantId);
      setMerchantProducts(products);
    } catch (error) {
      console.error("Error loading merchant products:", error);
      toast({
        title: "Error",
        description: "Failed to load merchant products.",
        variant: "destructive",
      });
    } finally {
      setLoadingProducts(false);
    }
  };

  const MerchantCard = ({ merchant, showApprovalActions = false }: { 
    merchant: Merchant & { uid: string }, 
    showApprovalActions?: boolean 
  }) => (
    <Card className="hover-elevate">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Building className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium">{merchant.businessName}</h3>
              <p className="text-sm text-muted-foreground">{merchant.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={merchant.businessType === "Individual" ? "secondary" : "outline"}>
              {merchant.businessType}
            </Badge>
            {merchant.approved ? (
              <Badge variant="default" className="bg-green-500">
                <CheckCircle className="w-3 h-3 mr-1" />
                Approved
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Clock className="w-3 h-3 mr-1" />
                Pending
              </Badge>
            )}
            {merchant.status === "suspended" && (
              <Badge variant="destructive">Suspended</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          <div>
            <span className="font-medium">Contact:</span> {merchant.contactFirstName} {merchant.contactLastName}
          </div>
          <div>
            <span className="font-medium">Phone:</span> {merchant.phone}
          </div>
          <div>
            <span className="font-medium">Applied:</span> {new Date(merchant.createdAt).toLocaleDateString()}
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Dialog open={detailsDialogOpen && selectedMerchant?.uid === merchant.uid} onOpenChange={(open) => {
            if (!open) {
              setDetailsDialogOpen(false);
              setSelectedMerchant(null);
              setMerchantProducts([]);
            }
          }}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  console.log("View Details clicked for merchant:", merchant.businessName);
                  setSelectedMerchant(merchant);
                  setDetailsDialogOpen(true);
                  if (merchant.approved) {
                    loadMerchantProducts(merchant.uid);
                  }
                }}
                data-testid={`button-view-merchant-${merchant.uid}`}
              >
                <Eye className="w-4 h-4 mr-1" />
                View Details
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-white dark:bg-gray-900 border border-border">
              <DialogHeader>
                <DialogTitle>Merchant Details</DialogTitle>
                <DialogDescription>
                  Comprehensive information for {merchant.businessName}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Business Information */}
                <div>
                  <h4 className="font-medium mb-2">Business Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="text-muted-foreground">Business Name</label>
                      <p>{merchant.businessName}</p>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Business Type</label>
                      <p>{merchant.businessType}</p>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Contact Person</label>
                      <p>{merchant.contactFirstName} {merchant.contactLastName}</p>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Email</label>
                      <p>{merchant.email}</p>
                    </div>
                  </div>
                </div>

                {/* Government ID */}
                <div>
                  <h4 className="font-medium mb-2">Government ID</h4>
                  <div className="text-sm">
                    {merchant.governmentId && typeof merchant.governmentId === 'object' ? (
                      <p>{merchant.governmentId.idType}: {merchant.governmentId.idNumber}</p>
                    ) : (
                      <p>{merchant.governmentId || "Not provided"}</p>
                    )}
                  </div>
                </div>

                {/* Bank Details */}
                {merchant.bankAccountDetails && (
                  <div>
                    <h4 className="font-medium mb-2">Bank Account</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <label className="text-muted-foreground">Bank</label>
                        <p>{merchant.bankAccountDetails.bankName}</p>
                      </div>
                      <div>
                        <label className="text-muted-foreground">Account Number</label>
                        <p>{merchant.bankAccountDetails.accountNumber}</p>
                      </div>
                      <div>
                        <label className="text-muted-foreground">Account Name</label>
                        <p>{merchant.bankAccountDetails.accountName}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Products (if approved merchant) */}
                {merchant.approved && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Products</h4>
                      <Badge variant="outline">
                        {merchantProducts.length} products
                      </Badge>
                    </div>
                    {loadingProducts ? (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {merchantProducts.map((product) => (
                          <div key={product.id} className="flex items-center justify-between p-2 border rounded text-sm">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-muted-foreground">₦{product.price}</p>
                            </div>
                            <Badge variant={product.isFeatured ? "default" : "secondary"}>
                              {product.isFeatured ? "Featured" : "Regular"}
                            </Badge>
                          </div>
                        ))}
                        {merchantProducts.length === 0 && (
                          <p className="text-muted-foreground text-center py-4">No products added yet</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Dialog Footer with Close Button */}
              <div className="flex justify-end pt-4 border-t">
                <DialogClose asChild>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSelectedMerchant(null);
                      setMerchantProducts([]);
                    }}
                    data-testid={`button-close-merchant-details-${merchant.uid}`}
                  >
                    Close
                  </Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>

          {merchant.approved && (merchant as any).status !== "suspended" && (
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600"
                  data-testid={`button-suspend-merchant-${merchant.uid}`}
                >
                  <Ban className="w-4 h-4 mr-1" />
                  Suspend
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Suspend Merchant</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to suspend {merchant.businessName}? This will prevent them from managing their products and processing orders.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Reason for suspension</label>
                    <Textarea
                      placeholder="Enter the reason for suspending this merchant..."
                      value={suspensionReason}
                      onChange={(e) => setSuspensionReason(e.target.value)}
                      data-testid="textarea-merchant-suspension-reason"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedMerchant(null);
                        setSuspensionReason("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => handleSuspendMerchant(merchant)}
                      disabled={isLoading}
                      variant="destructive"
                      data-testid="button-confirm-suspend-merchant"
                    >
                      {isLoading ? "Suspending..." : "Suspend Merchant"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Merchants Management</h2>
        <p className="text-muted-foreground">Manage merchant applications and active merchants</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Merchants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{merchants.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{pendingMerchants.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approvedMerchants.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Suspended</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{suspendedMerchants.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Pending ({pendingMerchants.length})
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Approved ({approvedMerchants.length})
          </TabsTrigger>
          <TabsTrigger value="suspended" className="flex items-center gap-2">
            <Ban className="w-4 h-4" />
            Suspended ({suspendedMerchants.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="flex items-center gap-2">
            <Store className="w-4 h-4" />
            All Merchants ({merchants.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingMerchants.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No pending merchant applications at this time.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pendingMerchants.map((merchant) => (
                <MerchantApprovalCard
                  key={merchant.uid}
                  merchant={merchant}
                  onUpdate={onUpdate}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {approvedMerchants.map((merchant) => (
              <MerchantCard key={merchant.uid} merchant={merchant} />
            ))}
          </div>
          {approvedMerchants.length === 0 && (
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No approved merchants yet.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="suspended" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {suspendedMerchants.map((merchant) => (
              <Card key={merchant.uid} className="hover-elevate">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                        <Ban className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">{merchant.businessName}</h3>
                        <p className="text-sm text-muted-foreground">{merchant.email}</p>
                      </div>
                    </div>
                    <Badge variant="destructive">Suspended</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Reason:</span> {merchant.suspensionReason || "No reason provided"}
                    </div>
                    <div>
                      <span className="font-medium">Suspended:</span> {merchant.suspendedAt ? new Date(merchant.suspendedAt).toLocaleDateString() : "Unknown"}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                      onClick={() => handleReactivateMerchant(merchant)}
                      disabled={isLoading}
                      data-testid={`button-reactivate-merchant-${merchant.uid}`}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Reactivate
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedMerchant(merchant)}
                          data-testid={`button-view-suspended-merchant-${merchant.uid}`}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Suspended Merchant Details</DialogTitle>
                          <DialogDescription>
                            Information for suspended merchant {merchant.businessName}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                            <h4 className="font-medium text-red-800 dark:text-red-400 mb-2">Suspension Details</h4>
                            <p className="text-sm text-red-700 dark:text-red-300">
                              <strong>Reason:</strong> {merchant.suspensionReason || "No reason provided"}
                            </p>
                            <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                              <strong>Date:</strong> {merchant.suspendedAt ? new Date(merchant.suspendedAt).toLocaleDateString() : "Unknown"}
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {suspendedMerchants.length === 0 && (
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  <Ban className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No suspended merchants.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {merchants.map((merchant) => (
              <MerchantCard key={merchant.uid} merchant={merchant} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}