import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { FileText } from "lucide-react";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Legal</span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">Terms of Service</h1>
            <p className="text-muted-foreground">Last updated: February 6, 2026</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-8 space-y-8 text-sm text-muted-foreground leading-relaxed">
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">1. Acceptance of Terms</h2>
              <p>
                By accessing or using SkinVault ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you may not use our services. These terms apply to all visitors, users, and others who access or use the Platform.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">2. Eligibility</h2>
              <p>
                You must be at least 18 years of age to use SkinVault. By using our Platform, you represent and warrant that you are at least 18 years old and have the legal capacity to enter into these Terms. You must also have a valid Steam account in good standing.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">3. Account and Security</h2>
              <p>
                You are responsible for maintaining the security of your account and your Steam account credentials. SkinVault will never ask for your Steam password. You must immediately notify us of any unauthorized use of your account. We are not liable for any loss or damage arising from your failure to protect your account.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">4. Trading Services</h2>
              <p>
                SkinVault provides a platform for trading CS2 virtual items. All trades are conducted through Steam's official trade offer system. Once a trade is confirmed and completed through Steam, it is final and cannot be reversed through our Platform. We reserve the right to refuse or cancel any trade at our discretion.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">5. Pricing and Fees</h2>
              <p>
                All item prices displayed on SkinVault are based on current market data and are subject to change. By completing a trade, you agree to the prices shown at the time of confirmation. Prices include all applicable operational costs associated with processing the trade.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">6. Site Balance</h2>
              <p>
                Your SkinVault balance represents credits that can be used for trading on our Platform. Balance credits are non-transferable and can only be used within our Platform. We reserve the right to adjust balances in cases of fraud, system errors, or violations of these Terms.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">7. Prohibited Activities</h2>
              <p>
                You may not: (a) use the Platform for any illegal purpose; (b) attempt to exploit bugs, glitches, or vulnerabilities; (c) use automated tools, bots, or scripts to interact with the Platform without authorization; (d) attempt to manipulate prices or trading volumes; (e) engage in fraudulent chargebacks or payment disputes; (f) create multiple accounts for the purpose of abusing promotions or referral systems.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">8. Limitation of Liability</h2>
              <p>
                SkinVault is provided "as is" without warranties of any kind. We are not liable for any losses resulting from: Steam service outages, item value fluctuations, unauthorized access to your account, or any other circumstances beyond our reasonable control. Our total liability shall not exceed the amount you have deposited on the Platform in the preceding 12 months.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">9. Modifications</h2>
              <p>
                We reserve the right to modify these Terms at any time. Continued use of the Platform after changes constitutes acceptance of the updated Terms. We will make reasonable efforts to notify users of significant changes.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">10. Disclaimer</h2>
              <p>
                SkinVault is not affiliated with, endorsed by, or in any way officially connected with Valve Corporation, Steam, or any of its subsidiaries. All trademarks and registered trademarks are the property of their respective owners.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Terms;
