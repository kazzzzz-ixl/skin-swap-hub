import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Users, RefreshCw, DollarSign, Shield } from "lucide-react";

const StatsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const stats = [
    {
      icon: Users,
      value: 50000,
      suffix: "+",
      label: "Active Traders",
      color: "text-primary",
    },
    {
      icon: RefreshCw,
      value: 150000,
      suffix: "+",
      label: "Trades Completed",
      color: "text-success",
    },
    {
      icon: DollarSign,
      value: 2500000,
      prefix: "$",
      suffix: "+",
      label: "Total Value Traded",
      color: "text-accent",
    },
    {
      icon: Shield,
      value: 99.9,
      suffix: "%",
      label: "Success Rate",
      color: "text-neon-green",
    },
  ];

  return (
    <section ref={ref} className="py-20 relative">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/50 to-background" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center space-y-2"
            >
              <stat.icon className={`h-8 w-8 mx-auto ${stat.color}`} />
              <AnimatedCounter
                value={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
                isInView={isInView}
              />
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  isInView: boolean;
}

const AnimatedCounter = ({ value, prefix = "", suffix = "", isInView }: AnimatedCounterProps) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    const duration = 2000;
    const steps = 60;
    const stepValue = value / steps;
    const stepDuration = duration / steps;

    let current = 0;
    const timer = setInterval(() => {
      current += stepValue;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isInView, value]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(0) + "K";
    }
    return num.toLocaleString();
  };

  return (
    <div className="stat-counter">
      {prefix}
      {formatNumber(count)}
      {suffix}
    </div>
  );
};

export default StatsSection;
