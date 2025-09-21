import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Activity, 
  BarChart3, 
  Cloud, 
  FileText, 
  TrendingUp, 
  Shield,
  Clock,
  Zap
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";

export default function HomePage() {
  const quickStats = [
    { label: "Active Pipelines", value: "12", trend: "+2", icon: Activity, color: "text-primary" },
    { label: "Monthly Cost", value: "$2,847", trend: "-12%", icon: Cloud, color: "text-success" },
    { label: "Uptime", value: "99.9%", trend: "+0.1%", icon: Shield, color: "text-green-500" },
    { label: "Deployments", value: "847", trend: "+23", icon: Zap, color: "text-blue-500" }
  ];

  const menuCards = [
    {
      title: "Pipeline",
      description: "Manage CI/CD pipelines and deployments across multiple cloud providers",
      icon: Activity,
      href: "/pipeline",
      status: "success" as const,
      statusText: "All Systems Operational",
      stats: "12 Active Pipelines"
    },
    {
      title: "Monitoring",
      description: "Real-time metrics, alerts, and performance monitoring dashboards",
      icon: BarChart3,
      href: "/monitoring",
      status: "success" as const,
      statusText: "All Services Healthy",
      stats: "99.9% Uptime"
    },
    {
      title: "Costs",
      description: "Track and optimize spending across AWS, Azure, and GCP",
      icon: Cloud,
      href: "/costs",
      status: "warning" as const,
      statusText: "Budget Alert",
      stats: "$2,847 This Month"
    },
    {
      title: "Logs",
      description: "Centralized logging with real-time streaming and search",
      icon: FileText,
      href: "/logs",
      status: "success" as const,
      statusText: "Streaming Active",
      stats: "2.4M Events Today"
    }
  ];

  const recentActivity = [
    { action: "Pipeline deployed", project: "web-app-prod", time: "2 min ago", status: "success" },
    { action: "Cost alert triggered", project: "ml-training", time: "15 min ago", status: "warning" },
    { action: "Backup completed", project: "database-cluster", time: "1 hour ago", status: "success" },
    { action: "Scaling event", project: "api-gateway", time: "2 hours ago", status: "pending" }
  ];

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-8"
      >
        <h1 className="text-4xl font-bold mb-4">Welcome to SnapDeploy</h1>
        <p className="text-xl text-muted-foreground">
          Manage your multi-cloud infrastructure from a single dashboard
        </p>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-hover transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className={`text-sm ${stat.trend.startsWith('+') || stat.trend.includes('%') ? 'text-success' : 'text-destructive'}`}>
                      {stat.trend} vs last month
                    </p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Menu Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {menuCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Link to={card.href} className="block">
              <Card className="h-full hover:shadow-hover transition-all duration-300 hover:scale-[1.02] cursor-pointer border-2 hover:border-primary/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <card.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{card.title}</CardTitle>
                        <CardDescription className="text-sm">{card.stats}</CardDescription>
                      </div>
                    </div>
                    <StatusBadge status={card.status} text={card.statusText} />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {card.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <StatusBadge status={activity.status as any} />
                    <div>
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">{activity.project}</p>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}