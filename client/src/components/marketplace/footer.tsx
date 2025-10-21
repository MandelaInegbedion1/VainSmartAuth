import { Link } from "wouter";
import { Separator } from "@/components/ui/separator";
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube } from "react-icons/fa";
import { useAuth } from "@/hooks/use-auth";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { userProfile } = useAuth();

  return (
    <footer className="bg-slate-800 text-white mt-12">
      <div className="container mx-auto px-6 py-12">
        {/* Main footer content */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* VainSmart */}
          <div>
            <h3 className="text-xl font-bold mb-4">VainSmart</h3>
            <p className="text-sm text-gray-300 mb-6">
              Your one-stop marketplace for authentic products across Africa. Discover quality items from trusted sellers in Nigeria, Ghana, Kenya, and South Africa.
            </p>
            {/* Social Media Icons */}
            <div className="flex space-x-4">
              <FaFacebook className="w-5 h-5 text-gray-300 hover:text-white cursor-pointer" />
              <FaTwitter className="w-5 h-5 text-gray-300 hover:text-white cursor-pointer" />
              <FaInstagram className="w-5 h-5 text-gray-300 hover:text-white cursor-pointer" />
              <FaYoutube className="w-5 h-5 text-gray-300 hover:text-white cursor-pointer" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-300 hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/category/Electronic%20products" className="text-gray-300 hover:text-white">
                  Electronic products
                </Link>
              </li>
              <li>
                <Link href="/category/Fashion%2FClothing" className="text-gray-300 hover:text-white">
                  Fashion/Clothing
                </Link>
              </li>
              <li>
                <Link href="/category/Food%20%26%20Restaurants" className="text-gray-300 hover:text-white">
                  Food & Restaurants
                </Link>
              </li>
              <li>
                <Link href="/category/Properties%2FRent" className="text-gray-300 hover:text-white">
                  Properties/Rent
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/help" className="text-gray-300 hover:text-white">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="text-gray-300 hover:text-white">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-gray-300 hover:text-white">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-gray-300 hover:text-white">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="text-gray-300 hover:text-white">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link 
                  href="/merchant/register" 
                  className="text-gray-300 hover:text-white"
                  data-testid="link-become-merchant"
                >
                  Become a Merchant
                </Link>
              </li>
              {userProfile?.role === "admin" && (
                <li>
                  <Link 
                    href="/admin" 
                    className="text-gray-300 hover:text-white"
                    data-testid="link-admin-login"
                  >
                    Admin Login
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Us */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Contact Us</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2">
                <span className="text-gray-300">📧</span>
                <span className="text-gray-300">support@vainsmart.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-300">📞</span>
                <span className="text-gray-300">+234 800 123 4567</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-gray-300">📍</span>
                <div className="text-gray-300">
                  <div>Abuja, Nigeria</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-gray-700" />

        {/* Copyright */}
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <p>
            © {currentYear} VainSmart. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms of Service
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}