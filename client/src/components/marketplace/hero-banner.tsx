import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowRight } from "lucide-react";

interface HeroBannerProps {
  onShopNow: () => void;
}

export default function HeroBanner({ onShopNow }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-blue-700 py-16 md:py-24">
      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center text-white">
          {/* Main heading with shopping cart emoji */}
          <div className="mb-6">
            <span className="text-6xl md:text-8xl">🛒</span>
          </div>
          
          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
            Welcome to VainSmart
          </h1>
          
          <p className="mb-8 text-lg md:text-xl text-blue-100 max-w-2xl mx-auto">
            Discover amazing products from verified merchants worldwide. 
            Shop with confidence and enjoy fast, secure delivery.
          </p>

          {/* Shop Now button */}
          <Button 
            size="lg" 
            variant="secondary"
            onClick={onShopNow}
            className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
            data-testid="button-shop-now"
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            Shop Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          {/* Features */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-2 text-3xl">⚡</div>
              <h3 className="font-semibold">Fast Delivery</h3>
              <p className="text-sm text-blue-100">Quick and reliable shipping</p>
            </div>
            <div className="text-center">
              <div className="mb-2 text-3xl">🛡️</div>
              <h3 className="font-semibold">Secure Shopping</h3>
              <p className="text-sm text-blue-100">Protected payments & data</p>
            </div>
            <div className="text-center">
              <div className="mb-2 text-3xl">🎯</div>
              <h3 className="font-semibold">Quality Products</h3>
              <p className="text-sm text-blue-100">Verified merchants & reviews</p>
            </div>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
    </section>
  );
}