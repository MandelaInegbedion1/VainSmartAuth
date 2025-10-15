import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCategoriesByCountry, replaceCategoriesForCountry } from "@/lib/firestore-products";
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

  // Function to replace categories for user's country (delete old + seed new)
  const handleReplaceCategories = async () => {
    if (!userCountry || isSeeding) return;
    
    try {
      setIsSeeding(true);
      await replaceCategoriesForCountry(userCountry);
      await refetch(); // Refresh categories after replacing
    } catch (error) {
      console.error('Error replacing categories:', error);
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
    replaceCategories: handleReplaceCategories,
    refetch
  };
}