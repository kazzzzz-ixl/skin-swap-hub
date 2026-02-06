import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Ban, AlertTriangle, Info } from "lucide-react";

const Refunds = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 border border-destructive/20 mb-4">
              <Ban className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">Policy</span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">Refund Policy</h1>
            <p className="text-muted-foreground">Last updated: February 6, 2026</p>
          </div>

          <div className="space-y-6">
            {/* No refunds notice */}
            <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-6 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <h2 className="font-display text-xl font-bold text-foreground">No Refunds Policy</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                All trades completed on SkinVault are <strong className="text-foreground">final and non-refundable</strong>. Once a trade has been confirmed and processed through Steam's trading system, it cannot be reversed, undone, or refunded through our platform. By using SkinVault, you acknowledge and agree to this policy before completing any trade.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-8 space-y-8 text-sm text-muted-foreground leading-relaxed">
              <section className="space-y-3">
                <h2 className="font-display text-xl font-bold text-foreground">Why We Don't Offer Refunds</h2>
                <p>
                  Virtual item trades are processed instantly through Steam's trading infrastructure. Once items have changed hands, there is no mechanism to automatically reverse the transaction. Each trade involves real market-valued items and is executed at the prices agreed upon at the time of confirmation.
                </p>
                <p>
                  We encourage all users to carefully review their trade details — including item selections, values, and any balance differences — before confirming. The confirmation step exists specifically to give you a final chance to review everything.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-xl font-bold text-foreground">Balance Deposits</h2>
                <p>
                  Funds added to your SkinVault balance are non-refundable. Your balance is intended to be used for trading on our platform. We do not offer refunds, chargebacks, or withdrawals of deposited funds. Please only deposit amounts you intend to use for trading.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Steam Trade Reversals
                </h2>
                <div className="bg-destructive/5 border border-destructive/20 rounded-md p-4">
                  <p className="text-foreground font-medium mb-2">
                    Attempting to reverse a trade through Steam is strictly forbidden.
                  </p>
                  <p>
                    Any attempt to reverse, dispute, or manipulate a completed trade through Steam support, chargebacks, or any other means will result in:
                  </p>
                  <ul className="list-disc pl-6 mt-2 space-y-1">
                    <li>Immediate and permanent suspension of your SkinVault account</li>
                    <li>Forfeiture of any remaining site balance</li>
                    <li>Being permanently banned from all future use of our services</li>
                    <li>Potential legal action to recover losses incurred</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-xl font-bold text-foreground">Fraudulent Chargebacks</h2>
                <p>
                  Filing fraudulent chargebacks with your payment provider for deposits made to SkinVault is considered a violation of these terms and may constitute fraud. We actively monitor and dispute fraudulent chargebacks and reserve the right to pursue all available legal remedies.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  Exceptions
                </h2>
                <p>
                  In rare cases where a technical error on our end results in an incorrect trade (e.g., wrong items delivered due to a system bug), we will work with you to resolve the issue fairly. These cases are handled on an individual basis and are at our sole discretion. Please report any suspected errors immediately.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Refunds;
