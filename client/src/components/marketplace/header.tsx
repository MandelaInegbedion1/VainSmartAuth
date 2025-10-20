import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, Heart, User, LogOut, Settings, Menu, Package, CheckCircle, Clock, Wallet, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { signOutUser } from "@/lib/auth";
import { getMerchantByUid } from "@/lib/firestore";
import LocationSelector from "@/components/marketplace/location-selector";
import { useToast } from "@/hooks/use-toast";
import { useLocation as useUserLocation } from "@/hooks/use-location";
import type { Merchant } from "@shared/schema";

// Country to domain extension mapping
const COUNTRY_DOMAINS: Record<string, string> = {
  "Nigeria": ".ng",
  "Ghana": ".gh",
  "Kenya": ".ke",
  "South Africa": ".za",
  "Egypt": ".eg",
  "Tanzania": ".tz",
  "Uganda": ".ug",
  "Ethiopia": ".et",
  "Morocco": ".ma",
  "Algeria": ".dz",
  "Tunisia": ".tn",
  "Libya": ".ly",
  "Sudan": ".sd",
  "Senegal": ".sn",
  "Mali": ".ml",
  "Burkina Faso": ".bf",
  "Ivory Coast": ".ci",
  "Guinea": ".gn",
  "Benin": ".bj",
  "Togo": ".tg",
  "Sierra Leone": ".sl",
  "Liberia": ".lr",
  "Niger": ".ne",
  "Mauritania": ".mr",
  "Gambia": ".gm",
  "Rwanda": ".rw",
  "Burundi": ".bi",
  "Somalia": ".so",
  "Cameroon": ".cm",
  "Zimbabwe": ".zw",
  "Zambia": ".zm",
  "Malawi": ".mw",
  "Mozambique": ".mz",
  "Angola": ".ao",
  "Namibia": ".na",
  "Botswana": ".bw",
};

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSearch: () => void;
  onToggleSidebar: () => void;
}

export default function Header({ searchQuery, setSearchQuery, onSearch, onToggleSidebar }: HeaderProps) {
  const [location, navigate] = useLocation();
  const { user, userProfile, refreshUserProfile } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const [merchantStatus, setMerchantStatus] = useState<Merchant | null>(null);
  const { toast } = useToast();
  const { country } = useUserLocation();
  
  // Get country-specific domain extension
  const getCountryDomain = () => {
    if (country && COUNTRY_DOMAINS[country]) {
      return COUNTRY_DOMAINS[country];
    }
    return "";
  };

  useEffect(() => {
    const checkMerchantStatus = async () => {
      if (user && userProfile?.role !== "merchant") {
        try {
          const merchant = await getMerchantByUid(user.uid);
          if (merchant) {
            setMerchantStatus(merchant);
          }
        } catch (error) {
          // User hasn't applied to be a merchant yet
          setMerchantStatus(null);
        }
      }
    };

    checkMerchantStatus();
  }, [user, userProfile]);

  const handleRefreshStatus = async () => {
    await refreshUserProfile();
    window.location.reload();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out. See you again soon!",
        variant: "default",
      });
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
      toast({
        title: "Sign out failed",
        description: "There was an error signing you out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Mobile menu button */}
          <Button 
            variant="ghost" 
            size="icon"
            className="md:hidden"
            onClick={onToggleSidebar}
            data-testid="button-mobile-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Logo and Location Selector */}
          <div className="flex items-center space-x-3">
            <div 
              onClick={() => window.location.href = "/"}
              className="flex items-center space-x-2 cursor-pointer" 
              data-testid="link-homepage"
            >
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
                  <span className="text-white font-bold text-lg">📦</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-blue-600">
                    VainSmart
                  </span>
                </div>
              </div>
            </div>
            
            {/* Location Selector */}
            <LocationSelector />
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-4">
            <div className="flex items-center space-x-0">
              <div className="relative flex-1">
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-4 rounded-r-none border-r-0"
                  data-testid="input-search"
                />
              </div>
              <Button 
                type="submit" 
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 rounded-l-none"
                data-testid="button-search"
              >
                Search
              </Button>
            </div>
          </form>

          {/* Right side icons */}
          <div className="flex items-center space-x-2">
            {/* vStores Button */}
            <Button 
              variant="ghost" 
              className="flex items-center space-x-1 text-black" 
              asChild 
              data-testid="button-vstores"
            >
              <Link href="/vstores">
                <Store className="h-5 w-5 text-black" />
                <span className="text-sm text-black">vStores</span>
              </Link>
            </Button>

            {/* User Account */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-1 text-black" data-testid="button-account-menu">
                    <User className="h-5 w-5 text-black" />
                    <span className="text-sm text-black">Account</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel>
                    Hi, {userProfile?.firstName || user.displayName || "User"}!
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link href="/profile">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/wallet">
                        <Wallet className="mr-2 h-4 w-4" />
                        My Wallet
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders">
                        <Settings className="mr-2 h-4 w-4" />
                        My Orders
                      </Link>
                    </DropdownMenuItem>
                    {userProfile?.role === "merchant" ? (
                      <DropdownMenuItem asChild>
                        <Link href="/merchant/dashboard">
                          <Package className="mr-2 h-4 w-4" />
                          Merchant Dashboard
                        </Link>
                      </DropdownMenuItem>
                    ) : merchantStatus?.approved ? (
                      <DropdownMenuItem onClick={handleRefreshStatus}>
                        <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                        Merchant Approved - Refresh Status
                      </DropdownMenuItem>
                    ) : merchantStatus && !merchantStatus.approved ? (
                      <DropdownMenuItem disabled>
                        <Clock className="mr-2 h-4 w-4 text-orange-600" />
                        Merchant Application Pending
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem asChild>
                        <Link href="/merchant/register">
                          <Package className="mr-2 h-4 w-4" />
                          Apply to be a Merchant
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-1 text-black" data-testid="button-account-menu">
                    <User className="h-5 w-5 text-black" />
                    <span className="text-sm text-black">Account</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel>Sign In / Register</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link href="/login">
                        <User className="mr-2 h-4 w-4" />
                        Sign In
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/register">
                        <User className="mr-2 h-4 w-4" />
                        Register
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Wishlist */}
            <Button variant="ghost" className="flex items-center space-x-1 text-black" asChild data-testid="button-wishlist">
              <Link href="/wishlist">
                <div className="relative">
                  <Heart className="h-5 w-5 text-black" />
                  {wishlistCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {wishlistCount}
                    </Badge>
                  )}
                </div>
                <span className="text-sm text-black">Wishlist</span>
              </Link>
            </Button>

            {/* Cart */}
            <Button variant="ghost" className="flex items-center space-x-1 text-black" asChild data-testid="button-cart">
              <Link href="/cart">
                <div className="relative">
                  <ShoppingCart className="h-5 w-5 text-black" />
                  {cartCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {cartCount}
                    </Badge>
                  )}
                </div>
                <span className="text-sm text-black">Cart</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}