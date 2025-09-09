import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight } from "lucide-react";
import cartImage from "@assets/generated_images/Wireframe_shopping_cart_image_6df3b3c5.png";

interface HeroBannerProps {
  onShopNow: () => void;
}

export default function HeroBanner({ onShopNow }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gray-300 py-8 md:py-12">
      {/* Background Shopping Cart Image */}
      <div className="absolute left-0 bottom-0 w-1/2 h-full flex items-end justify-center opacity-80">
        <img 
          src={cartImage} 
          alt="Shopping Cart" 
          className="w-48 h-48 md:w-64 md:h-64 object-contain"
        />
      </div>
      
      {/* Content Overlay */}
      <div className="relative mx-auto px-4">
        <div className="flex items-center min-h-[300px]">
          <div className="w-full text-center md:text-right md:w-1/2 md:ml-auto">
            <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl text-white">
              Welcome to VainSmart
            </h1>
            
            <p className="mb-6 text-base md:text-lg text-white max-w-xl mx-auto md:mx-0 md:ml-auto">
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