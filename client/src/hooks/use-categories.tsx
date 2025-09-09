import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCategoriesByCountry, seedCategories } from "@/lib/firestore-products";
import { useAuth } from "@/hooks/use-auth";
import type { Category } from "@shared/schema";

export function useCategories() {
  const { user, userProfile } = useAuth();
  const [isSeeding, setIsSeeding] = useState(false);
  
  // Get user's country from profile, default to Nigeria if not available
  const userCountry = userProfile?.address?.country || "Nigeria";

  const {
    data: categories = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['categories', userCountry],
    queryFn: () => getCategoriesByCountry(userCountry),
    enabled: !!userCountry,
  });

  // Function to seed categories for user's country
  const handleSeedCategories = async () => {
    if (!userCountry || isSeeding) return;
    
    try {
      setIsSeeding(true);
      await seedCategories(userCountry);
      await refetch(); // Refresh categories after seeding
    } catch (error) {
      console.error('Error seeding categories:', error);
    } finally {
      setIsSeeding(false);
    }
  };

  return {
    categories,
    isLoading,
    error,
    userCountry,
    isSeeding,
    seedCategories: handleSeedCategories,
    refetch
  };
}