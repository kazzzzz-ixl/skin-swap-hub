import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { LogIn, Search, ArrowLeftRight, CheckCircle } from "lucide-react";

const HowItWorksSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const steps = [
    {
      number: "01",
      icon: LogIn,
      title: "Sign In with Steam",
      description: "Connect your Steam account securely. We'll fetch your CS2 inventory automatically.",
    },
    {
      number: "02",
      icon: Search,
      title: "Browse & Select",
      description: "Explore our marketplace or select skins you want to trade from your inventory.",
    },
    {
      number: "03",
      icon: ArrowLeftRight,
      title: "Make the Trade",
      description: "Select items from both sides. If values don't match, add or receive balance.",
    },
    {
      number: "04",
      icon: CheckCircle,
      title: "Receive Instantly",
      description: "Accept the trade offer on Steam. Your new skins are delivered within seconds.",
    },
  ];

  return (
    <section ref={ref} className="py-24 bg-card/30 relative">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            How It <span className="text-primary">Works</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Start trading your CS2 skins in just 4 simple steps. 
            No complicated processes, just fast and secure trades.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connection line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent hidden lg:block" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                {/* Step card */}
                <div className="gaming-card p-6 text-center space-y-4 h-full">
                  {/* Number badge */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="font-display text-sm font-bold text-primary bg-card border border-primary/30 rounded-full px-3 py-1">
                      {step.number}
                    </span>
                  </div>

                  {/* Icon */}
                  <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <step.icon className="h-8 w-8 text-primary" />
                  </div>

                  {/* Content */}
                  <h3 className="font-display text-xl font-semibold pt-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Arrow (hidden on last item and mobile) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center">
                      <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
