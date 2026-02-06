import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { DollarSign, TrendingUp, Info } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const pricingTiers = [
  { range: "$0.03 – $1.00", category: "Consumer / Industrial Grade", example: "P250 | Sand Dune FT", marketPrice: "$0.50", ourPrice: "$1.17" },
  { range: "$1.01 – $5.00", category: "Mil-Spec Items", example: "AK-47 | Slate FT", marketPrice: "$3.50", ourPrice: "$4.70" },
  { range: "$5.01 – $20.00", category: "Restricted Skins", example: "AWP | Atheris MW", marketPrice: "$12.00", ourPrice: "$14.50" },
  { range: "$20.01 – $100.00", category: "Classified Skins", example: "AK-47 | Vulcan FT", marketPrice: "$55.00", ourPrice: "$59.00" },
  { range: "$100.01 – $500.00", category: "Covert / High-Tier", example: "AWP | Asiimov FN", marketPrice: "$250.00", ourPrice: "$256.50" },
  { range: "$500.00+", category: "Knives, Gloves & Rare", example: "Karambit | Fade FN", marketPrice: "$1,200.00", ourPrice: "$1,210.00" },
];

const Pricing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <DollarSign className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Pricing</span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">
              Transparent Pricing Guide
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our prices are based on real-time market data. Below you'll find example pricing across different skin categories to help you understand valuations.
            </p>
          </div>

          {/* Pricing Table */}
          <div className="bg-card border border-border rounded-lg overflow-hidden mb-8">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="font-display text-foreground">Price Range</TableHead>
                  <TableHead className="font-display text-foreground">Category</TableHead>
                  <TableHead className="font-display text-foreground">Example Item</TableHead>
                  <TableHead className="font-display text-foreground text-right">Market Price</TableHead>
                  <TableHead className="font-display text-foreground text-right">Our Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pricingTiers.map((tier, index) => (
                  <TableRow key={index} className="border-border">
                    <TableCell className="font-medium text-foreground">{tier.range}</TableCell>
                    <TableCell className="text-muted-foreground">{tier.category}</TableCell>
                    <TableCell className="text-muted-foreground">{tier.example}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{tier.marketPrice}</TableCell>
                    <TableCell className="text-right font-semibold text-primary">{tier.ourPrice}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Info cards */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <TrendingUp className="h-5 w-5" />
                <h3 className="font-display text-lg font-semibold">Real-Time Market Data</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All prices on SkinVault are sourced from live market data and updated frequently. We aggregate pricing from the Steam Community Market and trusted third-party APIs to ensure accurate, competitive valuations.
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6 space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <Info className="h-5 w-5" />
                <h3 className="font-display text-lg font-semibold">How Pricing Works</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our pricing reflects the current market value plus a small operational margin that covers trade processing, bot infrastructure, and platform maintenance. This allows us to keep the platform running securely while offering fair prices for every trade.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Pricing;
