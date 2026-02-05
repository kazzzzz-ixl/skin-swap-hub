import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Shield, Star, Users, Clock, Lock, CheckCircle } from "lucide-react";

const TrustSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const trustIndicators = [
    {
      icon: Shield,
      title: "SSL Encrypted",
      description: "All data is encrypted with 256-bit SSL",
    },
    {
      icon: Lock,
      title: "Secure Trading",
      description: "Steam Guard protected transactions",
    },
    {
      icon: CheckCircle,
      title: "Verified Platform",
      description: "Trusted by the CS2 community",
    },
  ];

  const reviews = [
    {
      name: "Alex M.",
      avatar: "A",
      rating: 5,
      text: "Best trading site I've used. Fast trades and great prices!",
      trades: 156,
    },
    {
      name: "Sarah K.",
      avatar: "S",
      rating: 5,
      text: "Super easy to use. Traded my inventory in minutes.",
      trades: 89,
    },
    {
      name: "Mike R.",
      avatar: "M",
      rating: 5,
      text: "The balance system is genius. Love being able to earn credit.",
      trades: 234,
    },
  ];

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/5 to-background" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            Trusted by <span className="text-primary">Thousands</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join our growing community of satisfied traders who trust SkinVault for their CS2 skin trading needs.
          </p>
        </motion.div>

        {/* Trust indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-3 gap-6 mb-16"
        >
          {trustIndicators.map((indicator, index) => (
            <div
              key={indicator.title}
              className="flex items-center gap-4 p-4 rounded-lg bg-card/50 border border-border/50"
            >
              <div className="w-12 h-12 rounded-lg bg-success/10 border border-success/30 flex items-center justify-center flex-shrink-0">
                <indicator.icon className="h-6 w-6 text-success" />
              </div>
              <div>
                <h4 className="font-semibold">{indicator.title}</h4>
                <p className="text-sm text-muted-foreground">{indicator.description}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Reviews */}
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <motion.div
              key={review.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="gaming-card p-6 space-y-4"
            >
              {/* Rating */}
              <div className="flex gap-1">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>

              {/* Review text */}
              <p className="text-muted-foreground text-sm italic">"{review.text}"</p>

              {/* Author */}
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="font-semibold text-primary">{review.avatar}</span>
                  </div>
                  <div>
                    <p className="font-medium text-sm">{review.name}</p>
                    <p className="text-xs text-muted-foreground">{review.trades} trades</p>
                  </div>
                </div>
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
