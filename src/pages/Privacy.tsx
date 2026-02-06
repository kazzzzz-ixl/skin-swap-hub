import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Shield } from "lucide-react";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Privacy</span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: February 6, 2026</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-8 space-y-8 text-sm text-muted-foreground leading-relaxed">
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">1. Information We Collect</h2>
              <p>
                When you use SkinVault, we collect the following information:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong className="text-foreground">Steam Profile Data:</strong> Your public Steam profile information including your Steam ID, display name, and avatar, collected when you sign in through Steam.</li>
                <li><strong className="text-foreground">Trade URL:</strong> Your Steam Trade URL, which you voluntarily provide to enable trading functionality.</li>
                <li><strong className="text-foreground">Transaction Data:</strong> Records of trades, balance transactions, and payment information necessary to process your requests.</li>
                <li><strong className="text-foreground">Usage Data:</strong> General usage statistics such as pages visited, features used, and session duration to improve our services.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">2. How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Authenticate your identity and maintain your account</li>
                <li>Process trades and deliver items to your Steam account</li>
                <li>Manage your site balance and payment transactions</li>
                <li>Prevent fraud, abuse, and unauthorized access</li>
                <li>Improve our platform's features and user experience</li>
                <li>Communicate important updates about your account or trades</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">3. Data Sharing</h2>
              <p>
                We do not sell, rent, or share your personal information with third parties for marketing purposes. We may share limited data with:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong className="text-foreground">Payment Processors:</strong> To process financial transactions securely.</li>
                <li><strong className="text-foreground">Steam:</strong> Through Steam's API to facilitate trades and verify inventory.</li>
                <li><strong className="text-foreground">Law Enforcement:</strong> When required by law, subpoena, or court order.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">4. Data Security</h2>
              <p>
                We implement industry-standard security measures to protect your data, including encrypted connections (SSL/TLS), secure database storage, and regular security audits. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">5. Cookies</h2>
              <p>
                We use essential cookies to maintain your session and preferences. We may also use analytics cookies to understand how our platform is used. You can manage cookie preferences through your browser settings.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">6. Data Retention</h2>
              <p>
                We retain your account data for as long as your account is active. Trade history and transaction records are retained for a minimum of 2 years for legal and dispute resolution purposes. You may request deletion of your account data by contacting us.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">7. Your Rights</h2>
              <p>
                You have the right to: access the personal data we hold about you, request corrections to inaccurate data, request deletion of your data (subject to legal requirements), and opt out of non-essential communications. To exercise any of these rights, please reach out through our platform.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-foreground">8. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the updated policy on this page with a revised "Last updated" date.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;
