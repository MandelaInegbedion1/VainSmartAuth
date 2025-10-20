import { Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCategories } from "@/hooks/use-categories";
import { Skeleton } from "@/components/ui/skeleton";

export default function BrowseCategories() {
  const { categories, isLoading } = useCategories();

  if (isLoading) {
    return (
      <section className="my-10 px-4">
        <h2 className="text-2xl font-bold mb-4">🗂️ Browse by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </section>
    );
  }

  // Filter active categories only
  const activeCategories = categories.filter(cat => cat.isActive);

  if (activeCategories.length === 0) {
    return null;
  }

  return (
    <section className="my-10 px-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">🗂️ Browse by Category</h2>
        <p className="text-gray-600">Explore products across all categories</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {activeCategories.map((cat) => (
          <Card 
            key={cat.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            data-testid={`card-category-${cat.id}`}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                {cat.icon && <span className="text-2xl">{cat.icon}</span>}
                {!cat.icon && <Package className="h-5 w-5 text-blue-600" />}
                <span>{cat.name}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cat.subcategories && cat.subcategories.length > 0 ? (
                <ul className="text-sm text-gray-700 space-y-1">
                  {cat.subcategories.slice(0, 5).map((sub, i) => (
                    <li
                      key={i}
                      className="hover:text-blue-600 cursor-pointer py-1 border-b border-gray-100 last:border-b-0 transition-colors"
                      data-testid={`subcategory-${cat.id}-${i}`}
                    >
                      {sub}
                    </li>
                  ))}
                  {cat.subcategories.length > 5 && (
                    <li className="text-xs text-gray-400 italic pt-1">
                      +{cat.subcategories.length - 5} more
                    </li>
                  )}
                </ul>
              ) : (
                <p className="text-sm text-gray-400 italic">No subcategories yet</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
