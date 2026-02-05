import { motion } from "framer-motion";
import { ArrowRight, Shield, Zap, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const HeroSection = () => {
  // Mock featured skins for display
  const featuredSkins = [
    {
      name: "AK-47 | Neon Rider",
      price: "$342.50",
      wear: "Factory New",
      image: "https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpot7HxfDhjxszJemkV09-5lpKKqPrxN7LEmyVQ7MEpiLuSrYmnjQO3-ENsZGrzJNKRclNsNQzT_gC6k-npm5K4vM_PmyM27HYnsSxLzA/360fx360f",
    },
    {
      name: "AWP | Dragon Lore",
      price: "$5,234.00",
      wear: "Minimal Wear",
      image: "https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpot621FAR17PLfYQJK9cyzhr-KmsjwPKvBmm5u5cB1g_zMu4qgjg2xqktoZDr3JYWcelI3ZV_T-lC7w-u6hpbu7p_OnSBluSQ8pSGKzQ36gR9SLrs4cNyBSw/360fx360f",
    },
    {
      name: "Karambit | Fade",
      price: "$1,875.00",
      wear: "Factory New",
      image: "https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpovbSsLQJf2PLacDBA5ciJl4G0k_jkI7fUhFRB4MRij7j--YXygED6_0drZD-lJ4eWcwNqMlnT-Ve5kL29hJe1uZibwHZ9-n51fB6EUQ/360fx360f",
    },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute inset-0 bg-gradient-radial from-primary/10 via-transparent to-transparent" />
      
      {/* Animated glow orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/20 blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-accent/20 blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.5, 0.3, 0.5],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="container mx-auto px-4 pt-20 pb-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
              </span>
              <span className="text-sm font-medium text-primary">Over 50,000+ trades completed</span>
            </motion.div>

            {/* Heading */}
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
              Trade CS2 Skins{" "}
              <span className="text-primary text-glow-cyan">Instantly</span>
            </h1>

            {/* Description */}
            <p className="text-lg text-muted-foreground max-w-lg">
              The fastest and most secure way to trade your CS2 skins. Get fair prices, 
              instant trades, and build your dream inventory with our trusted platform.
            </p>

            {/* Features list */}
            <div className="flex flex-wrap gap-4">
              {[
                { icon: Zap, text: "Instant Trades" },
                { icon: Shield, text: "Secure & Safe" },
                { icon: RefreshCw, text: "Fair Pricing" },
              ].map((feature, index) => (
                <motion.div
                  key={feature.text}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <feature.icon className="h-4 w-4 text-primary" />
                  <span>{feature.text}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-wrap gap-4 pt-4"
            >
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 neon-glow-cyan"
                asChild
              >
                <Link to="/trade">
                  Start Trading
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border hover:bg-secondary gap-2"
                asChild
              >
                <Link to="/marketplace">
                  Browse Skins
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Right side - Floating skin cards */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative h-[500px] hidden lg:block"
          >
            {featuredSkins.map((skin, index) => (
              <motion.div
                key={skin.name}
                className="absolute gaming-card p-4 w-64"
                style={{
                  top: `${index * 120}px`,
                  left: `${index * 60}px`,
                  zIndex: featuredSkins.length - index,
                }}
                initial={{ opacity: 0, y: 50, rotate: -5 + index * 5 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  rotate: -5 + index * 5,
                }}
                transition={{ delay: 0.5 + index * 0.2 }}
                whileHover={{ 
                  scale: 1.05, 
                  rotate: 0,
                  zIndex: 10,
                }}
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-secondary/50 mb-3">
                  <img
                    src={skin.image}
                    alt={skin.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-medium text-sm truncate">{skin.name}</h3>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-primary font-bold">{skin.price}</span>
                  <span className="text-xs text-muted-foreground">{skin.wear}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
