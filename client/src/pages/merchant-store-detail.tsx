import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Store, Package, Star, MapPin, Phone, Mail, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/components/marketplace/product-card";
import { getMerchantByUid } from "@/lib/firestore";
import { getProductsByMerchant } from "@/lib/firestore-products";
import type { Merchant, Product } from "@shared/schema";

export default function MerchantStoreDetail() {
  const [, params] = useRoute("/merchant/:merchantId/store");
  const [, navigate] = useLocation();
  const merchantId = params?.merchantId;

  const { data: merchant, isLoading: loadingMerchant } = useQuery({
    queryKey: ['merchant', merchantId],
    queryFn: () => getMerchantByUid(merchantId!),
    enabled: !!merchantId,
  });

  const { data: products, isLoading: loadingProducts } = useQuery({
    queryKey: ['merchant-products', merchantId],
    queryFn: () => getProductsByMerchant(merchantId!),
    enabled: !!merchantId,
  });

  const publishedProducts = products?.filter(p => p.status === 'published') || [];

  const averageRating = publishedProducts.length > 0
    ? publishedProducts.reduce((sum, p) => sum + (p.rating || 0), 0) / publishedProducts.length
    : 0;

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  if (loadingMerchant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Store className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Store not found</h2>
          <p className="text-gray-600 mb-4">The merchant store you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/vstores")}>
            Browse All Stores
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/vstores")}
          className="mb-6"
          data-testid="button-back-to-stores"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Stores
        </Button>

        {/* Store Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Store className="h-8 w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-3xl mb-2" data-testid="text-store-name">
                    {merchant.businessName}
                  </CardTitle>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{merchant.businessType}</Badge>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{averageRating.toFixed(1)}</span>
                      <span className="text-sm text-gray-600">
                        ({publishedProducts.length} {publishedProducts.length === 1 ? 'product' : 'products'})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="h-5 w-5" />
                <div>
                  <p className="text-sm font-medium">Contact Person</p>
                  <p className="text-sm">{merchant.contactFirstName} {merchant.contactLastName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="h-5 w-5" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm">{merchant.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="h-5 w-5" />
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm">{merchant.phone}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Section */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">Products</h2>
          <p className="text-gray-600">Browse all products from this store</p>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-80" />
            ))}
          </div>
        ) : publishedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {publishedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => handleProductClick(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No products available</h3>
            <p className="text-gray-600">This store doesn't have any products yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
