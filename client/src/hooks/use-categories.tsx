import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCategoriesByCountry, seedCategories } from "@/lib/firestore-products";
import { useAuth } from "@/hooks/use-auth";
import { categories as staticCategories } from "@shared/schema";
import type { Category } from "@shared/schema";

export function useCategories() {
  const { user, userProfile } = useAuth();
  const [isSeeding, setIsSeeding] = useState(false);
  
  // Get user's country from profile, default to Nigeria if not available
  const userCountry = userProfile?.address?.country || "Nigeria";

  console.log("🏗️ useCategories - User country:", userCountry);

  const {
    data: firestoreCategories = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['categories', userCountry],
    queryFn: () => getCategoriesByCountry(userCountry),
    enabled: !!userCountry,
    retry: 1, // Don't retry too many times if Firestore isn't set up
  });

  console.log("📊 useCategories - Firestore categories:", firestoreCategories);
  console.log("📊 useCategories - Is loading:", isLoading);
  console.log("📊 useCategories - Error:", error);

  // Use Firestore categories if available, otherwise fall back to static categories
  const categories = firestoreCategories.length > 0 ? firestoreCategories : 
    staticCategories.map((name, index) => ({
      id: `static-${index}`,
      name,
      country: userCountry,
      isActive: true,
      createdAt: new Date().toISOString(),
    } as Category));

  console.log("📋 useCategories - Final categories:", categories);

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
    isUsingFallback: firestoreCategories.length === 0,
    seedCategories: handleSeedCategories,
    refetch
  };
}