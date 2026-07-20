import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQ() {
  const faqs = [
    {
      q: "How does data sync work?",
      a: "Brisk syncs your data in real-time across all your devices. We use optimistic UI updates so the interface feels instant, while securely saving to our cloud infrastructure in the background."
    },
    {
      q: "How secure is my data?",
      a: "We use AES-256 encryption at rest and TLS 1.3 in transit. We are fully compliant with SOC2 and GDPR standards. Your data is yours, and we never sell it to third parties."
    },
    {
      q: "Can I cancel my subscription anytime?",
      a: "Yes. There are no long-term contracts unless you explicitly choose an annual enterprise agreement. You can cancel your monthly or yearly plan directly from the billing settings."
    },
    {
      q: "Can I switch plans later?",
      a: "Absolutely. You can upgrade or downgrade your plan at any time. Prorated charges or credits will automatically be applied to your account."
    },
    {
      q: "Do you offer a free trial?",
      a: "Yes, all paid plans come with a 14-day free trial so you can experience the full power of Brisk before committing."
    }
  ];

  return (
    <PublicLayout>
      <div className="pt-20 pb-32 px-4 max-w-3xl mx-auto w-full">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Frequently Asked Questions</h1>
          <p className="text-xl text-muted-foreground">Everything you need to know about Brisk.</p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border">
              <AccordionTrigger className="text-left font-medium text-lg py-6">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </PublicLayout>
  );
}
