import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "wouter";
import Header from "@/components/marketplace/header";
import Sidebar from "@/components/marketplace/sidebar";
import ProductGrid from "@/components/marketplace/product-grid";
import Footer from "@/components/marketplace/footer";

// Map URL paths to category names
const categoryMap: Record<string, string> = {
  "electronics": "Electronics",
  "fashion": "Fashion", 
  "home-garden": "Home & Garden",
  "automotive": "Automotive",
  "sports": "Sports",
  "books": "Books",
  "beauty": "Beauty",
  "food": "Food",
  "health": "Health",
  "services": "Services"
};

export default function Category() {
  const [location] = useLocation();
  const navigate = useNavigate();
  
  // Extract category from current path
  const categorySlug = useMemo(() => {
    const pathParts = location.split('/').filter(Boolean);
    if (pathParts[0] === 'category' && pathParts[1]) {
      return pathParts[1]; // /category/electronics -> electronics
    }
    if (pathParts[0]) {
      return pathParts[0]; // /electronics -> electronics
    }
    return 'all';
  }, [location]);
  
  const categoryName = categoryMap[categorySlug] || categorySlug || "Products";
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Set up the selected category based on URL
  const selectedCategory = categoryName;

  const handleSearch = () => {
    // Search functionality
  };

  const handleCategoryChange = (category: string) => {
    // Category change from sidebar - navigate to new category page using SPA navigation
    const categorySlug = Object.keys(categoryMap).find(key => categoryMap[key] === category);
    if (categorySlug) {
      navigate(`/${categorySlug}`);
    }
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
          {/* Category Header */}
          <section className="px-4 pt-6 pb-4">
            <div className="container mx-auto">
              <div className="flex items-center gap-4 mb-6">
                <Link href="/">
                  <Button variant="ghost" size="sm" data-testid="button-back-home">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Home
                  </Button>
                </Link>
                <div>
                  <h1 className="text-3xl font-bold text-foreground" data-testid={`heading-category-${categorySlug}`}>
                    {categoryName}
                  </h1>
                  <p className="text-muted-foreground mt-1">
                    Discover the best {categoryName.toLowerCase()} products from trusted sellers
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Products Section */}
          <section className="px-4">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold" data-testid={`text-category-title-${categorySlug}`}>
                  {categoryName} Products
                </h2>
              </div>
            </div>

            {/* Product Grid */}
            <ProductGrid
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
            />
          </section>
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}