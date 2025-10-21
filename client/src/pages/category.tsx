import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import Header from "@/components/marketplace/header";
import Sidebar from "@/components/marketplace/sidebar";
import ProductGrid from "@/components/marketplace/product-grid";
import Footer from "@/components/marketplace/footer";

// Map URL paths to category names (updated for new categories)
const categoryMap: Record<string, string> = {
  "Publishing": "Publishing",
  "Phones/Mobile services": "Phones/Mobile services",
  "Pets & Animal": "Pets & Animal",
  "Properties/Rent": "Properties/Rent",
  "Sports": "Sports",
  "Fashion/Clothing": "Fashion/Clothing",
  "General Services": "General Services",
  "Science & Technology": "Science & Technology",
  "Food & Restaurants": "Food & Restaurants",
  "Entertainment": "Entertainment",
  "Electronic products": "Electronic products",
  "Building/construction": "Building/construction",
  "Miscellaneous": "Miscellaneous"
};

export default function Category() {
  const [location, setLocation] = useLocation();
  
  // Extract category from current path
  const categorySlug = useMemo(() => {
    const pathParts = location.split('/').filter(Boolean);
    if (pathParts[0] === 'category' && pathParts[1]) {
      return decodeURIComponent(pathParts[1]); // /category/Electronic%20products -> Electronic products
    }
    if (pathParts[0] === 'category') {
      // If just /category without a name, redirect to home
      return null;
    }
    if (pathParts[0]) {
      return decodeURIComponent(pathParts[0]); // /Electronic%20products -> Electronic products
    }
    return 'all';
  }, [location]);
  
  // Redirect to home if no category specified
  if (categorySlug === null) {
    setLocation('/');
    return null;
  }
  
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
    if (category === "all") {
      setLocation(`/`);
    } else {
      setLocation(`/category/${encodeURIComponent(category)}`);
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
              category={categoryName}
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