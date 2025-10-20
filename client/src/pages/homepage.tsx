// Import React hooks for state management and memoization
import { useState, useMemo } from "react";
// Import UI components from shadcn/ui library
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
// Import marketplace-specific components for customer shopping experience
import Header from "@/components/marketplace/header";
import Sidebar from "@/components/marketplace/sidebar";
import HeroBanner from "@/components/marketplace/hero-banner";
import FlashSalesSection from "@/components/marketplace/flash-sales-section";
import BrowseCategories from "@/components/marketplace/browse-categories";
import ProductGrid from "@/components/marketplace/product-grid";
import Footer from "@/components/marketplace/footer";
// Import custom hook for fetching categories
import { useCategories } from "@/hooks/use-categories";

// Main component for marketplace homepage - customer shopping interface
export default function Homepage() {
  // State: Currently selected category filter ("all" or specific category ID)
  const [selectedCategory, setSelectedCategory] = useState("all");
  // State: User's search query text
  const [searchQuery, setSearchQuery] = useState("");
  // State: Controls mobile sidebar visibility
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // State: Controls hero banner visibility (hidden during search/category filter)
  const [showHeroBanner, setShowHeroBanner] = useState(true);
  
  // Hook: Fetch all product categories from database
  const { categories } = useCategories();
  
  // Computed Value: Get display name for currently selected category
  const selectedCategoryName = useMemo(() => {
    if (selectedCategory === "all") return "All Products";
    const category = categories.find(cat => cat.id === selectedCategory);
    return category?.name || selectedCategory;
  }, [selectedCategory, categories]);

  // Event Handler: Execute search and update UI state
  const handleSearch = () => {
    // Hide hero banner when user performs a search
    if (searchQuery.trim()) {
      setShowHeroBanner(false);
      setSelectedCategory("all"); // Reset category filter when searching
    } else {
      setShowHeroBanner(true); // Show hero banner when search is cleared
    }
  };

  // Event Handler: Change category filter and reset other filters
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category); // Update selected category
    setSearchQuery(""); // Clear search when changing category to avoid conflicts
    setShowHeroBanner(category === "all"); // Only show hero banner on "all" category
  };

  // Event Handler: Handle "Shop Now" button click from hero banner
  const handleShopNow = () => {
    setShowHeroBanner(false); // Hide hero banner
    setSelectedCategory("all"); // Show all products
  };

  // Event Handler: Toggle mobile sidebar visibility
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Event Handler: Close mobile sidebar
  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearch={handleSearch}
        onToggleSidebar={toggleSidebar}
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
        />

        {/* Main Content */}
        <main className="flex-1">
          {/* Hero Banner - Show only on homepage without search */}
          {showHeroBanner && !searchQuery.trim() && (
            <HeroBanner onShopNow={handleShopNow} />
          )}

          {/* Flash Sales Section - Show when no search or category filter */}
          {!searchQuery.trim() && selectedCategory === "all" && (
            <FlashSalesSection />
          )}

          {/* Browse by Category Section - Show when no search or category filter */}
          {!searchQuery.trim() && selectedCategory === "all" && (
            <BrowseCategories />
          )}

          {/* Products Section */}
          <section className="px-4">
            {/* Section Header */}
            <div className="mb-2">
              {searchQuery.trim() ? (
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Search Results for "{searchQuery}"
                  </h2>
                  <p className="text-foreground">
                    Showing products matching your search
                  </p>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedCategoryName}</h2>
                  <p className="text-foreground">
                    {selectedCategory === "all" 
                      ? "Discover our complete collection of products"
                      : `Explore products in ${selectedCategoryName.toLowerCase()}`
                    }
                  </p>
                </div>
              )}
            </div>


            <ProductGrid
              category={selectedCategory}
              searchQuery={searchQuery}
              showFeaturedOnly={false}
            />
          </section>
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}