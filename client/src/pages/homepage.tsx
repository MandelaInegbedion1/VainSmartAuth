import { useState, useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import Header from "@/components/marketplace/header";
import Sidebar from "@/components/marketplace/sidebar";
import HeroBanner from "@/components/marketplace/hero-banner";
import FlashSalesSection from "@/components/marketplace/flash-sales-section";
import ProductGrid from "@/components/marketplace/product-grid";
import Footer from "@/components/marketplace/footer";
import { useCategories } from "@/hooks/use-categories";

export default function Homepage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showHeroBanner, setShowHeroBanner] = useState(true);
  
  const { categories } = useCategories();
  
  const selectedCategoryName = useMemo(() => {
    if (selectedCategory === "all") return "All Products";
    const category = categories.find(cat => cat.id === selectedCategory);
    return category?.name || selectedCategory;
  }, [selectedCategory, categories]);

  const handleSearch = () => {
    // Hide hero banner when searching
    if (searchQuery.trim()) {
      setShowHeroBanner(false);
      setSelectedCategory("all");
    } else {
      setShowHeroBanner(true);
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSearchQuery(""); // Clear search when changing category
    setShowHeroBanner(category === "all");
  };

  const handleShopNow = () => {
    setShowHeroBanner(false);
    setSelectedCategory("all");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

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