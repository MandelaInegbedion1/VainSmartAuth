import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useLocation } from "wouter";
import type { Category } from "@shared/schema";
import { ChevronDown, ChevronRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CategorySidebarProps {
  country: string;
}

export default function CategorySidebar({ country }: CategorySidebarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    console.log(`📚 Setting up real-time listener for categories in ${country}`);
    
    const categoriesQuery = query(
      collection(db, "categories"),
      where("country", "==", country),
      where("isActive", "==", true)
    );

    const unsubscribe = onSnapshot(categoriesQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Category));
      
      console.log(`📊 Categories loaded:`, data.length);
      setCategories(data.sort((a, b) => a.name.localeCompare(b.name)));
    }, (error) => {
      console.error("❌ Error loading categories:", error);
    });

    return () => unsubscribe();
  }, [country]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategoryId(prev => prev === categoryId ? null : categoryId);
  };

  const handleSubcategoryClick = (categoryId: string, categoryName: string, subcategory: string) => {
    console.log(`🔍 Navigating to subcategory: ${subcategory} in ${categoryName}`);
    navigate(`/subcategory/${encodeURIComponent(subcategory)}?category=${encodeURIComponent(categoryName)}&categoryId=${categoryId}`);
  };

  const getCategoryIcon = (icon?: string) => {
    return icon || "📦";
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 rounded-md shadow-sm">
      <div className="p-4 border-b border-gray-200">
        <h2 
          className="font-semibold text-lg text-gray-800 cursor-pointer hover:text-blue-600 transition-colors"
          onClick={() => navigate("/")}
          data-testid="button-categories-header"
        >
          Categories
        </h2>
      </div>
      
      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="p-2">
          {categories.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              <Package className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p>No categories available</p>
            </div>
          ) : (
            categories.map((category) => (
              <div key={category.id} className="mb-1">
                {/* Category Header */}
                <Button
                  variant="ghost"
                  className="w-full justify-between px-3 py-2 h-auto hover-elevate"
                  onClick={() => toggleCategory(category.id)}
                  data-testid={`button-category-${category.id}`}
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <span className="text-base">{getCategoryIcon(category.icon)}</span>
                    <span className="truncate">{category.name}</span>
                  </span>
                  {category.subcategories && category.subcategories.length > 0 ? (
                    expandedCategoryId === category.id ? (
                      <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-500" />
                    ) : (
                      <ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-500" />
                    )
                  ) : null}
                </Button>

                {/* Subcategories */}
                {expandedCategoryId === category.id && (
                  <div className="ml-6 mt-1 mb-2 bg-green-600 rounded-md">
                    {category.subcategories && category.subcategories.length > 0 ? (
                      <ul className="py-1">
                        {category.subcategories.map((subcategory, index) => (
                          <li key={index}>
                            <Button
                              variant="ghost"
                              className="w-full justify-start px-3 py-1.5 h-auto text-sm text-white hover:bg-green-700 font-medium no-default-hover-elevate"
                              onClick={() => handleSubcategoryClick(category.id, category.name, subcategory)}
                              data-testid={`button-subcategory-${subcategory}`}
                            >
                              {subcategory}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="p-3 text-xs text-gray-400 italic">No subcategories yet</p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
