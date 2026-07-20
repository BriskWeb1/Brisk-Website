import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";

export default function Terms() {
  return (
    <PublicLayout>
      <div className="pt-20 pb-32 px-4 max-w-3xl mx-auto w-full prose dark:prose-invert">
        <h1>Terms of Service</h1>
        <p>Last updated: Today</p>
        <p>Welcome to Brisk. By using our services, you agree to these terms.</p>
        <h2>Account Responsibilities</h2>
        <p>You are responsible for maintaining the security of your account and password. Brisk cannot and will not be liable for any loss or damage from your failure to comply with this security obligation.</p>
        <h2>Acceptable Use</h2>
        <p>You agree not to use the service for any illegal or unauthorized purpose. You must not violate any laws in your jurisdiction.</p>
        <h2>Termination</h2>
        <p>We reserve the right to modify or terminate your access to the service for any reason, without notice, at any time.</p>
      </div>
    </PublicLayout>
  );
}
