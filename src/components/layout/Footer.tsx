import { Link } from "react-router-dom";
import { 
  MessageCircle, 
  Shield, 
  FileText, 
  HelpCircle,
  ExternalLink 
} from "lucide-react";

const Footer = () => {
  const footerLinks = {
    trading: [
      { name: "Trade Now", href: "/trade" },
      { name: "Marketplace", href: "/marketplace" },
      { name: "Pricing Guide", href: "/pricing" },
    ],
    support: [
      { name: "FAQ", href: "/faq" },
      { name: "Contact Us", href: "/support" },
      { name: "Steam Trade URL", href: "/trade-url-guide", external: true },
    ],
    legal: [
      { name: "Terms of Service", href: "/terms" },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Refund Policy", href: "/refunds" },
    ],
  };

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="relative h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="font-display text-xl font-bold text-primary-foreground">CS</span>
              </div>
              <span className="font-display text-xl font-bold text-foreground">
                SKIN<span className="text-primary">VAULT</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              The most trusted platform for CS2 skin trading. Fast, secure, and fair pricing.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-success text-sm">
                <Shield className="h-4 w-4" />
                <span>Secure Trading</span>
              </div>
            </div>
          </div>

          {/* Trading links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary" />
              Trading
            </h4>
            <ul className="space-y-2">
              {footerLinks.trading.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              Support
            </h4>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  >
                    {link.name}
                    {link.external && <ExternalLink className="h-3 w-3" />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Legal
            </h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2024 SkinVault. All rights reserved. Not affiliated with Valve or Steam.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>🌐 English</span>
            <span>💵 USD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
