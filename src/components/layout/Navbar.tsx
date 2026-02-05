import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, User, Wallet, ShoppingBag, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: "Trade", href: "/trade", icon: RefreshCw },
    { name: "Marketplace", href: "/marketplace", icon: ShoppingBag },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="relative h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="font-display text-xl font-bold text-primary-foreground">CS</span>
            </div>
            <span className="font-display text-xl font-bold text-foreground hidden sm:block">
              SKIN<span className="text-primary">VAULT</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
              >
                <link.icon className="h-4 w-4 group-hover:text-primary transition-colors" />
                <span className="font-medium">{link.name}</span>
              </Link>
            ))}
          </div>

          {/* Right side actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Balance indicator (placeholder) */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50 border border-border">
              <Wallet className="h-4 w-4 text-success" />
              <span className="font-medium text-sm">$0.00</span>
            </div>

            {/* Login button */}
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              <User className="h-4 w-4" />
              Sign in with Steam
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border bg-background"
          >
            <div className="container mx-auto px-4 py-4 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors"
                >
                  <link.icon className="h-5 w-5 text-primary" />
                  <span className="font-medium">{link.name}</span>
                </Link>
              ))}
              
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
                  <Wallet className="h-5 w-5 text-success" />
                  <span className="font-medium">Balance: $0.00</span>
                </div>
                
                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                  <User className="h-4 w-4" />
                  Sign in with Steam
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
