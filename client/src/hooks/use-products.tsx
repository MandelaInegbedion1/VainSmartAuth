import { useQuery } from "@tanstack/react-query";
import { getProductsByCountry, getFeaturedProductsByCountry, getProductsByCategoryAndCountry } from "@/lib/firestore-products";
import { useAuth } from "@/hooks/use-auth";
import type { Product } from "@shared/schema";

interface UseProductsOptions {
  categoryId?: string;
  searchQuery?: string;
  featured?: boolean;
  limit?: number;
}

export function useProducts({ categoryId, searchQuery, featured, limit }: UseProductsOptions = {}) {
  const { userProfile } = useAuth();
  
  // Get user's country from profile, default to Nigeria if not available
  const userCountry = userProfile?.address?.country || "Nigeria";

  const {
    data: products = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['products', userCountry, categoryId, searchQuery, featured, limit],
    queryFn: async () => {
      if (featured) {
        return getFeaturedProductsByCountry(userCountry, limit || 8);
      }
      
      if (categoryId && categoryId !== "all") {
        return getProductsByCategoryAndCountry(categoryId, userCountry);
      }
      
      return getProductsByCountry(userCountry, categoryId, searchQuery);
    },
    enabled: !!userCountry,
  });

  return {
    products,
    isLoading,
    error,
    userCountry,
    refetch
  };
}

// Specialized hook for featured products
export function useFeaturedProducts(limit: number = 8) {
  return useProducts({ featured: true, limit });
}

// Specialized hook for category products
export function useCategoryProducts(categoryId: string) {
  return useProducts({ categoryId });
}