import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight } from "lucide-react";
import cartImage from "@assets/generated_images/Wireframe_shopping_cart_image_6df3b3c5.png";

interface HeroBannerProps {
  onShopNow: () => void;
}

export default function HeroBanner({ onShopNow }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gray-300 py-16 md:py-24">
      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center text-gray-700">
          {/* Main heading with shopping cart image */}
          <div className="mb-6">
            <img 
              src={cartImage} 
              alt="Shopping Cart" 
              className="w-32 h-32 md:w-48 md:h-48 mx-auto object-contain"
            />
          </div>
          
          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl text-white">
            Welcome to ShopAll
          </h1>
          
          <p className="mb-8 text-lg md:text-xl text-white max-w-2xl mx-auto">
            Discover amazing product here
          </p>

          {/* Shop Now button */}
          <Button 
            size="lg" 
            onClick={onShopNow}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
            data-testid="button-shop-now"
          >
            Shop Now
          </Button>

        </div>
      </div>
    </section>
  );
}