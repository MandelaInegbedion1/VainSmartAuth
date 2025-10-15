import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Tag, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { getActiveFlashSales } from "@/lib/firestore-products";
import CountdownTimer from "@/components/CountdownTimer";
import type { Product } from "@shared/schema";

export default function FlashSalesSection() {
  const [, navigate] = useLocation();
  const { userProfile } = useAuth();
  const [flashSaleProducts, setFlashSaleProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFlashSales();
  }, [userProfile?.address?.country]);

  const loadFlashSales = async () => {
    if (!userProfile?.address?.country) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const products = await getActiveFlashSales(userProfile.address.country);
      setFlashSaleProducts(products.slice(0, 6));
    } catch (error) {
      console.error("Error loading flash sales:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || flashSaleProducts.length === 0) {
    return null;
  }

  const calculateDiscount = (product: Product) => {
    if (!product.discountPrice || !product.originalPrice) return 0;
    return Math.round(((product.originalPrice - product.discountPrice) / product.originalPrice) * 100);
  };

  return (
    <section className="px-4 py-8 bg-gradient-to-r from-primary/5 to-primary/10">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Tag className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-bold">Flash Sales</h2>
        </div>
        <Button 
          variant="ghost" 
          onClick={() => navigate("/flash-sales")}
          className="flex items-center gap-1"
          data-testid="button-view-all-flash-sales"
        >
          View All
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {flashSaleProducts.map((product) => {
          const discount = calculateDiscount(product);
          
          return (
            <Card
              key={product.id}
              className="hover-elevate cursor-pointer group"
              onClick={() => navigate(`/product/${product.id}`)}
              data-testid={`card-flash-sale-${product.id}`}
            >
              <CardContent className="p-3">
                <div className="relative mb-2">
                  <img
                    src={product.imageUrl || "/placeholder.png"}
                    alt={product.name}
                    className="w-full h-32 object-cover rounded-md"
                  />
                  {discount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute top-2 left-2"
                      data-testid={`badge-discount-${product.id}`}
                    >
                      -{discount}%
                    </Badge>
                  )}
                </div>

                <h3 className="font-semibold text-sm mb-1 line-clamp-2" data-testid={`text-product-name-${product.id}`}>
                  {product.name}
                </h3>

                <div className="space-y-1 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-primary" data-testid={`text-discount-price-${product.id}`}>
                      ₦{product.discountPrice?.toLocaleString()}
                    </span>
                  </div>
                  {product.originalPrice && product.originalPrice > (product.discountPrice || 0) && (
                    <span className="text-xs text-muted-foreground line-through" data-testid={`text-original-price-${product.id}`}>
                      ₦{product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                {product.flashSaleEndDate && (
                  <div className="mt-2 p-2 bg-background rounded-md">
                    <p className="text-xs text-muted-foreground mb-1">Ends in:</p>
                    <CountdownTimer 
                      endDate={product.flashSaleEndDate} 
                      className="text-xs"
                      showIcon={false}
                      data-testid={`countdown-${product.id}`}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
