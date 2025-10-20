import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Store, Package, Star, MapPin, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllApprovedMerchants } from "@/lib/firestore";
import { getProductsByMerchant } from "@/lib/firestore-products";
import type { Merchant, Product } from "@shared/schema";

export default function MerchantStores() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: merchants, isLoading, error } = useQuery({
    queryKey: ['merchants', 'approved'],
    queryFn: async () => {
      console.log("🏪 Fetching approved merchants...");
      const result = await getAllApprovedMerchants();
      console.log("📊 Merchants fetched:", result);
      return result;
    },
  });

  const filteredMerchants = merchants?.filter((merchant: Merchant & { uid: string }) => 
    merchant.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    merchant.businessType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  console.log("🔍 Merchant Stores Debug:", { 
    isLoading, 
    merchantsCount: merchants?.length, 
    filteredCount: filteredMerchants?.length,
    error 
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Store className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">vStores</h1>
          </div>
          <p className="text-gray-600">
            Discover trusted merchants and explore their products
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for stores..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-stores"
            />
          </div>
        </div>

        {/* Merchants Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredMerchants && filteredMerchants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMerchants.map((merchant) => (
              <MerchantStoreCard key={merchant.uid} merchant={merchant} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Store className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No stores found</h3>
            <p className="text-gray-600">
              {searchQuery 
                ? "Try adjusting your search query" 
                : "No merchant stores available at the moment"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface MerchantStoreCardProps {
  merchant: Merchant & { uid: string };
}

function MerchantStoreCard({ merchant }: MerchantStoreCardProps) {
  const { data: products, isLoading } = useQuery({
    queryKey: ['merchant-products', merchant.uid],
    queryFn: () => getProductsByMerchant(merchant.uid),
  });

  const publishedProducts = products?.filter(p => p.status === 'published') || [];
  const productCount = publishedProducts.length;

  const averageRating = publishedProducts.length > 0
    ? publishedProducts.reduce((sum, p) => sum + (p.rating || 0), 0) / publishedProducts.length
    : 0;

  return (
    <Link href={`/merchant/${merchant.uid}/store`}>
      <Card className="cursor-pointer hover:shadow-lg transition-shadow" data-testid={`card-merchant-${merchant.uid}`}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-1" data-testid={`text-merchant-name-${merchant.uid}`}>
                {merchant.businessName}
              </CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {merchant.businessType}
                </Badge>
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">{averageRating.toFixed(1)}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Contact Info */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="h-4 w-4" />
              <span className="truncate">{merchant.contactFirstName} {merchant.contactLastName}</span>
            </div>

            {/* Product Count */}
            <div className="flex items-center gap-2 text-sm">
              <Package className="h-4 w-4 text-gray-600" />
              <span className="text-gray-600">
                {isLoading ? (
                  <Skeleton className="h-4 w-20 inline-block" />
                ) : (
                  `${productCount} ${productCount === 1 ? 'product' : 'products'}`
                )}
              </span>
            </div>

            {/* Featured Products Preview */}
            {publishedProducts.length > 0 && (
              <div className="pt-2 border-t">
                <div className="grid grid-cols-3 gap-2">
                  {publishedProducts.slice(0, 3).map((product) => (
                    <div
                      key={product.id}
                      className="aspect-square rounded-md bg-gray-100 overflow-hidden"
                    >
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Visit Store Button */}
            <Button 
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white" 
              data-testid={`button-visit-store-${merchant.uid}`}
            >
              Visit Store
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
