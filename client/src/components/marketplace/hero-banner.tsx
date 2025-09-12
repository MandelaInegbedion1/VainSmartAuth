import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight } from "lucide-react";
import cartImage from "@assets/generated_images/Wireframe_shopping_cart_image_6df3b3c5.png";

interface HeroBannerProps {
  onShopNow: () => void;
}

export default function HeroBanner({ onShopNow }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gray-300 py-4 md:py-6">
      {/* Background Shopping Cart Image - Centered */}
      <div className="absolute inset-0 flex items-center justify-center opacity-60">
        <img 
          src={cartImage} 
          alt="Shopping Cart" 
          className="w-96 h-96 md:w-[500px] md:h-[500px] object-contain"
        />
      </div>
      
      {/* Content Overlay - Centered on top */}
      <div className="relative mx-auto px-4 z-10">
        <div className="flex items-center justify-center min-h-[200px] md:min-h-[260px]">
          <div className="text-center">
            <h1 className="mb-2 text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl text-white">
              Welcome to VainSmart
            </h1>
            
            <p className="mb-3 text-base md:text-lg text-white max-w-xl mx-auto">
              Discover amazing product here
            </p>

            {/* Shop Now button */}
            <Button 
              size="lg" 
              onClick={onShopNow}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
              data-testid="button-shop-now"
            >
              Shop Now
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}