import { useState, useEffect } from "react";
import { useLocation, useRoute, Link } from "wouter";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, Star, ShoppingCart, Heart, ArrowLeft } from "lucide-react";
import CategorySidebar from "@/components/marketplace/category-sidebar";

export default function SubcategoryProducts() {
  const [, params] = useRoute("/subcategory/:name");
  const [location] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [country, setCountry] = useState("Nigeria");

  // Parse query parameters
  const searchParams = new URLSearchParams(location.split('?')[1]);
  const categoryName = searchParams.get('category') || '';
  const categoryId = searchParams.get('categoryId') || '';
  const subcategoryName = params?.name ? decodeURIComponent(params.name) : '';

  useEffect(() => {
    // Get country from localStorage
    const storedCountry = localStorage.getItem("selectedCountry") || "Nigeria";
    setCountry(storedCountry);
  }, []);

  useEffect(() => {
    if (!subcategoryName || !country) return;

    console.log(`🔍 Loading products for subcategory: ${subcategoryName} in ${country}`);
    setIsLoading(true);

    const productsQuery = query(
      collection(db, "products"),
      where("country", "==", country),
      where("subcategory", "==", subcategoryName),
      where("status", "==", "published"),
      where("deleted", "==", false)
    );

    const unsubscribe = onSnapshot(productsQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Product));
      
      console.log(`📊 Products loaded for ${subcategoryName}:`, data.length);
      setProducts(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setIsLoading(false);
    }, (error) => {
      console.error("❌ Error loading products:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [subcategoryName, country]);

  const formatPrice = (price: number) => {
    return `₦${price.toLocaleString()}`;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Category Sidebar */}
      <CategorySidebar country={country} />

      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* Header */}
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <span>{categoryName}</span>
            <span>›</span>
            <span className="font-medium text-gray-900">{subcategoryName}</span>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{subcategoryName}</h1>
          <p className="text-gray-600">
            {isLoading ? (
              <Skeleton className="h-4 w-32 inline-block" />
            ) : (
              `${products.length} ${products.length === 1 ? 'product' : 'products'} found`
            )}
          </p>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="w-full h-48" />
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-6 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-500 mb-6">
              There are no products in the {subcategoryName} category yet.
            </p>
            <Link href="/">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" data-testid="button-browse-all">
                Browse All Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`}>
                <Card className="overflow-hidden hover-elevate transition-all cursor-pointer h-full">
                  {/* Product Image */}
                  <div className="relative aspect-square bg-gray-100">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-12 w-12 text-gray-300" />
                      </div>
                    )}
                    
                    {/* Flash Sale Badge */}
                    {product.isFlashSale && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-bold">
                        FLASH SALE
                      </div>
                    )}
                  </div>

                  <CardContent className="p-4">
                    {/* Product Name */}
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </h3>

                    {/* Price */}
                    <div className="mb-3">
                      {product.isFlashSale && product.discountPrice ? (
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-red-600">
                            {formatPrice(product.discountPrice)}
                          </span>
                          <span className="text-sm text-gray-400 line-through">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-lg font-bold text-gray-900">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>

                    {/* Rating */}
                    {product.rating !== undefined && product.rating > 0 && (
                      <div className="flex items-center gap-1 mb-3">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
                        <span className="text-sm text-gray-500">
                          ({product.reviewCount || 0})
                        </span>
                      </div>
                    )}

                    {/* Stock Status */}
                    <p className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
