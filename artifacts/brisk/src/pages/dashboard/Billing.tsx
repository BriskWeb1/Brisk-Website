import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Check, CreditCard, Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/StatusBadge";

export default function Billing() {
  const { data: profile } = useGetProfile();

  const isPro = profile?.plan === 'professional';
  const isEnterprise = profile?.plan === 'enterprise';
  
  return (
    <DashboardLayout title="Billing">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
            <div className="p-6 border-b border-[#EAEAEA]">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold text-foreground mb-1">Current Plan</h2>
                  <p className="text-muted-foreground text-sm">You are currently on the <span className="font-bold text-foreground capitalize">{profile?.plan || 'Starter'}</span> plan.</p>
                </div>
                <StatusBadge value="active" />
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-foreground">{isEnterprise ? '$79' : isPro ? '$24' : '$9'}</span>
                  <span className="text-muted-foreground font-medium">/ month</span>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button variant="outline" className="flex-1 sm:flex-none">Cancel Plan</Button>
                  <Button className="flex-1 sm:flex-none">Upgrade Plan</Button>
                </div>
              </div>

              <div className="space-y-6 bg-[#F7F7F7] p-5 rounded-lg border border-[#EAEAEA]">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-semibold text-foreground">Projects</span>
                    <span className="text-xs font-bold text-muted-foreground">2 / {isPro || isEnterprise ? 'Unlimited' : '5'}</span>
                  </div>
                  <Progress value={isPro || isEnterprise ? 20 : 40} className="h-2 bg-[#EAEAEA]" />
                </div>
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-semibold text-foreground">Team Members</span>
                    <span className="text-xs font-bold text-muted-foreground">1 / {isEnterprise ? 'Unlimited' : isPro ? '10' : '2'}</span>
                  </div>
                  <Progress value={isEnterprise ? 10 : isPro ? 10 : 50} className="h-2 bg-[#EAEAEA]" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl">
            <div className="p-6 border-b border-[#EAEAEA]">
              <h2 className="text-lg font-bold text-foreground">Payment Method</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between p-4 border border-[#EAEAEA] rounded-lg bg-[#F7F7F7]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-8 bg-white border border-[#EAEAEA] rounded shadow-sm flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">Visa ending in 4242</p>
                    <p className="text-xs text-muted-foreground font-medium mt-0.5">Expires 12/2026</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="bg-white">Update</Button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-primary text-white border-transparent shadow-lg rounded-xl overflow-hidden h-full flex flex-col relative">
            <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
              <Sparkles className="w-32 h-32" />
            </div>
            <div className="p-6 border-b border-white/10 relative z-10">
              <h2 className="text-xl font-bold mb-2">Upgrade to Professional</h2>
              <p className="text-white/70 text-sm">Get the most out of Brisk with premium features and priority support.</p>
            </div>
            <div className="p-6 flex-1 flex flex-col relative z-10">
              <ul className="space-y-4 mb-8 flex-1">
                {['Unlimited projects', 'Advanced reporting & analytics', 'Up to 10 team members', 'Custom workflows', 'Priority email support'].map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-medium">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-white text-primary hover:bg-gray-100 font-bold h-12 shadow-sm transition-all" size="lg">Upgrade for $24/mo</Button>
              <p className="text-center text-xs text-white/50 mt-4">Cancel anytime. Prorated billing.</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
