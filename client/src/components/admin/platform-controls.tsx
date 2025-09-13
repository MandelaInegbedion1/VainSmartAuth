import { useState, useEffect } from "react";
import { Settings, Tag, MapPin, CreditCard, MessageSquare, BarChart3, Plus, Edit, Trash } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getCategoriesByCountry } from "@/lib/firestore-products";
import type { Category } from "@shared/schema";

export default function PlatformControls() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoadingCategories(true);
    try {
      // Load categories for Nigeria as default
      const nigeriaCategories = await getCategoriesByCountry("Nigeria");
      setCategories(nigeriaCategories);
    } catch (error) {
      console.error("Error loading categories:", error);
      toast({
        title: "Error",
        description: "Failed to load categories.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const CategoriesSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Product Categories</h3>
          <p className="text-sm text-muted-foreground">Manage product categories across all countries</p>
        </div>
        <Button size="sm" data-testid="button-add-category">
          <Plus className="w-4 h-4 mr-1" />
          Add Category
        </Button>
      </div>

      {isLoadingCategories ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Card key={category.id} className="hover-elevate">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{category.name}</h4>
                    <p className="text-sm text-muted-foreground">{category.country}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost" data-testid={`button-edit-category-${category.id}`}>
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600" data-testid={`button-delete-category-${category.id}`}>
                      <Trash className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <Badge variant={category.isActive ? "default" : "secondary"} className="mt-2">
                  {category.isActive ? "Active" : "Inactive"}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const LocationsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Locations Management</h3>
          <p className="text-sm text-muted-foreground">Manage supported countries, regions, and cities</p>
        </div>
        <Button size="sm" data-testid="button-add-location">
          <Plus className="w-4 h-4 mr-1" />
          Add Location
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Supported Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 border rounded">
                <span>Nigeria</span>
                <Badge variant="default">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-2 border rounded">
                <span>Ghana</span>
                <Badge variant="secondary">Coming Soon</Badge>
              </div>
              <div className="flex items-center justify-between p-2 border rounded">
                <span>Kenya</span>
                <Badge variant="secondary">Coming Soon</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nigeria Regions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 border rounded">
                <span>Lagos</span>
                <Badge variant="default">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-2 border rounded">
                <span>Abuja</span>
                <Badge variant="default">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-2 border rounded">
                <span>Kano</span>
                <Badge variant="default">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const TransactionsSection = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium">Transactions Overview</h3>
        <p className="text-sm text-muted-foreground">Monitor platform transactions and payment processing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦0</div>
            <p className="text-xs text-muted-foreground">Platform fees</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Awaiting fulfillment</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Disputes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Open cases</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No transactions recorded yet.</p>
            <p className="text-sm">Transactions will appear here once users start making purchases.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const DisputesSection = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium">Disputes Management</h3>
        <p className="text-sm text-muted-foreground">Handle customer and merchant disputes</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Open Disputes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Resolved This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Resolution Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">No data yet</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Disputes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No active disputes at this time.</p>
            <p className="text-sm">Customer and merchant disputes will be handled here.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const ReportsSection = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium">Platform Reports</h3>
        <p className="text-sm text-muted-foreground">Generate comprehensive platform analytics and reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" data-testid="button-sales-report">
              <BarChart3 className="w-4 h-4 mr-2" />
              Sales Volume Report
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-revenue-report">
              <CreditCard className="w-4 h-4 mr-2" />
              Revenue Analysis
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-growth-report">
              <BarChart3 className="w-4 h-4 mr-2" />
              Growth Metrics
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-user-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              User Analytics
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Platform Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Total Platform Revenue</label>
                <p className="text-2xl font-bold">₦0</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Growth Rate</label>
                <p className="text-2xl font-bold">-</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Active Users (30 days)</label>
                <p className="text-2xl font-bold">-</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Platform Controls</h2>
        <p className="text-muted-foreground">Manage categories, locations, transactions, disputes, and reports</p>
      </div>

      <Tabs defaultValue="categories" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="categories" className="flex items-center gap-2">
            <Tag className="w-4 h-4" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="locations" className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Locations
          </TabsTrigger>
          <TabsTrigger value="transactions" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Transactions
          </TabsTrigger>
          <TabsTrigger value="disputes" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Disputes
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <CategoriesSection />
        </TabsContent>

        <TabsContent value="locations">
          <LocationsSection />
        </TabsContent>

        <TabsContent value="transactions">
          <TransactionsSection />
        </TabsContent>

        <TabsContent value="disputes">
          <DisputesSection />
        </TabsContent>

        <TabsContent value="reports">
          <ReportsSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}