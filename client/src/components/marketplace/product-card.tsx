import { useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import CountdownTimer from "@/components/CountdownTimer";
import type { Product } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toast } = useToast();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  const isWishlisted = isInWishlist(product.id);

  // Format price in Nigerian Naira
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Calculate discount percentage
  const calculateDiscount = () => {
    if (product.discountPrice && product.price) {
      return Math.round(((product.price - product.discountPrice) / product.price) * 100);
    }
    return 0;
  };

  const discountPercentage = calculateDiscount();
  const displayPrice = product.discountPrice || product.price;
  const hasDiscount = !!product.discountPrice && product.isFlashSale;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    setIsAddingToCart(true);
    try {
      await addToCart(product.id);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    setIsTogglingWishlist(true);
    try {
      if (isWishlisted) {
        // Find wishlist item to remove
        if (user) {
          const { getWishlistItems } = await import("@/lib/firestore-products");
          const wishlistItems = await getWishlistItems(user.uid);
          const wishlistItem = wishlistItems.find(item => item.productId === product.id);
          if (wishlistItem) {
            await removeFromWishlist(wishlistItem.id);
          }
        } else {
          // For guests, use the local ID format
          await removeFromWishlist(`local-${product.id}`);
        }
      } else {
        await addToWishlist(product.id);
      }
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  return (
    <Card 
      className="group relative overflow-hidden cursor-pointer border-0 shadow-sm hover:shadow-md transition-shadow"
      onClick={onClick}
      data-testid={`product-card-${product.id}`}
    >
      {/* Always visible wishlist heart */}
      <div 
        className="absolute right-3 top-3 z-50 cursor-pointer"
        onClick={handleToggleWishlist}
        data-testid={`button-wishlist-${product.id}`}
        style={{ 
          width: '32px', 
          height: '32px', 
          backgroundColor: 'white', 
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          border: '1px solid #e5e7eb'
        }}
      >
        {isWishlisted ? (
          <Heart 
            style={{ 
              width: '18px', 
              height: '18px', 
              color: '#ef4444', 
              fill: '#ef4444' 
            }} 
          />
        ) : (
          <Heart 
            style={{ 
              width: '18px', 
              height: '18px', 
              color: '#9ca3af', 
              fill: 'none' 
            }} 
          />
        )}
      </div>

      <CardContent className="p-0 bg-white">
        {/* Product Image */}
        <div className="aspect-[4/3] overflow-hidden bg-gray-50 relative">
          <img
            src={product.images?.[0] || product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              console.log('Image failed to load:', img.src);
              // Use a more reliable placeholder service
              img.src = "https://picsum.photos/400/300?random=" + Math.floor(Math.random() * 1000);
            }}
          />
          
          {/* Discount Badge */}
          {hasDiscount && discountPercentage > 0 && (
            <div className="absolute left-2 top-2 z-10">
              <Badge 
                className="bg-red-500 text-white font-bold text-xs px-2 py-1 no-default-hover-elevate"
                data-testid={`badge-discount-${product.id}`}
              >
                -{discountPercentage}%
              </Badge>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-3 bg-white">
          {/* Product Name */}
          <h3 className="font-medium text-sm line-clamp-2 mb-2 text-gray-800">
            {product.name}
          </h3>

          {/* Price */}
          <div className="mb-2">
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-lg font-bold",
                hasDiscount ? "text-red-500" : "text-blue-600"
              )}>
                {formatPrice(displayPrice)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
          </div>

          {/* Flash Sale Countdown */}
          {hasDiscount && product.flashSaleEndDate && (
            <div className="mb-2">
              <CountdownTimer 
                endDate={product.flashSaleEndDate} 
                className="text-xs"
                showIcon={true}
              />
            </div>
          )}

          {/* Add to Cart Button */}
          <Button
            className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-md h-9"
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            data-testid={`button-add-to-cart-${product.id}`}
          >
            {isAddingToCart ? "Adding..." : "Add to Cart"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}