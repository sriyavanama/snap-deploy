import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Activity, 
  Cloud, 
  Shield, 
  Zap, 
  GitBranch, 
  BarChart3,
  ArrowRight,
  CheckCircle
} from "lucide-react";

export default function HeroPage() {
  const features = [
    {
      icon: Activity,
      title: "Multi-Cloud Pipeline",
      description: "Deploy across AWS, Azure, and GCP with a single click"
    },
    {
      icon: Shield,
      title: "Secure & Compliant",
      description: "Enterprise-grade security with role-based access control"
    },
    {
      icon: BarChart3,
      title: "Real-time Monitoring",
      description: "Monitor costs, performance, and logs in real-time"
    }
  ];

  const benefits = [
    "Reduce deployment time by 90%",
    "Unified multi-cloud management",
    "Real-time cost optimization",
    "Enterprise security & compliance"
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="container px-4 py-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="flex items-center justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-lg">
              <Activity className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 dark:from-blue-400 dark:via-purple-400 dark:to-blue-300 bg-clip-text text-transparent">
              Serverless Multi-Cloud
            </span>
            <br />
            <span className="bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-600 dark:from-emerald-400 dark:via-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
              SnapDeploy
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
            Deploy, monitor, and manage your applications across multiple cloud providers 
            with <span className="text-blue-600 dark:text-blue-400 font-semibold">enterprise-grade security</span> and 
            <span className="text-purple-600 dark:text-purple-400 font-semibold">real-time insights</span>.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="text-lg px-8 py-6 transition-all duration-300">
              <Link to="/sign-up" className="flex items-center gap-2">
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 py-6">
              <Link to="/sign-in">
                Sign In
              </Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="container px-4 py-24">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="bg-card/50 backdrop-blur-sm rounded-xl p-8 border border-border/50 hover:border-border transition-all duration-300 shadow-sm hover:shadow-md"
            >
              <feature.icon className="h-12 w-12 text-blue-600 dark:text-blue-400 mb-6" />
              <h3 className="text-xl font-semibold mb-4 text-slate-800 dark:text-slate-200">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container px-4 py-24">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="bg-card/50 backdrop-blur-sm rounded-2xl p-12 border border-border/50 shadow-sm"
        >
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">
                <span className="bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                  Why Choose Our Platform?
                </span>
              </h2>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: GitBranch, label: "CI/CD", color: "text-orange-600 dark:text-orange-400" },
                { icon: Cloud, label: "Multi-Cloud", color: "text-sky-600 dark:text-sky-400" },
                { icon: Shield, label: "Security", color: "text-red-600 dark:text-red-400" },
                { icon: Zap, label: "Performance", color: "text-yellow-600 dark:text-yellow-400" }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                  className="bg-card/30 backdrop-blur-sm rounded-lg p-6 text-center border border-border/50 hover:border-border transition-all duration-300"
                >
                  <item.icon className={`h-8 w-8 mx-auto mb-2 ${item.color}`} />
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
