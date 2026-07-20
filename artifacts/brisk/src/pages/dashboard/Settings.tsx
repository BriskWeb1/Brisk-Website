import React from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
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
    window.open(`${window.location.origin}/user`, "_blank");
    alert("In a real app, this would open the Clerk UserProfile modal or portal.");
  };

  return (
    <DashboardLayout title="Settings">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Configuration</p>
          <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Settings</h1>
        </div>

        <Tabs defaultValue="profile" className="max-w-3xl">
          <TabsList className="mb-8">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-0">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
                <div>
                  <h2 className="text-[13px] font-bold text-[#111]">Personal Information</h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">Update your photo and personal details here.</p>
                </div>
              </div>
              <div className="p-6">
                <form onSubmit={handleSaveProfile} className="space-y-8">
                  <div className="flex items-center gap-6 pb-8 border-b border-[#F3F4F6]">
                    <Avatar className="w-20 h-20 border-2 border-[#E5E7EB]">
                      <AvatarImage src={user?.imageUrl || ''} />
                      <AvatarFallback className="bg-[#F7F7F7] text-gray-600 text-2xl font-bold">{profile?.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div>
                      <motion.button
                        whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        className="bg-white border border-[#E5E7EB] text-gray-700 rounded-xl px-4 py-2 text-[13px] font-semibold mb-2 block"
                      >
                        Change Avatar
                      </motion.button>
                      <p className="text-[11px] text-gray-400">Managed via Clerk.</p>
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-[13px] font-semibold text-gray-700">Full Name</label>
                      <Input name="name" defaultValue={profile?.name} required className="bg-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[13px] font-semibold text-gray-700">Role / Title</label>
                      <Input name="role" defaultValue={profile?.role} className="bg-white" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[13px] font-semibold text-gray-700">Email Address</label>
                      <Input
                        value={user?.primaryEmailAddress?.emailAddress || profile?.email || ""}
                        disabled
                        className="bg-[#FAFAFA] text-gray-400 border-[#E5E7EB]"
                      />
                      <p className="text-[11px] font-medium mt-1 text-gray-400">Email is tied to your authentication account and cannot be changed here.</p>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <motion.button
                      whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="bg-[#111111] text-white rounded-xl px-4 py-2 text-[13px] font-semibold disabled:opacity-50"
                      disabled={updateProfile.isPending}
                    >
                      {updateProfile.isPending ? "Saving..." : "Save Changes"}
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="appearance" className="mt-0">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
                <div>
                  <h2 className="text-[13px] font-bold text-[#111]">Theme Preferences</h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">Customize how Brisk looks on your device.</p>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between py-4 px-4 bg-[#FAFAFA] rounded-2xl border border-[#E5E7EB]">
                  <div>
                    <h4 className="text-[13px] font-bold text-gray-700">Dark Mode</h4>
                    <p className="text-[13px] text-gray-400 mt-0.5">Brisk currently uses a unified light aesthetic. Dark mode is coming soon.</p>
                  </div>
                  <Switch disabled checked={false} />
                </div>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="security" className="mt-0">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F3F4F6]">
                <div className="w-9 h-9 rounded-xl bg-[#F7F7F7] border border-[#E5E7EB] flex items-center justify-center text-gray-600">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#111]">Account Security</h2>
                  <p className="text-[11px] text-gray-400">Manage your password and authentication methods.</p>
                </div>
              </div>
              <div className="p-6">
                <div className="bg-[#FAFAFA] rounded-2xl p-8 text-center max-w-md mx-auto border border-[#E5E7EB]">
                  <div className="w-14 h-14 bg-[#F7F7F7] rounded-2xl border border-[#E5E7EB] flex items-center justify-center mx-auto mb-5">
                    <ShieldCheck className="w-7 h-7 text-gray-400" />
                  </div>
                  <h3 className="text-[13px] font-bold text-gray-700 mb-2">Secure Authentication</h3>
                  <p className="text-[13px] text-gray-400 mb-6">Your password, 2FA, and active sessions are securely managed by Clerk.</p>
                  <motion.button
                    whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleManageAccount}
                    className="w-full bg-white border border-[#E5E7EB] text-gray-700 rounded-xl py-2.5 text-[13px] font-semibold flex items-center justify-center gap-2"
                  >
                    Manage Account Security <ExternalLink className="w-4 h-4 opacity-50" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </DashboardLayout>
  );
}
