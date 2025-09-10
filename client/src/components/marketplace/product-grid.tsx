import { useEffect, useState } from "react";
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
    console.log(`📋 ProductGrid - fetchedProducts:`, fetchedProducts);
    if (fetchedProducts) {
      console.log(`📋 ProductGrid - Setting ${fetchedProducts.length} products in state`);
      setProducts(fetchedProducts);
    }
  }, [fetchedProducts]);

  console.log(`📋 ProductGrid - Current state: isLoading=${isLoading}, error=${error}, products.length=${products.length}`);

  const handleProductClick = (productId: string) => {
    // TODO: Navigate to product detail page
    console.log("Navigate to product:", productId);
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
    console.log(`📋 ProductGrid - Showing "No products found" message. products:`, products);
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

  console.log(`📋 ProductGrid - Rendering ${products.length} products`);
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