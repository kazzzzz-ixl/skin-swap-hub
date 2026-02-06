import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Link2, Shield, AlertTriangle, CheckCircle2 } from "lucide-react";

const TradeUrlGuide = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Link2 className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Guide</span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">
              Why We Need Your Steam Trade URL
            </h1>
            <p className="text-muted-foreground">
              Understanding how Trade URLs work and why they're essential for secure trading.
            </p>
          </div>

          <div className="space-y-8">
            {/* What is a Trade URL */}
            <section className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-foreground">What is a Steam Trade URL?</h2>
              <p className="text-muted-foreground leading-relaxed">
                A Steam Trade URL is a unique link associated with your Steam account that allows other users and bots to send you trade offers without needing to be on your friends list. It's a standard feature built into Steam's trading system.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Your Trade URL looks something like this:
              </p>
              <div className="bg-secondary/50 rounded-md p-3 border border-border">
                <code className="text-sm text-primary break-all">
                  https://steamcommunity.com/tradeoffer/new/?partner=XXXXXXXX&token=XXXXXXXX
                </code>
              </div>
            </section>

            {/* Why we need it */}
            <section className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                Why Do We Need It?
              </h2>
              <ul className="space-y-3">
                {[
                  "To send you trade offers directly through Steam's secure system",
                  "So our trading bots can deliver the skins you've selected",
                  "To process trades without requiring you to add us as a friend",
                  "To ensure your items are sent to the correct Steam account",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* How to find it */}
            <section className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-foreground">How to Find Your Trade URL</h2>
              <ol className="space-y-4">
                {[
                  "Open Steam and go to your profile",
                  'Click on "Inventory" in the top menu',
                  'Click "Trade Offers" on the right side',
                  'Click "Who can send me Trade Offers?"',
                  "Scroll down to find your Trade URL under the third-party site section",
                  "Copy the full URL and paste it in your SkinVault profile settings",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/20 text-primary font-display font-bold text-sm shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-muted-foreground pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Security note */}
            <section className="bg-neon-orange/5 border border-neon-orange/20 rounded-lg p-6 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-neon-orange" />
                <h3 className="font-display text-lg font-semibold text-foreground">Security Note</h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Your Trade URL is safe to share with trusted platforms like SkinVault. It only allows sending trade offers — it does <strong className="text-foreground">not</strong> give anyone access to your account, password, or items. You can reset your Trade URL at any time from your Steam settings, which will invalidate any old URLs.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TradeUrlGuide;
