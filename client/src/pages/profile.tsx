import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertUserProfileSchema } from "@shared/schema";
import { z } from "zod";
import { useState, useEffect } from "react";
import { updateUserProfile } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Phone, Calendar, MapPin, Edit3, Save, X } from "lucide-react";
import { getContinents, getRegions, getCountries, getCities } from "@/data/address-data";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const profileSchema = insertUserProfileSchema.omit({ uid: true });

type ProfileFormData = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user, userProfile, refreshUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Address dropdown state
  const [selectedContinent, setSelectedContinent] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      dob: "",
      address: {
        continent: "",
        region: "",
        country: "",
        city: "",
      },
    },
  });

  useEffect(() => {
    if (userProfile) {
      const { uid, fullName, role, status, createdAt, updatedAt, suspendedAt, suspensionReason, reactivatedAt, reactivationReason, ...profileData } = userProfile;
      form.reset(profileData);
      setSelectedContinent(profileData.address.continent);
      setSelectedRegion(profileData.address.region);
      setSelectedCountry(profileData.address.country);
    }
  }, [userProfile, form]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!user) return;

    setIsLoading(true);
    try {
      await updateUserProfile(user.uid, data);
      await refreshUserProfile();
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully!",
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Failed to update your profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (userProfile) {
      const { uid, fullName, role, status, createdAt, updatedAt, suspendedAt, suspensionReason, reactivatedAt, reactivationReason, ...profileData } = userProfile;
      form.reset(profileData);
      setSelectedContinent(profileData.address.continent);
      setSelectedRegion(profileData.address.region);
      setSelectedCountry(profileData.address.country);
    }
    setIsEditing(false);
  };

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-profile">My Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your personal information and preferences</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={userProfile.status === "active" ? "default" : "destructive"} data-testid={`badge-status-${userProfile.status}`}>
            {userProfile.status === "active" ? "Active" : "Suspended"}
          </Badge>
          <Badge variant="outline" data-testid={`badge-role-${userProfile.role}`}>
            {userProfile.role === "customer" ? "Customer" : userProfile.role === "merchant" ? "Merchant" : "Admin"}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Personal Information Card */}
        <Card data-testid="card-personal-info">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                </CardTitle>
                <CardDescription>Your basic profile information</CardDescription>
              </div>
              {!isEditing ? (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setIsEditing(true)}
                  data-testid="button-edit-profile"
                >
                  <Edit3 className="w-4 h-4 mr-1" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleCancel}
                    disabled={isLoading}
                    data-testid="button-cancel-edit"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={form.handleSubmit(onSubmit)}
                    disabled={isLoading}
                    data-testid="button-save-profile"
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-1" />
                    ) : (
                      <Save className="w-4 h-4 mr-1" />
                    )}
                    Save
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="First name"
                            disabled={!isEditing}
                            data-testid="input-first-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Last name"
                            disabled={!isEditing}
                            data-testid="input-last-name"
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
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="your@email.com"
                          disabled={!isEditing}
                          data-testid="input-email"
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
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder="Phone number"
                            disabled={!isEditing}
                            data-testid="input-phone"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dob"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            disabled={!isEditing}
                            data-testid="input-dob"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Address Information Card */}
        <Card data-testid="card-address-info">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Address Information
            </CardTitle>
            <CardDescription>Your location details</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="address.continent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Continent</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          if (isEditing) {
                            field.onChange(value);
                            setSelectedContinent(value);
                            setSelectedRegion("");
                            setSelectedCountry("");
                            form.setValue("address.region", "");
                            form.setValue("address.country", "");
                            form.setValue("address.city", "");
                          }
                        }} 
                        value={field.value}
                        disabled={!isEditing}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-continent">
                            <SelectValue placeholder="Select continent" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getContinents().map((continent) => (
                            <SelectItem key={continent.value} value={continent.value}>
                              {continent.label}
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
                  name="address.region"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Region</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          if (isEditing) {
                            field.onChange(value);
                            setSelectedRegion(value);
                            setSelectedCountry("");
                            form.setValue("address.country", "");
                            form.setValue("address.city", "");
                          }
                        }} 
                        value={field.value}
                        disabled={!isEditing || !selectedContinent}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-region">
                            <SelectValue placeholder="Select region" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getRegions(selectedContinent).map((region) => (
                            <SelectItem key={region.value} value={region.value}>
                              {region.label}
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
                  name="address.country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          if (isEditing) {
                            field.onChange(value);
                            setSelectedCountry(value);
                            form.setValue("address.city", "");
                          }
                        }} 
                        value={field.value}
                        disabled={!isEditing || !selectedRegion}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-country">
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getCountries(selectedContinent, selectedRegion).map((country) => (
                            <SelectItem key={country.value} value={country.value}>
                              {country.label}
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
                  name="address.city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!isEditing || !selectedCountry}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-city">
                            <SelectValue placeholder="Select city" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getCities(selectedContinent, selectedRegion, selectedCountry).map((city) => (
                            <SelectItem key={city.value} value={city.value}>
                              {city.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </Form>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card data-testid="card-account-info">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your account status and registration details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Account Status</Label>
                <p className="mt-1" data-testid="text-account-status">
                  <Badge variant={userProfile.status === "active" ? "default" : "destructive"}>
                    {userProfile.status === "active" ? "Active Account" : "Account Suspended"}
                  </Badge>
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Account Role</Label>
                <p className="mt-1" data-testid="text-account-role">
                  <Badge variant="outline">
                    {userProfile.role === "customer" ? "Customer" : 
                     userProfile.role === "merchant" ? "Merchant" : 
                     userProfile.role === "admin" ? "Administrator" : userProfile.role}
                  </Badge>
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Member Since</Label>
                <p className="mt-1" data-testid="text-member-since">
                  {new Date(userProfile.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  })}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Last Updated</Label>
                <p className="mt-1" data-testid="text-last-updated">
                  {new Date(userProfile.updatedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}