import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { 
  Zap, 
  Shield, 
  TrendingUp, 
  RefreshCw, 
  Wallet, 
  Users,
  Clock,
  Award
} from "lucide-react";

const FeaturesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const features = [
    {
      icon: Zap,
      title: "Instant Trades",
      description: "Trade your skins instantly with our automated bot system. No waiting, no hassle.",
      color: "from-primary to-primary/50",
    },
    {
      icon: Shield,
      title: "Secure & Safe",
      description: "Your items are protected with bank-level security. Trade with complete peace of mind.",
      color: "from-success to-success/50",
    },
    {
      icon: TrendingUp,
      title: "Fair Pricing",
      description: "Real-time market prices ensure you always get the best value for your skins.",
      color: "from-accent to-accent/50",
    },
    {
      icon: RefreshCw,
      title: "Flexible Trading",
      description: "Trade skins for skins, add balance for difference, or earn credit from trades.",
      color: "from-neon-purple to-neon-purple/50",
    },
    {
      icon: Wallet,
      title: "Site Balance",
      description: "Keep balance on site for quick trades or add funds when you need more value.",
      color: "from-neon-orange to-neon-orange/50",
    },
    {
      icon: Users,
      title: "Trusted Community",
      description: "Join thousands of verified traders with ratings and reviews.",
      color: "from-primary to-accent",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid opacity-20" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            Why Choose <span className="text-primary">SkinVault</span>?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            We've built the ultimate platform for CS2 skin trading with features 
            designed to make your experience fast, secure, and profitable.
          </p>
        </motion.div>

        {/* Features grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="gaming-card p-6 space-y-4 group"
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>

              {/* Content */}
              <h3 className="font-display text-xl font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom highlight */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8 }}
          className="mt-16 flex flex-wrap justify-center gap-8 text-center"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 text-primary" />
            <span>24/7 Trading Available</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Award className="h-4 w-4 text-success" />
            <span>Trusted by 50,000+ traders</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4 text-accent" />
            <span>100% Secure Transactions</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;
