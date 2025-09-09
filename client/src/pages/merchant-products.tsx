import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Plus, Package, Search, Filter, Edit, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useProducts } from "@/hooks/use-products";
import { getMerchantByUid } from "@/lib/firestore";
import type { Merchant, Product } from "@shared/schema";

export default function MerchantProducts() {
  const [, navigate] = useLocation();
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Get merchant's products using the existing products hook
  const { products = [], isLoading: productsLoading } = useProducts(""); // Don't pass country to get all
  
  // Filter products for this merchant
  const merchantProducts = products.filter(product => 
    merchant ? product.merchantId === merchant.id : false
  );

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    } else if (!loading && userProfile?.role !== "merchant") {
      toast({
        title: "Access denied",
        description: "You need to be an approved merchant to access this page.",
        variant: "destructive",
      });
      navigate("/dashboard");
    }
  }, [loading, user, userProfile, navigate, toast]);

  useEffect(() => {
    if (user && userProfile?.role === "merchant") {
      loadMerchant();
    }
  }, [user, userProfile]);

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

  const filteredProducts = merchantProducts.filter((product: any) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading || productsLoading) {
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
              <Button onClick={() => navigate("/merchant/products/new")} data-testid="button-add-product">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
              <Button onClick={() => navigate("/merchant")} variant="outline">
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
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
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
                    <Button onClick={() => navigate("/merchant/products/new")} data-testid="button-add-first-product">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Product
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} onEdit={() => navigate(`/merchant/products/${product.id}/edit`)} />
              ))}
            </div>
          )}

          {/* Summary Stats */}
          {merchantProducts.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Products</p>
                      <p className="text-2xl font-bold">{merchantProducts.length}</p>
                    </div>
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Products</p>
                      <p className="text-2xl font-bold">{merchantProducts.filter((p: any) => p.status === "active").length}</p>
                    </div>
                    <Eye className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Avg. Price</p>
                      <p className="text-2xl font-bold">
                        ₦{merchantProducts.length > 0 
                          ? Math.round(merchantProducts.reduce((sum: number, p: any) => sum + p.price, 0) / merchantProducts.length)
                          : 0
                        }
                      </p>
                    </div>
                    <Package className="h-8 w-8 text-muted-foreground" />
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
  product: any; // Use any for now since the Product type doesn't match the hook return
  onEdit: () => void;
}

function ProductCard({ product, onEdit }: ProductCardProps) {
  const { toast } = useToast();

  const handleDelete = () => {
    // TODO: Implement product deletion
    toast({
      title: "Feature coming soon",
      description: "Product deletion will be available in the next update.",
      variant: "default",
    });
  };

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
          <Badge variant={product.status === "active" ? "default" : "secondary"}>
            {product.status === "active" ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg truncate">{product.name}</h3>
          <p className="text-muted-foreground text-sm line-clamp-2">{product.description}</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-primary">₦{product.price.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={onEdit} data-testid={`button-edit-${product.id}`}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={handleDelete} data-testid={`button-delete-${product.id}`}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}