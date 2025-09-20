import { useWishlist } from "@/hooks/use-wishlist";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function Wishlist() {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = async (item: any) => {
    try {
      await addToCart(item.productId);
      
      toast({
        title: "Added to cart", 
        description: `${item.product?.name || 'Item'} has been added to your cart.`,
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFromWishlist = (itemId: string, itemName: string) => {
    removeFromWishlist(itemId);
    toast({
      title: "Removed from wishlist",
      description: `${itemName} has been removed from your wishlist.`,
      variant: "default",
    });
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Shop
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="heading-wishlist">My Wishlist</h1>
            <p className="text-muted-foreground mt-1">Items you've saved for later</p>
          </div>
        </div>

        <Card className="max-w-md mx-auto text-center" data-testid="card-empty-wishlist">
          <CardContent className="pt-6">
            <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-6">
              Start browsing and save items you like to your wishlist!
            </p>
            <Button asChild data-testid="button-start-shopping">
              <Link href="/">
                Start Shopping
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm" data-testid="button-back-home">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Shop
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-wishlist">My Wishlist</h1>
          <p className="text-muted-foreground mt-1">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlistItems.map((item) => (
          <Card key={item.id} className="hover-elevate" data-testid={`card-wishlist-item-${item.id}`}>
            <CardHeader className="p-0">
              <div className="aspect-square relative overflow-hidden rounded-t-lg">
                <img
                  src={item.product?.imageUrl || "/api/placeholder/300/300"}
                  alt={item.product?.name || "Product"}
                  className="object-cover w-full h-full"
                  data-testid={`img-product-${item.id}`}
                />
                {item.product?.status && (
                  <Badge 
                    className="absolute top-2 right-2" 
                    variant={item.product.status === "active" ? "default" : "secondary"}
                  >
                    {item.product.status}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 bg-white">
              <h3 className="font-semibold text-lg mb-2 line-clamp-2" data-testid={`text-product-name-${item.id}`}>
                {item.product?.name || "Product"}
              </h3>
              <p className="text-2xl font-bold text-primary mb-4" data-testid={`text-price-${item.id}`}>
                ₦{item.product?.price?.toFixed(2) || "0.00"}
              </p>
              <div className="flex gap-2">
                <Button 
                  className="flex-1" 
                  onClick={() => handleAddToCart(item)}
                  data-testid={`button-add-to-cart-${item.id}`}
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Add to Cart
                </Button>
                <Button 
                  variant="default" 
                  size="icon"
                  className="bg-blue-500 hover:bg-blue-600 text-white"
                  onClick={() => handleRemoveFromWishlist(item.id, item.product?.name || "Product")}
                  data-testid={`button-remove-wishlist-${item.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}