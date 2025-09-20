import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { getProduct, getProductsByMerchant, getProductReviews } from "@/lib/firestore-products";
import { getMerchantByUid } from "@/lib/firestore";
import { ArrowLeft, Heart, ShoppingCart, Star, User, Package, Shield, Truck } from "lucide-react";
import { Loader2 } from "lucide-react";
import ProductCard from "@/components/marketplace/product-card";
import type { Product } from "@shared/schema";

export default function ProductDetail() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toast } = useToast();
  
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Fetch product data
  const { data: product, isLoading: productLoading, error: productError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id!),
    enabled: !!id,
  });

  // Fetch merchant data
  const { data: merchant } = useQuery({
    queryKey: ['merchant', product?.merchantId],
    queryFn: () => getMerchantByUid(product!.merchantId),
    enabled: !!product?.merchantId,
  });

  // Fetch related products
  const { data: relatedProducts } = useQuery({
    queryKey: ['merchant-products', product?.merchantId],
    queryFn: async () => {
      const products = await getProductsByMerchant(product!.merchantId);
      return products.filter(p => p.id !== product!.id).slice(0, 4);
    },
    enabled: !!product?.merchantId,
  });

  // Fetch product reviews
  const { data: reviews } = useQuery({
    queryKey: ['product-reviews', id],
    queryFn: () => getProductReviews(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (!productLoading && !product) {
      navigate("/");
    }
  }, [product, productLoading, navigate]);

  // Set page title
  useEffect(() => {
    if (product) {
      document.title = `${product.name} - VainSmart`;
    }
    
    return () => {
      document.title = "VainSmart - Your Smart Marketplace";
    };
  }, [product]);

  const isWishlisted = product ? isInWishlist(product.id) : false;

  // Format price in Nigerian Naira
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Format rating display
  const formatRating = (rating: number) => {
    return rating > 0 ? rating.toFixed(1) : "0.0";
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    setIsAddingToCart(true);
    try {
      await addToCart(product.id);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    
    setIsTogglingWishlist(true);
    try {
      if (isWishlisted) {
        if (user) {
          const { getWishlistItems } = await import("@/lib/firestore-products");
          const wishlistItems = await getWishlistItems(user.uid);
          const wishlistItem = wishlistItems.find(item => item.productId === product.id);
          if (wishlistItem) {
            await removeFromWishlist(wishlistItem.id);
          }
        } else {
          await removeFromWishlist(`local-${product.id}`);
        }
      } else {
        await addToWishlist(product.id);
      }
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const handleRelatedProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  const renderStars = (rating: number, size = "w-4 h-4") => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  if (productLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading product...</span>
          </div>
        </div>
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-lg font-semibold mb-2">Product not found</h3>
            <p className="text-muted-foreground mb-4">
              The product you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => navigate("/")} data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Shop
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const productImages = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const currentImage = productImages[selectedImageIndex] || product.imageUrl;

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <button
            onClick={() => navigate("/")}
            className="hover:text-primary cursor-pointer"
            data-testid="link-home"
          >
            Home
          </button>
          <span>/</span>
          <button
            onClick={() => navigate(`/category/${product.categoryName?.toLowerCase()}`)}
            className="hover:text-primary cursor-pointer"
            data-testid="link-category"
          >
            {product.categoryName}
          </button>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="img-product-main"
              />
            </div>
            
            {/* Image thumbnails */}
            {productImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === selectedImageIndex
                        ? "border-primary"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    data-testid={`button-thumbnail-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2" data-testid="text-product-name">
                {product.name}
              </h1>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                {renderStars(Math.round(product.rating))}
                <span className="text-sm text-muted-foreground" data-testid="text-product-rating">
                  {formatRating(product.rating)} ({product.reviewCount} review{product.reviewCount !== 1 ? 's' : ''})
                </span>
              </div>

              {/* Price */}
              <div className="space-y-1">
                <div className="text-3xl font-bold text-primary" data-testid="text-product-price">
                  {formatPrice(product.price)}
                </div>
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="text-lg text-muted-foreground line-through" data-testid="text-original-price">
                    {formatPrice(product.originalPrice)}
                  </div>
                )}
              </div>
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span className={product.stock > 0 ? "text-green-600" : "text-red-600"} data-testid="text-stock-status">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-semibold">Description</h3>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
                {product.description}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                onClick={handleAddToCart}
                disabled={isAddingToCart || product.stock <= 0}
                className="flex-1"
                data-testid="button-add-to-cart"
              >
                {isAddingToCart ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                  </>
                )}
              </Button>
              
              <Button
                variant="default"
                onClick={handleToggleWishlist}
                disabled={isTogglingWishlist}
                className="px-4 bg-blue-500 hover:bg-blue-600 text-white"
                data-testid="button-toggle-wishlist"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-red-500' : 'text-white'}`} />
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-6 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4" />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Truck className="w-4 h-4" />
                <span>Fast Delivery</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Merchant Info */}
          {merchant && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      <User className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold" data-testid="text-merchant-name">{merchant.businessName}</p>
                    <p className="text-sm text-muted-foreground">Merchant</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3" data-testid="text-merchant-description">
                  {merchant.businessType} • {merchant.contactFirstName} {merchant.contactLastName}
                </p>
                <Button 
                  variant="default" 
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white" 
                  onClick={() => {
                    toast({
                      title: "View Store",
                      description: `Visit ${merchant.businessName}'s store - Coming Soon!`,
                      variant: "default",
                    });
                    navigate("/");
                  }}
                  data-testid="button-view-merchant"
                >
                  View Store
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Reviews Section */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Customer Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              {reviews && reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="border-b last:border-b-0 pb-4 last:pb-0">
                      <div className="flex items-center gap-2 mb-2">
                        {renderStars(review.rating, "w-3 h-3")}
                        <span className="text-sm font-medium" data-testid={`text-review-user-${review.id}`}>
                          {review.userName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground" data-testid={`text-review-comment-${review.id}`}>
                        {review.comment}
                      </p>
                    </div>
                  ))}
                  {reviews.length > 3 && (
                    <Button variant="outline" className="w-full" data-testid="button-view-all-reviews">
                      View All {reviews.length} Reviews
                    </Button>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">More from this seller</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  onClick={() => handleRelatedProductClick(relatedProduct.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}