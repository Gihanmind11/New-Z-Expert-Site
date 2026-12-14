"use client";

import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Footer } from "@/components/Sections";
import LiveChat from "@/components/LiveChat";

export default function FAQPage() {
  return (
    <StoreProvider>
      <PageTransition>
        <main id="top">
          <FAQSection />
          <Footer />
        </main>
        <LiveChat />
        <CursorFollower />
      </PageTransition>
    </StoreProvider>
  );
}

const FAQS = [
  ["How do I place an order?", "Tap Order on any product or use the form below. WhatsApp opens with your message ready. Send it and we will confirm the total and delivery time."],
  ["How long does delivery take?", "Most orders arrive within 2 to 5 working days across Sri Lanka. We will confirm the exact time when we reply."],
  ["Can I pay on delivery?", "Yes. Cash on delivery is available island-wide."],
  ["What if the size does not fit?", "Message us within 7 days and we will exchange it for another size, as long as the item is unworn and unwashed."],
  ["Do you offer bulk or team orders?", "Yes. Contact us with your quantity and design for a custom price."],
] as const;

function FAQSection() {
  return (
    <section id="faq">
      <div className="wrap faq">
        <h2>Questions, answered</h2>
        <p className="lead">Everything you need to know before you order.</p>
        <Accordion type="single" collapsible>
          {FAQS.map(([q, a], i) => (
            <AccordionItem key={q} value={"faq-" + i} className="faq-item">
              <AccordionTrigger className="faq-trigger [&>svg]:text-primary">
                <span>{q}</span>
              </AccordionTrigger>
              <AccordionContent className="faq-content">
                <p>{a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
