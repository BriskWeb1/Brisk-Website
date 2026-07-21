import React, { useRef } from "react";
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
import { ExternalLink, ShieldCheck, Sun, Moon } from "lucide-react";
import { useUser } from "@clerk/react";
import { useTheme } from "@/lib/theme";

export default function Settings() {
  const { data: profile } = useGetProfile();
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { theme, toggleTheme, isDark } = useTheme();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      await user.setProfileImage({ file });
      queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
      toast({ title: "Avatar updated" });
    } catch {
      toast({ title: "Failed to update avatar", variant: "destructive" });
    }
    // Reset so the same file can be picked again
    e.target.value = "";
  };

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

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Configuration</p>
          <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Settings</h1>
        </div>

        <Tabs defaultValue="profile" className="max-w-3xl">
          <TabsList className="mb-8">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* ── Profile ── */}
          <TabsContent value="profile" className="mt-0">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6] dark:border-white/10">
                <div>
                  <h2 className="text-[13px] font-bold text-[#111] dark:text-white">Personal Information</h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">Update your photo and personal details here.</p>
                </div>
              </div>
              <div className="p-6">
                <form onSubmit={handleSaveProfile} className="space-y-8">
                  <div className="flex items-center gap-6 pb-8 border-b border-[#F3F4F6] dark:border-white/10">
                    <Avatar className="w-20 h-20 border-2 border-[#E5E7EB]">
                      <AvatarImage src={user?.imageUrl || ''} />
                      <AvatarFallback className="bg-[#F7F7F7] text-gray-600 text-2xl font-bold">{profile?.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                      <motion.button
                        whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-white rounded-xl px-4 py-2 text-[13px] font-semibold mb-2 block cursor-pointer"
                      >
                        Change Avatar
                      </motion.button>
                      <p className="text-[11px] text-gray-400">JPG, PNG or GIF — max 10 MB.</p>
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-[13px] font-semibold text-gray-700 dark:text-white/80">Full Name</label>
                      <Input name="name" defaultValue={profile?.name} required className="bg-white dark:bg-white/5" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[13px] font-semibold text-gray-700 dark:text-white/80">Role / Title</label>
                      <Input name="role" defaultValue={profile?.role} className="bg-white dark:bg-white/5" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[13px] font-semibold text-gray-700 dark:text-white/80">Email Address</label>
                      <Input
                        value={user?.primaryEmailAddress?.emailAddress || profile?.email || ""}
                        disabled
                        className="bg-[#FAFAFA] dark:bg-white/5 text-gray-400 border-[#E5E7EB]"
                      />
                      <p className="text-[11px] font-medium mt-1 text-gray-400">Email is tied to your auth account and cannot be changed here.</p>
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

          {/* ── Appearance ── */}
          <TabsContent value="appearance" className="mt-0">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6] dark:border-white/10">
                <div>
                  <h2 className="text-[13px] font-bold text-[#111] dark:text-white">Theme Preferences</h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">Customize how Brisk looks on your device.</p>
                </div>
              </div>
              <div className="p-6 space-y-4">

                {/* Theme mode selector */}
                <div className="flex items-center justify-between py-4 px-5 bg-[#FAFAFA] dark:bg-white/5 rounded-2xl border border-[#E5E7EB] dark:border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center">
                      {isDark ? <Moon className="w-4 h-4 text-gray-500 dark:text-white/70" /> : <Sun className="w-4 h-4 text-gray-500" />}
                    </div>
                    <div>
                      <h4 className="text-[13px] font-bold text-gray-800 dark:text-white">Dark Mode</h4>
                      <p className="text-[11px] text-gray-400">
                        {isDark ? "Dark theme is active" : "Switch to the dark theme"}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={isDark}
                    onCheckedChange={toggleTheme}
                  />
                </div>

                {/* Theme preview cards */}
                <div className="grid grid-cols-2 gap-3">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    onClick={() => !isDark ? null : toggleTheme()}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${!isDark ? "border-[#111]" : "border-[#E5E7EB] opacity-60"}`}
                    style={{ background: "#FFFFFF" }}
                  >
                    <div className="h-2 w-12 rounded-full bg-[#111] mb-2" />
                    <div className="h-1.5 w-20 rounded-full bg-gray-200 mb-1.5" />
                    <div className="h-1.5 w-16 rounded-full bg-gray-100" />
                    <p className="text-[11px] font-semibold text-[#111] mt-3">Light</p>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    onClick={() => isDark ? null : toggleTheme()}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${isDark ? "border-white" : "border-transparent opacity-60"}`}
                    style={{ background: "#111" }}
                  >
                    <div className="h-2 w-12 rounded-full bg-white mb-2" />
                    <div className="h-1.5 w-20 rounded-full bg-white/20 mb-1.5" />
                    <div className="h-1.5 w-16 rounded-full bg-white/10" />
                    <p className="text-[11px] font-semibold text-white mt-3">Dark</p>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* ── Security ── */}
          <TabsContent value="security" className="mt-0">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F3F4F6] dark:border-white/10">
                <div className="w-9 h-9 rounded-xl bg-[#F7F7F7] dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-white/60">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#111] dark:text-white">Account Security</h2>
                  <p className="text-[11px] text-gray-400">Manage your password and authentication methods.</p>
                </div>
              </div>
              <div className="p-6">
                <div className="bg-[#FAFAFA] dark:bg-white/5 rounded-2xl p-8 text-center max-w-md mx-auto border border-[#E5E7EB] dark:border-white/10">
                  <div className="w-14 h-14 bg-[#F7F7F7] dark:bg-white/10 rounded-2xl border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center mx-auto mb-5">
                    <ShieldCheck className="w-7 h-7 text-gray-400" />
                  </div>
                  <h3 className="text-[13px] font-bold text-gray-700 dark:text-white mb-2">Secure Authentication</h3>
                  <p className="text-[13px] text-gray-400 mb-6">Your password, 2FA, and active sessions are securely managed by Clerk.</p>
                  <motion.a
                    href="https://accounts.clerk.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-white rounded-xl py-2.5 text-[13px] font-semibold flex items-center justify-center gap-2"
                  >
                    Manage Account Security <ExternalLink className="w-4 h-4 opacity-50" />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>

    </DashboardLayout>
  );
}
