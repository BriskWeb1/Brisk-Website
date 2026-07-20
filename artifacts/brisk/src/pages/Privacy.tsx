import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";

export default function Privacy() {
  return (
    <PublicLayout>
      <div className="pt-20 pb-32 px-4 max-w-3xl mx-auto w-full prose dark:prose-invert">
        <h1>Privacy Policy</h1>
        <p>Last updated: Today</p>
        <p>At Brisk, we take your privacy seriously. This document outlines how we collect, use, and protect your data.</p>
        <h2>Data Collection</h2>
        <p>We collect information you provide directly to us when you create an account, update your profile, or use our services. This includes your name, email address, and billing information.</p>
        <h2>How We Use Your Data</h2>
        <p>Your data is used to provide, maintain, and improve our services. We do not sell your personal information to third parties.</p>
        <h2>Security</h2>
        <p>We use industry-standard encryption to protect your data at rest and in transit.</p>
      </div>
    </PublicLayout>
  );
}
