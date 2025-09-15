import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useCategories } from "@/hooks/use-categories";
import { 
  X, 
  Grid3X3, 
  Laptop, 
  Shirt, 
  Home, 
  Trophy, 
  Book, 
  Sparkles, 
  Car, 
  Utensils, 
  Heart, 
  Settings 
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
  const { categories, isLoading, userCountry, isSeeding, isUsingFallback, seedCategories } = useCategories();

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
        "fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-64 transform bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out md:relative md:top-0 md:z-auto md:h-auto md:translate-x-0 md:mt-4",
        isOpen ? "translate-x-0" : "-translate-x-full",
        className
      )}>
        {/* Mobile close button */}
        <div className="flex h-14 items-center justify-between px-4 md:hidden">
          <h2 className="text-lg font-semibold text-foreground">Categories</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="h-full">
          <div className="p-2">
            <div className="space-y-0">
              {/* All Categories */}
              <Button
                variant="ghost"
                className={`w-full justify-start py-2 px-3 ${
                  selectedCategory === "all" 
                    ? "bg-green-100 text-green-800 hover:bg-green-200 border-l-1 border-green-500" 
                    : "hover:bg-gray-100 text-foreground"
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

              {/* Show seed button only if using fallback categories */}
              {!isLoading && isUsingFallback && (
                <div className="text-center py-2 mb-2">
                  <p className="text-xs text-foreground mb-2">
                    Using local categories
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={seedCategories}
                    disabled={isSeeding}
                    className="w-full text-xs h-7"
                  >
                    {isSeeding ? "Setting up..." : "Setup Database"}
                  </Button>
                </div>
              )}

              {/* Individual Categories */}
              {!isLoading && categories.map((category) => {
                const getCategoryIcon = (categoryName: string) => {
                  switch(categoryName) {
                    case "Electronics": return <Laptop className="w-4 h-4 mr-3" />;
                    case "Fashion": return <Shirt className="w-4 h-4 mr-3" />;
                    case "Home & Garden": return <Home className="w-4 h-4 mr-3" />;
                    case "Sports": return <Trophy className="w-4 h-4 mr-3" />;
                    case "Books": return <Book className="w-4 h-4 mr-3" />;
                    case "Beauty": return <Sparkles className="w-4 h-4 mr-3" />;
                    case "Automotive": return <Car className="w-4 h-4 mr-3" />;
                    case "Food": return <Utensils className="w-4 h-4 mr-3" />;
                    case "Health": return <Heart className="w-4 h-4 mr-3" />;
                    case "Services": return <Settings className="w-4 h-4 mr-3" />;
                    default: return <Grid3X3 className="w-4 h-4 mr-3" />;
                  }
                };
                
                return (
                  <Button
                    key={category.id}
                    variant="ghost"
                    className="w-full justify-start py-2 px-3 hover:bg-gray-100 text-foreground"
                    onClick={() => {
                      onCategoryChange(category.id);
                      onClose(); // Close mobile sidebar
                    }}
                    data-testid={`category-${category.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {getCategoryIcon(category.name)}
                    {category.name}
                  </Button>
                );
              })}
            </div>
          </div>
        </ScrollArea>
      </aside>
    </>
  );
}