import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

const faqItems = [
  {
    question: "How does skin trading work on SkinVault?",
    answer:
      "Trading on SkinVault is simple: select the skins you want to offer from your inventory, choose the skins you want to receive from our collection, and confirm the trade. If there's a value difference, you can pay the difference from your site balance or receive credit if your items are worth more.",
  },
  {
    question: "Is SkinVault safe and legit?",
    answer:
      "Absolutely. SkinVault uses secure Steam authentication and all trades are processed through Steam's official trading system. We never ask for your Steam password. Our platform has facilitated thousands of successful trades with a 99.9% satisfaction rate.",
  },
  {
    question: "How long does a trade take?",
    answer:
      "Most trades are processed within 1-5 minutes after confirmation. However, if Steam's servers are under heavy load, it may take up to 15 minutes. You'll receive a notification once the trade offer is sent to your Steam account.",
  },
  {
    question: "Why do I need to set my Steam Trade URL?",
    answer:
      "Your Steam Trade URL is required so we can send you trade offers directly through Steam. Without it, we have no way to deliver the skins you've selected. You can find your Trade URL in your Steam profile settings under Privacy Settings.",
  },
  {
    question: "What happens if my items are worth more than what I want?",
    answer:
      "If the total value of the items you're offering exceeds the value of what you want to receive, the difference is automatically added to your SkinVault balance. You can use this balance for future trades or keep it for later.",
  },
  {
    question: "What happens if the items I want cost more than what I'm offering?",
    answer:
      "If the items you want are worth more than what you're offering, you'll need to pay the difference using your SkinVault balance. You can add funds to your balance at any time through our secure payment system.",
  },
  {
    question: "Can I trade any CS2 skin?",
    answer:
      "You can trade most CS2 skins that are tradeable on Steam. Items with active trade locks, VAC-banned items, or items from restricted accounts cannot be traded. All items must be in your Steam inventory and not listed on the Steam Community Market.",
  },
  {
    question: "How are skin prices determined?",
    answer:
      "Our pricing is based on real-time market data from multiple sources including the Steam Community Market and trusted third-party pricing APIs. Prices are updated frequently to ensure fair and competitive valuations for all trades.",
  },
  {
    question: "Can I cancel a trade?",
    answer:
      "You can cancel a trade before confirming it on our platform. However, once a Steam trade offer has been sent, it follows Steam's standard trade process. You can decline the offer in your Steam client, but we strongly recommend only confirming trades you're sure about.",
  },
  {
    question: "Do you support other games besides CS2?",
    answer:
      "Currently, SkinVault focuses exclusively on CS2 skins to provide the best possible trading experience. We're exploring support for other games like Rust and Dota 2 in the future. Stay tuned for updates!",
  },
];

const FAQ = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <HelpCircle className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">FAQ</span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">
              Frequently Asked Questions
            </h1>
            <p className="text-muted-foreground">
              Everything you need to know about trading on SkinVault.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card border border-border rounded-lg px-6 data-[state=open]:border-primary/30"
              >
                <AccordionTrigger className="text-left font-medium text-foreground hover:text-primary py-5">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQ;
