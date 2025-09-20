import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import ProductCard from "./product-card";
import { getProductsByCountry, getFeaturedProductsByCountry } from "@/lib/firestore-products";
import type { Product } from "@shared/schema";

interface ProductGridProps {
  category: string;
  searchQuery: string;
  showFeaturedOnly?: boolean;
  country?: string;
}

export default function ProductGrid({ category, searchQuery, showFeaturedOnly = false, country = "Nigeria" }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [, navigate] = useLocation();

  // Query for products
  const { data: fetchedProducts, isLoading, error } = useQuery({
    queryKey: ['products', category, searchQuery, showFeaturedOnly, country],
    queryFn: async () => {
      if (showFeaturedOnly) {
        return getFeaturedProductsByCountry(country, 12);
      }
      return getProductsByCountry(country, category === "all" ? undefined : category, searchQuery);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  useEffect(() => {
    if (fetchedProducts) {
      setProducts(fetchedProducts);
    }
  }, [fetchedProducts]);

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading products...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Error loading products. Please try again.</p>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-lg font-semibold mb-2">No products found</h3>
        <p className="text-muted-foreground">
          {searchQuery 
            ? `No products match "${searchQuery}"` 
            : `No products available in ${category === "all" ? "any category" : category}`
          }
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onClick={() => handleProductClick(product.id)}
        />
      ))}
    </div>
  );
}