import { useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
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
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your cart",
        variant: "destructive",
      });
      return;
    }

    setIsAddingToCart(true);
    try {
      await addToCart(product.id);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to manage your wishlist",
        variant: "destructive",
      });
      return;
    }

    setIsTogglingWishlist(true);
    try {
      if (isWishlisted) {
        // Find wishlist item to remove
        const { getWishlistItems } = await import("@/lib/firestore-products");
        const wishlistItems = await getWishlistItems(user.uid);
        const wishlistItem = wishlistItems.find(item => item.productId === product.id);
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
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
      className="group relative overflow-hidden hover-elevate cursor-pointer"
      onClick={onClick}
      data-testid={`product-card-${product.id}`}
    >
      {/* Featured badge */}
      {product.isFeatured && (
        <Badge className="absolute left-2 top-2 z-10 bg-primary">
          Featured
        </Badge>
      )}

      {/* Discount badge */}
      {hasDiscount && (
        <Badge variant="destructive" className="absolute right-2 top-2 z-10">
          -{discountPercent}%
        </Badge>
      )}

      {/* Wishlist button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-12 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 hover:bg-background"
        onClick={handleToggleWishlist}
        disabled={isTogglingWishlist}
        data-testid={`button-wishlist-${product.id}`}
      >
        <Heart 
          className={cn(
            "h-4 w-4",
            isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"
          )} 
        />
      </Button>

      <CardContent className="p-0">
        {/* Product Image */}
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              img.src = "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&q=80";
            }}
          />
        </div>

        {/* Product Info */}
        <div className="p-4">
          {/* Category */}
          <Badge variant="secondary" className="mb-2 text-xs">
            {product.category}
          </Badge>

          {/* Product Name */}
          <h3 className="font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-xs text-muted-foreground">
              ({product.reviewCount})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-bold text-primary">
              ${product.price}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>

          {/* Stock status */}
          {product.stock > 0 ? (
            <p className="text-xs text-green-600 mb-3">
              {product.stock} in stock
            </p>
          ) : (
            <p className="text-xs text-red-600 mb-3">
              Out of stock
            </p>
          )}

          {/* Add to Cart Button */}
          <Button
            className="w-full"
            onClick={handleAddToCart}
            disabled={isAddingToCart || product.stock === 0}
            data-testid={`button-add-to-cart-${product.id}`}
          >
            {isAddingToCart ? (
              "Adding..."
            ) : (
              <>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}