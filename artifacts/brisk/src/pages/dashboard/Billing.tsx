import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, CreditCard } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function Billing() {
  const { data: profile } = useGetProfile();

  const isPro = profile?.plan === 'professional';
  const isEnterprise = profile?.plan === 'enterprise';
  
  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Billing & Plan</h1>
        <p className="text-muted-foreground">Manage your subscription and billing history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-primary/50 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
            <CardHeader>
              <CardTitle>Current Plan</CardTitle>
              <CardDescription>You are currently on the <span className="font-bold text-foreground capitalize">{profile?.plan || 'Starter'}</span> plan.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-4xl font-bold">{isEnterprise ? '$79' : isPro ? '$24' : '$9'}</span>
                  <span className="text-muted-foreground"> / month</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">Cancel Plan</Button>
                  <Button>Upgrade Plan</Button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Projects (2 / {isPro || isEnterprise ? 'Unlimited' : '5'})</span>
                  </div>
                  <Progress value={isPro || isEnterprise ? 20 : 40} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Team Members (1 / {isEnterprise ? 'Unlimited' : isPro ? '10' : '2'})</span>
                  </div>
                  <Progress value={isEnterprise ? 10 : isPro ? 10 : 50} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 border border-border rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-8 bg-secondary rounded flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Visa ending in 4242</p>
                    <p className="text-xs text-muted-foreground">Expires 12/2026</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">Update</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="bg-primary text-primary-foreground border-transparent">
            <CardHeader>
              <CardTitle className="text-primary-foreground">Upgrade to Professional</CardTitle>
              <CardDescription className="text-primary-foreground/80">Get the most out of Brisk.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                {['Unlimited projects', 'Advanced reporting', 'Priority support', 'Custom workflows'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary-foreground/80" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-background text-foreground hover:bg-background/90 border-transparent">Upgrade Now</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
