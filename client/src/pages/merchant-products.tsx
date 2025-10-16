import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Plus, Package, Search, Filter, Edit, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getMerchantByUid } from "@/lib/firestore";
import { getProductsByMerchant, deleteProduct, getDeletedProductsByMerchant, restoreProduct } from "@/lib/firestore-products";
import type { Merchant, Product } from "@shared/schema";

export default function MerchantProducts() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [deletedProducts, setDeletedProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    } else if (!loading && userProfile?.role !== "merchant") {
      toast({
        title: "Access denied",
        description: "You need to be an approved merchant to access this page.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [loading, user, userProfile, navigate, toast]);

  useEffect(() => {
    if (user && userProfile?.role === "merchant") {
      loadMerchant();
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (merchant) {
      loadProducts();
    }
  }, [merchant]);

  const loadMerchant = async () => {
    if (!user) return;
    
    try {
      const merchantData = await getMerchantByUid(user.uid);
      setMerchant(merchantData);
    } catch (error) {
      console.error("Error loading merchant data:", error);
      toast({
        title: "Error loading data",
        description: "There was an error loading your merchant information.",
        variant: "destructive",
      });
    }
  };

  const loadProducts = async () => {
    if (!merchant || !user) return;
    
    setIsLoading(true);
    try {
      // Use auth.uid as merchantId
      const merchantProducts = await getProductsByMerchant(user.uid);
      setProducts(merchantProducts);
      
      // Also load deleted products
      const deletedMerchantProducts = await getDeletedProductsByMerchant(user.uid);
      setDeletedProducts(deletedMerchantProducts);
    } catch (error) {
      console.error("Error loading products:", error);
      toast({
        title: "Error loading products",
        description: "There was an error loading your products.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProduct(productId);
      toast({
        title: "Product deleted",
        description: "Product has been successfully deleted.",
      });
      loadProducts(); // Refresh the list
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Delete failed",
        description: "There was an error deleting the product. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRestoreProduct = async (productId: string) => {
    try {
      await restoreProduct(productId);
      toast({
        title: "Product restored",
        description: "Product has been successfully restored to draft status.",
      });
      loadProducts(); // Refresh the list
    } catch (error) {
      console.error("Error restoring product:", error);
      toast({
        title: "Restore failed",
        description: "There was an error restoring the product. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredProducts = (showDeleted ? deletedProducts : products).filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || userProfile?.role !== "merchant" || !merchant) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">My Products</h1>
                <p className="text-muted-foreground">
                  Manage your product inventory and listings
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => navigate("/merchant/products/new")} data-testid="button-add-product" className="bg-blue-600 text-white hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
              <Button onClick={() => navigate("/merchant/dashboard")} className="bg-blue-600 text-white hover:bg-blue-700">
                Back to Dashboard
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Search & Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-products"
                  />
                </div>
                <Button 
                  size="sm"
                  onClick={() => setShowDeleted(!showDeleted)}
                  data-testid="button-toggle-deleted"
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  {showDeleted ? "Show Active" : "Show Deleted"} 
                  {deletedProducts.length > 0 && (
                    <Badge variant={showDeleted ? "secondary" : "destructive"} className="ml-2">
                      {deletedProducts.length}
                    </Badge>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No products found</h3>
                  <p className="text-muted-foreground mb-6">
                    {searchTerm 
                      ? `No products match your search for "${searchTerm}"`
                      : "You haven't added any products yet. Start by adding your first product!"
                    }
                  </p>
                  {!searchTerm && (
                    <Button onClick={() => navigate("/merchant/products/new")} data-testid="button-add-first-product" className="bg-blue-600 text-white hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Product
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onEdit={() => navigate(`/merchant/products/${product.id}/edit`)}
                  onDelete={() => handleDeleteProduct(product.id)}
                  onRestore={showDeleted ? () => handleRestoreProduct(product.id) : undefined}
                  isDeleted={showDeleted}
                />
              ))}
            </div>
          )}

          {/* Summary Stats */}
          {products.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Products</p>
                      <p className="text-2xl font-bold">{products.length}</p>
                    </div>
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Published</p>
                      <p className="text-2xl font-bold text-green-600">{products.filter((p) => p.status === "published").length}</p>
                    </div>
                    <Eye className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending Approval</p>
                      <p className="text-2xl font-bold text-yellow-600">{products.filter((p) => p.status === "pending_approval").length}</p>
                    </div>
                    <Package className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Rejected/Suspended</p>
                      <p className="text-2xl font-bold text-red-600">
                        {products.filter((p) => p.status === "rejected" || p.status === "suspended").length}
                      </p>
                    </div>
                    <Package className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Product Card Component
interface ProductCardProps {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
  onRestore?: () => void;
  isDeleted?: boolean;
}

function ProductCard({ product, onEdit, onDelete, onRestore, isDeleted = false }: ProductCardProps) {

  return (
    <Card className="overflow-hidden">
      <div className="aspect-video relative">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <Package className="w-16 h-16 text-muted-foreground" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-2">
          {isDeleted ? (
            <Badge variant="destructive">
              Deleted
            </Badge>
          ) : (
            <>
              {product.status === "pending_approval" && (
                <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">
                  Pending Approval
                </Badge>
              )}
              {product.status === "published" && (
                <Badge className="bg-green-600 text-white hover:bg-green-700">
                  Published
                </Badge>
              )}
              {product.status === "rejected" && (
                <Badge variant="destructive">
                  Rejected
                </Badge>
              )}
              {product.status === "suspended" && (
                <Badge className="bg-orange-500 text-white hover:bg-orange-600">
                  Suspended
                </Badge>
              )}
              {product.status === "draft" && (
                <Badge variant="secondary">
                  Draft
                </Badge>
              )}
            </>
          )}
        </div>
      </div>
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg truncate">{product.name}</h3>
          <p className="text-muted-foreground text-sm line-clamp-2">{product.description}</p>
          
          {/* Show rejection/suspension reason */}
          {product.status === "rejected" && product.rejectionReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-2">
              <p className="text-xs font-semibold text-red-800">Rejection Reason:</p>
              <p className="text-xs text-red-700">{product.rejectionReason}</p>
            </div>
          )}
          {product.status === "suspended" && product.suspensionReason && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
              <p className="text-xs font-semibold text-orange-800">Suspension Reason:</p>
              <p className="text-xs text-orange-700">{product.suspensionReason}</p>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-primary">₦{product.price.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
            </div>
            <div className="flex gap-2">
              {!isDeleted && (
                <Button size="sm" onClick={onEdit} data-testid={`button-edit-${product.id}`} className="bg-blue-600 text-white hover:bg-blue-700">
                  <Edit className="w-4 h-4" />
                </Button>
              )}
              {isDeleted && onRestore ? (
                <Button size="sm" onClick={onRestore} data-testid={`button-restore-${product.id}`} className="bg-blue-600 text-white hover:bg-blue-700">
                  Restore
                </Button>
              ) : (
                <Button size="sm" onClick={onDelete} data-testid={`button-delete-${product.id}`} className="bg-blue-600 text-white hover:bg-blue-700">
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}