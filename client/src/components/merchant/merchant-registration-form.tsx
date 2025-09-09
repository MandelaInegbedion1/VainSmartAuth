import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Building, User, Upload, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { ObjectUploader } from "@/components/ObjectUploader";
import { createMerchantApplication } from "@/lib/firestore";
import { insertMerchantSchema } from "@shared/schema";

type MerchantFormData = z.infer<typeof insertMerchantSchema>;

interface MerchantRegistrationFormProps {
  onSuccess: () => void;
}

export default function MerchantRegistrationForm({ onSuccess }: MerchantRegistrationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>("");
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<MerchantFormData>({
    resolver: zodResolver(insertMerchantSchema),
    defaultValues: {
      businessName: "",
      businessType: "individual",
      contactFirstName: "",
      contactLastName: "",
      email: "",
      phone: "",
      governmentId: "",
      bankAccountDetails: {
        bankName: "",
        accountNumber: "",
        accountName: "",
        routingNumber: "",
      },
    },
  });

  const onSubmit = async (data: MerchantFormData) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to register as a merchant.",
        variant: "destructive",
      });
      return;
    }

    if (!uploadedFileUrl) {
      toast({
        title: "Government ID required",
        description: "Please upload your government ID document.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Include the uploaded file URL in the government ID field
      const submissionData = {
        ...data,
        governmentId: uploadedFileUrl,
      };
      
      await createMerchantApplication(user.uid, submissionData);
      setIsSuccess(true);
      toast({
        title: "Application submitted successfully!",
        description: "Your merchant application is now under review. We'll notify you via email once it's processed.",
        variant: "default",
      });
      onSuccess();
    } catch (error) {
      console.error("Merchant registration error:", error);
      toast({
        title: "Registration failed",
        description: "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-8">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-foreground">Application Submitted!</h3>
              <p className="text-muted-foreground mt-2">
                Thank you for applying to become a merchant on VainSmart. Our team will review your application 
                and get back to you within 2-3 business days.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="w-6 h-6 text-primary" />
          Become a Merchant
        </CardTitle>
        <CardDescription>
          Join our marketplace and start selling your products or services to customers worldwide.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Business Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-foreground">Business Information</h4>
              
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your business name"
                        data-testid="input-business-name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="businessType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-business-type">
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="individual">Individual</SelectItem>
                        <SelectItem value="organization">Organization</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="contactFirstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact First Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="First name of primary contact"
                          data-testid="input-contact-first-name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactLastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Last Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Last name of primary contact"
                          data-testid="input-contact-last-name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="contact@business.com"
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="+234 123 456 7890"
                          data-testid="input-phone"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Government ID Document *</label>
                  <p className="text-sm text-muted-foreground mb-3">
                    Upload a clear photo or scan of your government-issued ID (National ID, Driver's License, or International Passport)
                  </p>
                  
                  <ObjectUploader
                    accept="image/*,.pdf"
                    onGetUploadParameters={async () => {
                      const response = await fetch('/api/objects/upload', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                      });
                      if (!response.ok) throw new Error('Failed to get upload URL');
                      const data = await response.json();
                      return { method: 'PUT', url: data.uploadURL };
                    }}
                    onComplete={(url) => {
                      setUploadedFileUrl(url);
                      form.setValue('governmentId', url);
                    }}
                    buttonClassName="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Government ID
                  </ObjectUploader>
                  
                  {uploadedFileUrl && (
                    <div className="mt-3 p-3 bg-muted rounded-md">
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="w-4 h-4 text-green-600" />
                        <span className="text-green-600">Document uploaded successfully</span>
                        <Badge variant="secondary">✓ Uploaded</Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bank Account Details */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-foreground">Bank Account Details</h4>
              
              <FormField
                control={form.control}
                name="bankAccountDetails.bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Name of your bank"
                        data-testid="input-bank-name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="bankAccountDetails.accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your account number"
                          data-testid="input-account-number"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bankAccountDetails.accountName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Account holder name"
                          data-testid="input-account-name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="bankAccountDetails.routingNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Routing Number (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Bank routing number (if applicable)"
                        data-testid="input-routing-number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
              data-testid="button-submit-application"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
                  Submitting Application...
                </>
              ) : (
                "Submit Merchant Application"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}