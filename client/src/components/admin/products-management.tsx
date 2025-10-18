import { useState, useEffect } from "react";
import { Package, Trash2, AlertTriangle, RefreshCw, Plus, Eye, Edit } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getAllProductsAdmin, identifyDummyProducts, removeDummyProducts, removeAllProducts } from "@/lib/firestore-products";
import type { Product } from "@shared/schema";

export default function ProductsManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [dummyProducts, setDummyProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [cleanupDialog, setCleanupDialog] = useState(false);
  const [isNuking, setIsNuking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadProducts();
    identifyDummies();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const allProducts = await getAllProductsAdmin();
      setProducts(allProducts);
      console.log("📦 Loaded products:", allProducts.length);
    } catch (error) {
      console.error("Error loading products:", error);
      toast({
        title: "Error",
        description: "Failed to load products.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const identifyDummies = async () => {
    setIsIdentifying(true);
    try {
      const dummies = await identifyDummyProducts();
      setDummyProducts(dummies);
      console.log("🔍 Identified dummy products:", dummies.length);
    } catch (error) {
      console.error("Error identifying dummy products:", error);
      toast({
        title: "Error",
        description: "Failed to identify dummy products.",
        variant: "destructive",
      });
    } finally {
      setIsIdentifying(false);
    }
  };

  const handleCleanupDummies = async () => {
    if (dummyProducts.length === 0) {
      toast({
        title: "No Action Needed",
        description: "No dummy products found to clean up.",
      });
      return;
    }

    setIsCleaningUp(true);
    try {
      const result = await removeDummyProducts();
      
      toast({
        title: "Cleanup Complete",
        description: `Successfully removed ${result.removed} dummy products.`,
      });
      
      if (result.errors.length > 0) {
        console.warn("Cleanup errors:", result.errors);
        toast({
          title: "Partial Success",
          description: `${result.errors.length} errors occurred during cleanup.`,
          variant: "destructive",
        });
      }

      // Refresh the data
      await loadProducts();
      await identifyDummies();
      setCleanupDialog(false);
    } catch (error) {
      console.error("Error during cleanup:", error);
      toast({
        title: "Cleanup Failed",
        description: "Failed to remove dummy products.",
        variant: "destructive",
      });
    } finally {
      setIsCleaningUp(false);
    }
  };

  const handleNukeAllProducts = async () => {
    console.log("🚨 NUCLEAR OPTION: Removing ALL products!");
    setIsNuking(true);
    
    try {
      const result = await removeAllProducts();
      
      toast({
        title: "🚨 NUCLEAR CLEANUP COMPLETE",
        description: `Permanently deleted ${result.removed} products from database.`,
      });
      
      if (result.errors.length > 0) {
        console.warn("Nuclear cleanup errors:", result.errors);
        toast({
          title: "Partial Nuclear Success",
          description: `${result.errors.length} errors occurred during nuclear cleanup.`,
          variant: "destructive",
        });
      }

      // Refresh the data - should now show empty
      await loadProducts();
      await identifyDummies();
    } catch (error) {
      console.error("Error during nuclear cleanup:", error);
      toast({
        title: "Nuclear Cleanup Failed",
        description: "Failed to remove all products.",
        variant: "destructive",
      });
    } finally {
      setIsNuking(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.categoryName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isDummyProduct = (product: Product) => {
    return dummyProducts.some(dummy => dummy.id === product.id);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'draft': return 'secondary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Product Management
          </CardTitle>
          <CardDescription>
            Manage all products on the platform and clean up dummy/placeholder data
          </CardDescription>

          {/* Alert for dummy products */}
          {dummyProducts.length > 0 && (
            <Alert className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertTitle className="text-orange-800">Dummy Products Detected</AlertTitle>
              <AlertDescription className="text-orange-700">
                Found {dummyProducts.length} placeholder/dummy products that should be removed for a clean marketplace.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search products by name, description, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-products"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => { loadProducts(); identifyDummies(); }}
                disabled={isLoading || isIdentifying}
                data-testid="button-refresh-products"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${(isLoading || isIdentifying) ? 'animate-spin' : ''}`} />
                Refresh
              </Button>

              <Button 
                variant="destructive"
                onClick={handleNukeAllProducts}
                disabled={isNuking || products.length === 0}
                data-testid="button-nuke-all-products"
                className="bg-red-600 hover:bg-red-700"
              >
                {isNuking ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    NUKING ALL PRODUCTS...
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    🚨 NUKE ALL ({products.length}) PRODUCTS
                  </>
                )}
              </Button>

              {dummyProducts.length > 0 && (
                <Dialog open={cleanupDialog} onOpenChange={setCleanupDialog}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline"
                      data-testid="button-cleanup-dummies"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clean Up Dummies ({dummyProducts.length})
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm Dummy Product Cleanup</DialogTitle>
                      <DialogDescription>
                        This will permanently delete {dummyProducts.length} dummy/placeholder products from your database. 
                        This action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="max-h-48 overflow-y-auto border rounded-md p-3 space-y-2">
                      {dummyProducts.slice(0, 10).map((product) => (
                        <div key={product.id} className="text-sm p-2 bg-red-50 border border-red-200 rounded">
                          <div className="font-medium">{product.name}</div>
                          <div className="text-muted-foreground text-xs">
                            ID: {product.id} • Category: {product.categoryName}
                          </div>
                        </div>
                      ))}
                      {dummyProducts.length > 10 && (
                        <div className="text-sm text-muted-foreground text-center py-2">
                          ... and {dummyProducts.length - 10} more products
                        </div>
                      )}
                    </div>

                    <DialogFooter>
                      <Button 
                        variant="outline" 
                        onClick={() => setCleanupDialog(false)}
                        disabled={isCleaningUp}
                      >
                        Cancel
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={handleCleanupDummies}
                        disabled={isCleaningUp}
                        data-testid="button-confirm-cleanup"
                      >
                        {isCleaningUp ? (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Cleaning Up...
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete {dummyProducts.length} Products
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? 'No products found matching your search.' : 'No products found. Add your first real product to get started.'}
            </div>
          ) : (
            <div className="space-y-0">
              {filteredProducts.map((product, index) => (
                <div 
                  key={product.id}
                  className={`p-4 border-b last:border-b-0 hover:bg-accent/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium">{product.name}</h4>
                        <Badge className="bg-blue-600 text-white">
                          {product.status}
                        </Badge>
                        {isDummyProduct(product) && (
                          <Badge className="bg-blue-600 text-white text-xs">
                            DUMMY
                          </Badge>
                        )}
                        {product.isFeatured && (
                          <Badge className="bg-blue-600 text-white text-xs">
                            FEATURED
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                        {product.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{formatPrice(product.price)}</span>
                        <span>•</span>
                        <span>{product.categoryName}</span>
                        <span>•</span>
                        <span>Stock: {product.stock}</span>
                        <span>•</span>
                        <span>Merchant: {product.merchantId}</span>
                        <span>•</span>
                        <span>{new Date(product.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      {isDummyProduct(product) && (
                        <div className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded max-w-fit">
                          This product has placeholder content and should be removed
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button size="sm" className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700" data-testid={`button-view-${product.id}`}>
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700" data-testid={`button-edit-${product.id}`}>
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Summary Statistics */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{products.length}</div>
                <div className="text-sm text-muted-foreground">Total Products</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{products.filter(p => p.status === 'active' && !isDummyProduct(p)).length}</div>
                <div className="text-sm text-muted-foreground">Real Active</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">{dummyProducts.length}</div>
                <div className="text-sm text-muted-foreground">Dummy Products</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">{products.filter(p => p.isFeatured && !isDummyProduct(p)).length}</div>
                <div className="text-sm text-muted-foreground">Real Featured</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}