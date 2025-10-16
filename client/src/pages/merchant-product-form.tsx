import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Upload, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useCategories } from "@/hooks/use-categories";
import { getMerchantByUid } from "@/lib/firestore";
import { createProduct, updateProduct, getProduct } from "@/lib/firestore-products";
import { uploadMultipleFilesToStorage } from "@/lib/firebase-storage";
import { insertProductSchema } from "@shared/schema";
import type { Merchant, InsertProduct, Product } from "@shared/schema";

// Create a simplified form schema for the UI
const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be positive"),
  originalPrice: z.number().optional(),
  categoryId: z.string().min(1, "Category selection is required"),
  stock: z.number().min(0, "Stock must be positive"),
  imageUrl: z.string().optional(),
  status: z.enum(["pending_approval", "published", "rejected", "suspended", "draft"]).default("pending_approval"),
  tags: z.string().optional(),
  isFeatured: z.boolean().default(false),
});

type ProductFormData = z.infer<typeof productFormSchema>;

export default function MerchantProductForm() {
  const [, navigate] = useLocation();
  const params = useParams();
  const isEdit = params?.id && params.id !== "new";
  
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();
const { categories = [] } = useCategories(); // Use the hook properly
  
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [existingProduct, setExistingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    mode: "onChange", // Enable validation on change
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      originalPrice: 0,
      categoryId: categories[0]?.id || "", // Use first category as default
      stock: 0,
      imageUrl: "",
      status: "pending_approval",
      tags: "",
      isFeatured: false,
    },
  });

  // Update categoryId when categories load
  useEffect(() => {
    if (categories.length > 0 && !form.getValues("categoryId")) {
      form.setValue("categoryId", categories[0].id);
    }
  }, [categories, form]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    } else if (!loading && userProfile?.role !== "merchant") {
      toast({
        title: "Access denied",
        description: "You need to be an approved merchant to access this page.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [loading, user, userProfile, navigate, toast]);

  useEffect(() => {
    if (user && userProfile?.role === "merchant") {
      loadMerchant();
      if (isEdit && params?.id) {
        loadExistingProduct(params.id);
      }
    }
  }, [user, userProfile, isEdit, params?.id]);

  const loadMerchant = async () => {
    if (!user) return;
    
    console.log("🔍 DEBUG: loadMerchant called");
    console.log("👤 DEBUG: Current user:", user.uid);
    console.log("📋 DEBUG: User profile:", userProfile);
    
    try {
      const merchantData = await getMerchantByUid(user.uid);
      console.log("🏪 DEBUG: Merchant data found:", merchantData);
      setMerchant(merchantData);
      
      if (!merchantData) {
        console.log("❌ DEBUG: No merchant data found for UID:", user.uid);
        toast({
          title: "Merchant registration required",
          description: "You need to complete merchant registration first.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("❌ DEBUG: Error loading merchant data:", error);
      toast({
        title: "Error loading data",
        description: "There was an error loading your merchant information.",
        variant: "destructive",
      });
    }
  };

  const loadExistingProduct = async (productId: string) => {
    try {
      const product = await getProduct(productId);
      if (product) {
        setExistingProduct(product);
        // Populate form with existing product data
        form.reset({
          name: product.name,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice || 0,
          categoryId: product.categoryId,
          stock: product.stock,
          imageUrl: product.imageUrl,
          status: product.status as "pending_approval" | "published" | "rejected" | "suspended" | "draft",
          tags: product.tags?.join(", ") || "",
          isFeatured: product.isFeatured || false,
        });
      }
    } catch (error) {
      console.error("Error loading product:", error);
      toast({
        title: "Error loading product",
        description: "There was an error loading the product data.",
        variant: "destructive",
      });
    }
  };

  // Handle file selection and upload to Firebase Storage
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImages(true);
    
    try {
      console.log(`📤 Uploading ${files.length} file(s) to Firebase Storage...`);
      
      // Convert FileList to Array
      const filesArray = Array.from(files);
      
      // Upload all files to Firebase Storage
      const downloadURLs = await uploadMultipleFilesToStorage(filesArray, "products/images/");
      
      console.log("✅ All images uploaded successfully:", downloadURLs);
      
      // Add new URLs to existing ones
      setUploadedImageUrls(prev => [...prev, ...downloadURLs]);
      
      // Set the primary image if this is the first upload
      if (uploadedImageUrls.length === 0 && downloadURLs.length > 0) {
        form.setValue("imageUrl", downloadURLs[0]);
      }
      
      toast({
        title: "Images uploaded",
        description: `${downloadURLs.length} image(s) uploaded successfully to Firebase Storage.`,
      });
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("❌ Error uploading images:", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploadingImages(false);
    }
  };

  const removeImage = (index: number) => {
    setUploadedImageUrls(prev => {
      const newUrls = prev.filter((_, i) => i !== index);
      // Update the form's imageUrl if we removed the primary image
      if (index === 0 && newUrls.length > 0) {
        form.setValue("imageUrl", newUrls[0]);
      } else if (newUrls.length === 0) {
        form.setValue("imageUrl", "");
      }
      return newUrls;
    });
  };

  const onSubmit = async (data: ProductFormData) => {
    console.log("📝 Form submitted with data:", data);
    
    if (!merchant || !user) {
      console.log("❌ No merchant or user found:", merchant, user);
      toast({
        title: "Error",
        description: "Authentication or merchant information not found. Please try again.",
        variant: "destructive",
      });
      return;
    }

    console.log("👤 Merchant found:", merchant);
    setIsLoading(true);
    try {
      // Find the selected category to get its name, use first category as default
      const defaultCategory = categories[0];
      const selectedCategory = data.categoryId ? categories.find(cat => cat.id === data.categoryId) : defaultCategory;
      const categoryName = selectedCategory?.name || "General";
      const categoryId = selectedCategory?.id || defaultCategory?.id || "general";
      console.log("📂 Selected category:", selectedCategory, "categoryName:", categoryName);
      
      // Prepare product data
      const primaryImageUrl = data.imageUrl || (uploadedImageUrls.length > 0 ? uploadedImageUrls[0] : "");
      const productData: InsertProduct = {
        name: data.name,
        description: data.description,
        price: data.price,
        originalPrice: data.originalPrice || data.price,
        categoryId: categoryId,
        categoryName: categoryName,
        stock: data.stock,
        imageUrl: primaryImageUrl, // Legacy field for compatibility
        images: uploadedImageUrls.length > 0 ? uploadedImageUrls : [primaryImageUrl].filter(Boolean), // Required array field
        status: data.status,
        deleted: false, // Products are not deleted when created
        merchantId: user.uid, // Use auth.uid as merchantId
        country: "Nigeria", // Default to Nigeria for now
        tags: data.tags ? data.tags.split(",").map(tag => tag.trim()).filter(Boolean) : [],
        isFeatured: data.isFeatured,
        isFlashSale: false, // Default to not a flash sale
        rating: 0,
        reviewCount: 0,
      };
      
      console.log("🚀 About to create product with data:", productData);

      if (isEdit && existingProduct) {
        // Update existing product
        await updateProduct(existingProduct.id, productData);
        toast({
          title: "Product updated",
          description: "Your product has been successfully updated.",
        });
      } else {
        // Create new product
        await createProduct(productData);
        toast({
          title: "Product submitted for review",
          description: "Your product has been submitted and is pending admin approval before it goes live.",
        });
      }
      
      // Navigate back to products list
      navigate("/merchant/products");
    } catch (error) {
      console.error("Error saving product:", error);
      toast({
        title: "Error",
        description: "There was an error saving the product. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || userProfile?.role !== "merchant" || !merchant) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button size="sm" onClick={() => navigate("/merchant/products")} className="bg-blue-600 text-white hover:bg-blue-700">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {isEdit ? "Edit Product" : "Add New Product"}
              </h1>
              <p className="text-muted-foreground">
                {isEdit ? "Update your product details" : "Create a new product listing for your store"}
              </p>
            </div>
          </div>


          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter product name"
                            data-testid="input-product-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe your product in detail"
                            className="min-h-32"
                            data-testid="textarea-product-description"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-product-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product Image URL (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com/image.jpg (or use upload above)"
                              data-testid="input-product-image-url"
                              {...field}
                            />
                          </FormControl>
                          <div className="text-xs text-muted-foreground">
                            You can enter an image URL or upload images above
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Country *</label>
                      <Select value="Nigeria" disabled>
                        <SelectTrigger data-testid="select-product-country">
                          <SelectValue placeholder="Nigeria" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Nigeria">Nigeria</SelectItem>
                          <SelectItem value="Ghana">Ghana</SelectItem>
                          <SelectItem value="Kenya">Kenya</SelectItem>
                          <SelectItem value="South Africa">South Africa</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="text-xs text-muted-foreground">
                        Currently set to Nigeria
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pricing and Inventory */}
              <Card>
                <CardHeader>
                  <CardTitle>Pricing & Inventory</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (₦) *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="0.00"
                              data-testid="input-product-price"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="stock"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Stock Quantity *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              placeholder="0"
                              data-testid="input-product-stock"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Product Images */}
              <Card>
                <CardHeader>
                  <CardTitle>Product Images</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8">
                    <div className="text-center">
                      <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <div className="space-y-2">
                        <p className="text-lg font-medium">Upload Product Images</p>
                        <p className="text-sm text-muted-foreground">
                          Support for PNG, JPG, WEBP. Upload as many images as needed.
                        </p>
                      </div>
                      <div className="mt-4">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileChange}
                          disabled={isUploadingImages}
                          className="hidden"
                          id="product-images-input"
                        />
                        <Button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploadingImages}
                          className="bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {isUploadingImages ? "Uploading to Firebase..." : "Choose Images"}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {uploadedImageUrls.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {uploadedImageUrls.map((imageUrl, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={imageUrl}
                            alt={`Product image ${index + 1}`}
                            className="w-full h-24 object-cover rounded-md border"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="isFeatured"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base text-foreground font-medium">
                            Active Product
                          </FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Make this product visible to customers
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-product-active"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Form Validation Errors Display */}
              {Object.keys(form.formState.errors).length > 0 && (
                <Card className="border-destructive">
                  <CardContent className="pt-6">
                    <div className="text-sm text-destructive space-y-2">
                      <p className="font-semibold">Please fix the following errors:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {Object.entries(form.formState.errors).map(([field, error]) => (
                          <li key={field}>
                            <span className="font-medium capitalize">{field}:</span> {error?.message?.toString()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-4">
                <Button
                  type="button"
                  onClick={() => navigate("/merchant/products")}
                  disabled={isLoading}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  data-testid="button-save-product"
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      {isEdit ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    <>{isEdit ? "Update Product" : "Create Product"}</>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}