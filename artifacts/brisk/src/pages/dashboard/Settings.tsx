import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useGetProfile, useUpdateProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProfileQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { useUser } from "@clerk/react";

export default function Settings() {
  const { data: profile } = useGetProfile();
  const { user } = useUser();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateProfile.mutate({ data: { name: fd.get("name") as string, role: fd.get("role") as string } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        toast({ title: "Profile updated successfully" });
      }
    });
  };

  const handleManageAccount = () => {
    window.open(`${window.location.origin}/user`, "_blank"); // Assuming Clerk user profile is accessible or uses standard component. Or better, just direct them.
    // In Clerk, you usually use <UserProfile /> or link to an account portal.
    alert("In a real app, this would open the Clerk UserProfile modal or portal.");
  };

  return (
    <DashboardLayout title="Settings">
      <Tabs defaultValue="profile" className="max-w-3xl">
        <TabsList className="mb-8">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-0">
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
            <div className="p-6 border-b border-[#EAEAEA]">
              <h2 className="text-lg font-bold text-foreground">Personal Information</h2>
              <p className="text-sm text-muted-foreground mt-1">Update your photo and personal details here.</p>
            </div>
            <div className="p-6">
              <form onSubmit={handleSaveProfile} className="space-y-8">
                <div className="flex items-center gap-6 pb-8 border-b border-[#EAEAEA]">
                  <Avatar className="w-24 h-24 border-2 border-[#EAEAEA] shadow-sm">
                    <AvatarImage src={user?.imageUrl || ''} />
                    <AvatarFallback className="bg-[#F7F7F7] text-primary text-2xl font-bold">{profile?.name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <Button variant="outline" type="button" className="mb-2">Change Avatar</Button>
                    <p className="text-xs text-muted-foreground">Managed via Clerk.</p>
                  </div>
                </div>
                
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Full Name</label>
                    <Input name="name" defaultValue={profile?.name} required className="bg-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Role / Title</label>
                    <Input name="role" defaultValue={profile?.role} className="bg-white" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-foreground">Email Address</label>
                    <Input value={user?.primaryEmailAddress?.emailAddress || profile?.email || ""} disabled className="bg-[#F7F7F7] text-muted-foreground border-[#EAEAEA]" />
                    <p className="text-xs text-muted-foreground font-medium mt-1">Email is tied to your authentication account and cannot be changed here.</p>
                  </div>
                </div>
                
                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={updateProfile.isPending}>
                    {updateProfile.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="appearance" className="mt-0">
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
            <div className="p-6 border-b border-[#EAEAEA]">
              <h2 className="text-lg font-bold text-foreground">Theme Preferences</h2>
              <p className="text-sm text-muted-foreground mt-1">Customize how Brisk looks on your device.</p>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between py-4 border border-[#EAEAEA] rounded-lg px-4 bg-[#F7F7F7]">
                <div>
                  <h4 className="font-bold text-sm text-foreground">Dark Mode</h4>
                  <p className="text-sm text-muted-foreground">Brisk currently uses a unified light aesthetic. Dark mode is coming soon.</p>
                </div>
                <Switch disabled checked={false} />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-0">
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
            <div className="p-6 border-b border-[#EAEAEA] flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Account Security</h2>
                <p className="text-sm text-muted-foreground">Manage your password and authentication methods.</p>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg p-6 text-center max-w-md mx-auto my-4">
                <ShieldCheck className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-bold text-foreground mb-2">Secure Authentication</h3>
                <p className="text-sm text-muted-foreground mb-6">Your password, 2FA, and active sessions are securely managed by Clerk.</p>
                <Button onClick={handleManageAccount} variant="outline" className="w-full bg-white">
                  Manage Account Security <ExternalLink className="w-4 h-4 ml-2 opacity-50" />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
