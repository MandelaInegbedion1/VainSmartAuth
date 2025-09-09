import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { categories } from "@shared/schema";
import { X } from "lucide-react";

interface SidebarProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export default function Sidebar({ 
  selectedCategory, 
  onCategoryChange, 
  isOpen, 
  onClose, 
  className 
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 md:hidden" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-64 transform border-r bg-background transition-transform duration-300 ease-in-out md:relative md:top-0 md:z-auto md:h-auto md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full",
        className
      )}>
        {/* Mobile close button */}
        <div className="flex h-14 items-center justify-between border-b px-4 md:hidden">
          <h2 className="text-lg font-semibold">Categories</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="h-full">
          <div className="p-4">
            <h3 className="mb-4 text-lg font-semibold hidden md:block">Categories</h3>
            
            <div className="space-y-1">
              {/* All Categories */}
              <Button
                variant={selectedCategory === "all" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => {
                  onCategoryChange("all");
                  onClose(); // Close mobile sidebar
                }}
                data-testid={`category-all`}
              >
                All Categories
              </Button>

              {/* Individual Categories */}
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => {
                    onCategoryChange(category);
                    onClose(); // Close mobile sidebar
                  }}
                  data-testid={`category-${category.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </ScrollArea>
      </aside>
    </>
  );
}