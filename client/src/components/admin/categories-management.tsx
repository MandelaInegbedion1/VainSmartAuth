import { useState, useEffect } from "react";
import { Plus, Edit, Trash, Tag, RefreshCw, Globe } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { getAllCategories, createCategory, updateCategory, deleteCategory, replaceCategoriesForCountry, replaceAllCategories } from "@/lib/firestore-products";
import type { Category } from "@shared/schema";

export default function CategoriesManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);
  const [isReplacingAll, setIsReplacingAll] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  // Form states
  const [newCategory, setNewCategory] = useState({
    name: "",
    country: "Nigeria",
    description: "",
    isActive: true
  });

  const [editCategory, setEditCategory] = useState({
    name: "",
    description: "",
    isActive: true
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const allCategories = await getAllCategories();
      setCategories(allCategories);
    } catch (error) {
      console.error("Error loading categories:", error);
      toast({
        title: "Error",
        description: "Failed to load categories.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategory.name.trim()) {
      toast({
        title: "Error",
        description: "Category name is required.",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      await createCategory({
        name: newCategory.name.trim(),
        country: newCategory.country,
        description: newCategory.description.trim() || `${newCategory.name} products available in ${newCategory.country}`,
        isActive: newCategory.isActive
      });
      
      toast({
        title: "Category Created",
        description: `Category "${newCategory.name}" has been created successfully.`,
      });

      // Reset form
      setNewCategory({
        name: "",
        country: "Nigeria",
        description: "",
        isActive: true
      });
      setIsCreateDialogOpen(false);
      await loadCategories();
    } catch (error) {
      console.error("Error creating category:", error);
      toast({
        title: "Error",
        description: "Failed to create category. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditCategory = async () => {
    if (!selectedCategory || !editCategory.name.trim()) {
      return;
    }

    try {
      await updateCategory(selectedCategory.id, {
        name: editCategory.name.trim(),
        description: editCategory.description.trim(),
        isActive: editCategory.isActive
      });
      
      toast({
        title: "Category Updated",
        description: `Category "${editCategory.name}" has been updated successfully.`,
      });

      setIsEditDialogOpen(false);
      setSelectedCategory(null);
      await loadCategories();
    } catch (error) {
      console.error("Error updating category:", error);
      toast({
        title: "Error",
        description: "Failed to update category. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (!confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteCategory(category.id);
      
      toast({
        title: "Category Deleted",
        description: `Category "${category.name}" has been deleted successfully.`,
      });

      await loadCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast({
        title: "Error",
        description: "Failed to delete category. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (category: Category) => {
    setSelectedCategory(category);
    setEditCategory({
      name: category.name,
      description: category.description || "",
      isActive: category.isActive
    });
    setIsEditDialogOpen(true);
  };

  const handleReplaceCategories = async () => {
    if (!confirm("This will DELETE all existing categories for Nigeria and create NEW categories. Are you sure?")) {
      return;
    }

    setIsReplacing(true);
    try {
      await replaceCategoriesForCountry("Nigeria");
      
      toast({
        title: "Categories Replaced Successfully",
        description: "All old categories have been deleted and new categories have been created for Nigeria.",
      });

      await loadCategories();
    } catch (error) {
      console.error("Error replacing categories:", error);
      toast({
        title: "Error",
        description: "Failed to replace categories. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsReplacing(false);
    }
  };

  const handleReplaceAllCategories = async () => {
    if (!confirm("⚠️ This will DELETE all existing categories for ALL COUNTRIES and create NEW 12 categories everywhere. This cannot be undone. Are you absolutely sure?")) {
      return;
    }

    setIsReplacingAll(true);
    try {
      await replaceAllCategories();
      
      toast({
        title: "All Categories Replaced Successfully!",
        description: "Old categories have been deleted and new 12 categories have been created for all countries.",
      });

      await loadCategories();
    } catch (error) {
      console.error("Error replacing all categories:", error);
      toast({
        title: "Error",
        description: "Failed to replace categories for all countries. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsReplacingAll(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Category Management
            </CardTitle>
            <CardDescription>
              Manage product categories across all countries ({categories.length} total)
            </CardDescription>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleReplaceAllCategories} 
              disabled={isReplacingAll}
              data-testid="button-replace-all-categories"
              className="bg-green-600 text-white hover:bg-green-700"
            >
              <Globe className={`w-4 h-4 mr-2 ${isReplacingAll ? 'animate-spin' : ''}`} />
              {isReplacingAll ? "Replacing All..." : "Replace All Countries"}
            </Button>
            
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-category">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Category
                </Button>
              </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Category</DialogTitle>
                <DialogDescription>
                  Add a new product category to the platform.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input
                    id="categoryName"
                    placeholder="e.g. Electronics, Fashion, Home & Garden"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="categoryCountry">Country</Label>
                  <Input
                    id="categoryCountry"
                    value={newCategory.country}
                    onChange={(e) => setNewCategory({ ...newCategory, country: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Textarea
                    id="categoryDescription"
                    placeholder="Category description (optional)"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="categoryActive"
                    checked={newCategory.isActive}
                    onCheckedChange={(checked) => setNewCategory({ ...newCategory, isActive: checked })}
                  />
                  <Label htmlFor="categoryActive">Active</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateCategory} disabled={isCreating}>
                    {isCreating ? "Creating..." : "Create Category"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {categories.length === 0 ? (
            <div className="text-center py-8">
              <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No categories found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <Card key={category.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{category.name}</h4>
                        <p className="text-xs text-muted-foreground">{category.country}</p>
                        {category.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => openEditDialog(category)}
                          data-testid={`button-edit-category-${category.id}`}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-red-600"
                          onClick={() => handleDeleteCategory(category)}
                          data-testid={`button-delete-category-${category.id}`}
                        >
                          <Trash className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <Badge variant={category.isActive ? "default" : "secondary"}>
                      {category.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>
              Update the category information.
            </DialogDescription>
          </DialogHeader>
          {selectedCategory && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editCategoryName">Category Name</Label>
                <Input
                  id="editCategoryName"
                  value={editCategory.name}
                  onChange={(e) => setEditCategory({ ...editCategory, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCategoryDescription">Description</Label>
                <Textarea
                  id="editCategoryDescription"
                  value={editCategory.description}
                  onChange={(e) => setEditCategory({ ...editCategory, description: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="editCategoryActive"
                  checked={editCategory.isActive}
                  onCheckedChange={(checked) => setEditCategory({ ...editCategory, isActive: checked })}
                />
                <Label htmlFor="editCategoryActive">Active</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleEditCategory}>
                  Update Category
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}