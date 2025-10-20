// Import React hooks for state management
import { useState } from "react";
// Import lucide icons for UI elements
import { User, Mail, Phone, MapPin, UserX, UserCheck, Search, Eye } from "lucide-react";
// Import UI components from shadcn/ui library
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
// Import toast hook for displaying notifications
import { useToast } from "@/hooks/use-toast";
// Import Firestore functions for user management operations
import { suspendUser, reactivateUser, searchUsers } from "@/lib/firestore";
// Import TypeScript type definition for user profile
import type { UserProfile } from "@shared/schema";

// TypeScript interface defining the props for UsersManagement component
interface UsersManagementProps {
  users: UserProfile[]; // Array of all users to display
  onUpdate: () => void; // Callback function to refresh data after changes
  currentAdminUid: string; // UID of the currently logged-in admin
}

// Main component for admin user management
export default function UsersManagement({ users, onUpdate, currentAdminUid }: UsersManagementProps) {
  // State: Search term for filtering users
  const [searchTerm, setSearchTerm] = useState("");
  // State: Filtered list of users based on search
  const [filteredUsers, setFilteredUsers] = useState(users);
  // State: Currently selected user for actions (suspend/reactivate)
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  // State: Reason provided when suspending a user
  const [suspensionReason, setSuspensionReason] = useState("");
  // State: Loading indicator for async operations
  const [isLoading, setIsLoading] = useState(false);
  // Get toast notification function
  const { toast } = useToast();

  // Event Handler: Search users by name, email, or phone
  const handleSearch = async () => {
    // If search term is empty, show all users
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }

    try {
      // Try server-side search using Firestore query
      const results = await searchUsers(searchTerm);
      setFilteredUsers(results);
    } catch (error) {
      console.error("Error searching users:", error);
      // Fallback to client-side search if server search fails
      const clientResults = users.filter(user => 
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(clientResults);
    }
  };

  // Event Handler: Suspend a user account with a reason
  const handleSuspendUser = async (user: UserProfile) => {
    // Validation: Suspension reason is required
    if (!suspensionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for suspension.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Call Firestore function to suspend user
      await suspendUser(user.uid, currentAdminUid, suspensionReason);
      toast({
        title: "User suspended",
        description: `${user.firstName} ${user.lastName} has been suspended.`,
      });
      // Reset form state
      setSuspensionReason("");
      setSelectedUser(null);
      // Trigger parent component refresh
      onUpdate();
    } catch (error) {
      console.error("Error suspending user:", error);
      toast({
        title: "Error",
        description: "Failed to suspend user. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Event Handler: Reactivate a suspended user account
  const handleReactivateUser = async (user: UserProfile) => {
    setIsLoading(true);
    try {
      // Call Firestore function to reactivate user
      await reactivateUser(user.uid, currentAdminUid);
      toast({
        title: "User reactivated",
        description: `${user.firstName} ${user.lastName} has been reactivated.`,
      });
      // Trigger parent component refresh
      onUpdate();
    } catch (error) {
      console.error("Error reactivating user:", error);
      toast({
        title: "Error",
        description: "Failed to reactivate user. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Computed Values: Filter users by role and status for display stats
  const customers = filteredUsers.filter(user => user.role === "customer");
  const merchants = filteredUsers.filter(user => user.role === "merchant");
  const admins = filteredUsers.filter(user => user.role === "admin");
  const suspendedUsers = filteredUsers.filter(user => (user as any).status === "suspended");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Users Management</h2>
          <p className="text-muted-foreground">Manage all registered users on the platform</p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Search Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Search by email, phone, or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              data-testid="input-search-users"
            />
            <Button onClick={handleSearch} data-testid="button-search-users" className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700">
              <Search className="w-4 h-4" />
            </Button>
            <Button 
              onClick={() => {
                setSearchTerm("");
                setFilteredUsers(users);
              }}
              className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
            >
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredUsers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{customers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Merchants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{merchants.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Suspended</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{suspendedUsers.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>All Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div
                key={user.uid}
                className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{user.firstName} {user.lastName}</h3>
                      <Badge 
                        variant={
                          user.role === "admin" ? "default" : 
                          user.role === "merchant" ? "secondary" : "outline"
                        }
                        className={user.role === "admin" ? "bg-blue-600 text-white" : ""}
                      >
                        {user.role}
                      </Badge>
                      {(user as any).status === "suspended" && (
                        <Badge variant="destructive" className="bg-red-600 text-white">Suspended</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {user.email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {user.phone}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {user.address.city}, {user.address.country}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700" size="sm" data-testid={`button-view-user-${user.uid}`}>
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>User Profile</DialogTitle>
                        <DialogDescription>
                          Detailed information for {user.firstName} {user.lastName}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Name</label>
                            <p>{user.firstName} {user.lastName}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Role</label>
                            <p>{user.role}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Email</label>
                            <p>{user.email}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Phone</label>
                            <p>{user.phone}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                            <p>{user.dob}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Joined</label>
                            <p>{new Date(user.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Address</label>
                          <p>{user.address.city}, {user.address.region}, {user.address.country}</p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {user.uid !== currentAdminUid && (
                    <>
                      {(user as any).status === "suspended" ? (
                        <Button
                          onClick={() => handleReactivateUser(user)}
                          disabled={isLoading}
                          size="sm"
                          className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                          data-testid={`button-reactivate-user-${user.uid}`}
                        >
                          <UserCheck className="w-4 h-4 mr-1" />
                          Reactivate
                        </Button>
                      ) : (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                              onClick={() => setSelectedUser(user)}
                              data-testid={`button-suspend-user-${user.uid}`}
                            >
                              <UserX className="w-4 h-4 mr-1" />
                              Suspend
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Suspend User</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to suspend {user.firstName} {user.lastName}? This will prevent them from accessing the platform.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium">Reason for suspension</label>
                                <Textarea
                                  placeholder="Enter the reason for suspending this user..."
                                  value={suspensionReason}
                                  onChange={(e) => setSuspensionReason(e.target.value)}
                                  data-testid="textarea-suspension-reason"
                                />
                              </div>
                              <div className="flex gap-2 justify-end">
                                <DialogClose asChild>
                                  <Button
                                    onClick={() => {
                                      setSelectedUser(null);
                                      setSuspensionReason("");
                                    }}
                                    className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                                  >
                                    Cancel
                                  </Button>
                                </DialogClose>
                                <Button
                                  onClick={() => handleSuspendUser(user)}
                                  disabled={isLoading}
                                  data-testid="button-confirm-suspend"
                                  className="!bg-blue-600 !text-white !border-blue-600 hover:!bg-blue-700"
                                >
                                  {isLoading ? "Suspending..." : "Suspend User"}
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}

            {filteredUsers.length === 0 && (
              <div className="text-center py-8">
                <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No users found matching your criteria.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}