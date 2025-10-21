import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCategories } from "@/hooks/use-categories";
import { useLocation } from "wouter";
import { useState } from "react";
import { 
  X, 
  Grid3X3, 
  BookOpen, 
  Smartphone, 
  PawPrint, 
  Building2, 
  Trophy, 
  Shirt, 
  Wrench, 
  Laptop2, 
  UtensilsCrossed, 
  Sparkles, 
  MonitorSmartphone, 
  HardHat,
  Package,
  ChevronDown,
  ChevronRight
} from "lucide-react";

interface SidebarProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export default function Sidebar({ 
  selectedCategory, 
  onCategoryChange, 
  isOpen, 
  onClose, 
  className 
}: SidebarProps) {
  const { categories, isLoading, userCountry, isSeeding, isUsingFallback, replaceCategories } = useCategories();
  const [, navigate] = useLocation();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const handleCategoryClick = (categoryId: string, categoryName: string, hasSubcategories: boolean) => {
    if (hasSubcategories) {
      setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
    } else {
      // Navigate to category page
      navigate(`/category/${encodeURIComponent(categoryName)}`);
      onClose();
    }
  };

  const handleSubcategoryClick = (categoryId: string, categoryName: string, subcategory: string) => {
    navigate(`/subcategory/${encodeURIComponent(subcategory)}?category=${encodeURIComponent(categoryName)}&categoryId=${categoryId}`);
    onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 md:hidden" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-64 transform bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out md:relative md:top-0 md:z-auto md:h-auto md:translate-x-0 md:mt-4 overflow-hidden",
        isOpen ? "translate-x-0" : "-translate-x-full",
        className
      )}>
        {/* Mobile close button */}
        <div className="flex h-14 items-center justify-between px-4 md:hidden">
          <h2 className="text-lg font-semibold text-black">Categories</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="h-full p-2" style={{ overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <style>{`
            .sidebar-scroll::-webkit-scrollbar {
              display: none;
            }
          `}</style>
          <div className="sidebar-scroll h-full">
            <div className="space-y-0">
              {/* All Categories */}
              <Button
                variant="ghost"
                className={`w-full justify-start py-2 px-3 ${
                  selectedCategory === "all" 
                    ? "bg-green-100 text-green-800 hover:bg-green-200 border-l-1 border-green-500" 
                    : "hover:bg-gray-100 text-black"
                }`}
                onClick={() => {
                  onCategoryChange("all");
                  onClose(); // Close mobile sidebar
                }}
                data-testid={`category-all`}
              >
                <Grid3X3 className="w-4 h-4 mr-3" />
                All Categories
              </Button>

              {/* Loading state */}
              {isLoading && (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              )}

              {/* Individual Categories */}
              {!isLoading && categories.map((category) => {
                const getCategoryIcon = (categoryName: string) => {
                  switch(categoryName) {
                    case "Publishing": return <BookOpen className="w-4 h-4 mr-3" />;
                    case "Phones/Mobile services": return <Smartphone className="w-4 h-4 mr-3" />;
                    case "Pets & Animal": return <PawPrint className="w-4 h-4 mr-3" />;
                    case "Properties/Rent": return <Building2 className="w-4 h-4 mr-3" />;
                    case "Sports": return <Trophy className="w-4 h-4 mr-3" />;
                    case "Fashion/Clothing": return <Shirt className="w-4 h-4 mr-3" />;
                    case "General Services": return <Wrench className="w-4 h-4 mr-3" />;
                    case "Science & Technology": return <Laptop2 className="w-4 h-4 mr-3" />;
                    case "Food & Restaurants": return <UtensilsCrossed className="w-4 h-4 mr-3" />;
                    case "Entertainment": return <Sparkles className="w-4 h-4 mr-3" />;
                    case "Electronic products": return <MonitorSmartphone className="w-4 h-4 mr-3" />;
                    case "Building/construction": return <HardHat className="w-4 h-4 mr-3" />;
                    case "Miscellaneous": return <Package className="w-4 h-4 mr-3" />;
                    default: return <Grid3X3 className="w-4 h-4 mr-3" />;
                  }
                };

                const hasSubcategories = category.subcategories && category.subcategories.length > 0;
                const isExpanded = expandedCategory === category.id;
                
                return (
                  <div key={category.id}>
                    {/* Category Button */}
                    <div className="flex items-center">
                      <Button
                        variant="ghost"
                        className="flex-1 justify-start py-2 px-3 hover:bg-gray-100 text-black"
                        onClick={() => handleCategoryClick(category.id, category.name, hasSubcategories)}
                        data-testid={`category-${category.name.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {getCategoryIcon(category.name)}
                        {category.name}
                      </Button>
                      {hasSubcategories && (
                        <div className="mr-2">
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-gray-500" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Subcategories Dropdown */}
                    {hasSubcategories && isExpanded && (
                      <div className="ml-6 bg-green-600 rounded-md mt-1 mb-2 py-1">
                        {category.subcategories!.map((subcategory, index) => (
                          <button
                            key={index}
                            className="w-full text-left px-3 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors rounded"
                            onClick={() => handleSubcategoryClick(category.id, category.name, subcategory)}
                            data-testid={`button-subcategory-${subcategory}`}
                          >
                            {subcategory}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}