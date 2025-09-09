import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import Header from "@/components/marketplace/header";
import Sidebar from "@/components/marketplace/sidebar";
import HeroBanner from "@/components/marketplace/hero-banner";
import ProductGrid from "@/components/marketplace/product-grid";
import Footer from "@/components/marketplace/footer";

export default function Homepage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showHeroBanner, setShowHeroBanner] = useState(true);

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
        <main className="flex-1 md:ml-64 md:-ml-4 md:-mt-2">
          {/* Hero Banner - Show only on homepage without search */}
          {showHeroBanner && !searchQuery.trim() && (
            <HeroBanner onShopNow={handleShopNow} />
          )}

          {/* Products Section */}
          <section className="container mx-auto px-4 py-4">
            {/* Section Header */}
            <div className="mb-6">
              {searchQuery.trim() ? (
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Search Results for "{searchQuery}"
                  </h2>
                  <p className="text-muted-foreground">
                    Showing products matching your search
                  </p>
                </div>
              ) : selectedCategory === "all" ? (
                <div>
                  <h2 className="text-2xl font-bold mb-2">All Products</h2>
                  <p className="text-muted-foreground">
                    Discover our complete collection of products
                  </p>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedCategory}</h2>
                  <p className="text-muted-foreground">
                    Explore products in {selectedCategory.toLowerCase()}
                  </p>
                </div>
              )}
            </div>

            <Separator className="mb-8" />

            {/* Featured Products Section - Show only on homepage */}
            {showHeroBanner && !searchQuery.trim() && selectedCategory === "all" && (
              <div className="mb-12">
                <div className="mb-6">
                  <h3 className="text-xl font-bold mb-2">Featured Products</h3>
                  <p className="text-muted-foreground">
                    Hand-picked products just for you
                  </p>
                </div>
                <ProductGrid
                  category="all"
                  searchQuery=""
                  showFeaturedOnly={true}
                />
                <Separator className="my-12" />
              </div>
            )}

            {/* All Products Grid */}
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-2">
                {showHeroBanner && !searchQuery.trim() && selectedCategory === "all" 
                  ? "All Products" 
                  : ""
                }
              </h3>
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