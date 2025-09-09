import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight } from "lucide-react";
import cartImage from "@assets/generated_images/Wireframe_shopping_cart_image_6df3b3c5.png";

interface HeroBannerProps {
  onShopNow: () => void;
}

export default function HeroBanner({ onShopNow }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gray-300 py-4 md:py-6">
      <div className="container relative mx-auto px-0 md:px-2">
        <div className="mx-auto max-w-4xl text-center text-gray-700">
          {/* Main heading with shopping cart image */}
          <div className="mb-2">
            <img 
              src={cartImage} 
              alt="Shopping Cart" 
              className="w-48 h-48 md:w-64 md:h-64 mx-auto object-contain"
            />
          </div>
          
          <h1 className="mb-2 text-2xl font-bold tracking-tight md:text-4xl lg:text-5xl text-white">
            Welcome to VainSmart
          </h1>
          
          <p className="mb-4 text-sm md:text-base text-white max-w-2xl mx-auto">
            Discover amazing product here
          </p>

          {/* Shop Now button */}
          <Button 
            size="default" 
            onClick={onShopNow}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 text-base rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
            data-testid="button-shop-now"
          >
            Shop Now
          </Button>

        </div>
      </div>
    </section>
  );
}