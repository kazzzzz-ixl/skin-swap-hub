import { Link } from "react-router-dom";
import { 
  Shield, 
  FileText, 
  HelpCircle,
  RefreshCw,
  ExternalLink,
  MessageCircle,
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
      { name: "Steam Trade URL", href: "/trade-url-guide" },
      { name: "Settings", href: "/settings" },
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
                <span className="font-display text-xl font-bold text-primary-foreground">S</span>
              </div>
              <span className="font-display text-xl font-bold text-foreground">
                SWAP<span className="text-primary">PY</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The most trusted platform for CS2 skin trading. Fast, secure, and fair pricing.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-success text-sm">
                <Shield className="h-4 w-4" />
                <span>Secure Trading</span>
              </div>
            </div>
            {/* Social / Contact placeholder */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://discord.gg/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-secondary/60 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
                aria-label="Discord"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-secondary/60 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
                aria-label="Twitter / X"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Trading links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-primary" />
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
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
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
            © {new Date().getFullYear()} Swappy. All rights reserved. Not affiliated with Valve or Steam.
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
