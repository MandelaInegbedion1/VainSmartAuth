import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight } from "lucide-react";
import cartImage from "@assets/generated_images/Wireframe_shopping_cart_image_6df3b3c5.png";

interface HeroBannerProps {
  onShopNow: () => void;
}

export default function HeroBanner({ onShopNow }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gray-300 py-8 md:py-12">
      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center text-gray-700">
          {/* Main heading with shopping cart image */}
          <div className="mb-4">
            <img 
              src={cartImage} 
              alt="Shopping Cart" 
              className="w-24 h-24 md:w-32 md:h-32 mx-auto object-contain"
            />
          </div>
          
          <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl text-white">
            Welcome to VainSmart
          </h1>
          
          <p className="mb-6 text-base md:text-lg text-white max-w-2xl mx-auto">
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