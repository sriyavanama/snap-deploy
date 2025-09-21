import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { 
  Cloud, 
  DollarSign, 
  TrendingDown, 
  TrendingUp, 
  AlertTriangle,
  Download,
  Calendar,
  Target
} from "lucide-react";
import { SimpleChartContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "@/components/ui/simple-chart";

export default function CostsPage() {
  // Mock cost data
  const monthlyTrend = [
    { month: 'Jan', aws: 1200, azure: 800, gcp: 600 },
    { month: 'Feb', aws: 1150, azure: 850, gcp: 620 },
    { month: 'Mar', aws: 1300, azure: 900, gcp: 580 },
    { month: 'Apr', aws: 1250, azure: 820, gcp: 640 },
    { month: 'May', aws: 1400, azure: 950, gcp: 670 },
    { month: 'Jun', aws: 1320, azure: 780, gcp: 590 },
  ];

  const serviceBreakdown = [
    { name: 'Compute', value: 1200, color: 'hsl(var(--primary))' },
    { name: 'Storage', value: 400, color: 'hsl(var(--success))' },
    { name: 'Network', value: 300, color: 'hsl(var(--warning))' },
    { name: 'Database', value: 500, color: 'hsl(var(--destructive))' },
    { name: 'Other', value: 200, color: 'hsl(var(--muted))' },
  ];

  const providerCosts = [
    { 
      provider: 'AWS', 
      current: '$1,320', 
      lastMonth: '$1,250', 
      trend: '+5.6%', 
      budget: '$1,500',
      services: ['EC2', 'S3', 'RDS', 'CloudFront']
    },
    { 
      provider: 'Azure', 
      current: '$780', 
      lastMonth: '$820', 
      trend: '-4.9%', 
      budget: '$900',
      services: ['Virtual Machines', 'Blob Storage', 'SQL Database', 'CDN']
    },
    { 
      provider: 'GCP', 
      current: '$590', 
      lastMonth: '$640', 
      trend: '-7.8%', 
      budget: '$700',
      services: ['Compute Engine', 'Cloud Storage', 'Cloud SQL', 'Cloud CDN']
    },
  ];

  const costAlerts = [
    { type: 'Budget Alert', message: 'AWS spending is 88% of monthly budget', severity: 'warning' },
    { type: 'Anomaly', message: 'Unusual spike in GCP storage costs detected', severity: 'high' },
    { type: 'Optimization', message: '3 idle resources found across all providers', severity: 'medium' },
  ];

  const recommendations = [
    { title: 'Resize Underutilized Instances', savings: '$120/month', impact: 'Low' },
    { title: 'Enable Auto-scaling', savings: '$350/month', impact: 'Medium' },
    { title: 'Use Reserved Instances', savings: '$480/month', impact: 'High' },
    { title: 'Optimize Storage Classes', savings: '$90/month', impact: 'Low' },
  ];

  const totalCost = providerCosts.reduce((sum, provider) => sum + parseInt(provider.current.replace('$', '').replace(',', '')), 0);
  const totalBudget = providerCosts.reduce((sum, provider) => sum + parseInt(provider.budget.replace('$', '').replace(',', '')), 0);
  const budgetUsage = (totalCost / totalBudget * 100).toFixed(1);

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold">Cost Management</h1>
          <p className="text-muted-foreground">Monitor and optimize spending across cloud providers</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Badge className={`${parseFloat(budgetUsage) > 85 ? 'bg-warning' : 'bg-success'} text-white`}>
            {budgetUsage}% of Budget Used
          </Badge>
        </div>
      </motion.div>

      {/* Cost Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Monthly Cost", value: `$${totalCost.toLocaleString()}`, icon: DollarSign, trend: "-2.3%", color: "text-primary" },
          { label: "Monthly Budget", value: `$${totalBudget.toLocaleString()}`, icon: Target, trend: "On Track", color: "text-success" },
          { label: "Potential Savings", value: "$1,040", icon: TrendingDown, trend: "Available", color: "text-green-500" },
          { label: "Cost Alerts", value: "3", icon: AlertTriangle, trend: "Active", color: "text-warning" }
        ].map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{metric.label}</p>
                    <p className="text-2xl font-bold">{metric.value}</p>
                    <p className={`text-sm ${metric.trend.includes('-') || metric.trend === 'Available' ? 'text-success' : metric.trend === 'Active' ? 'text-warning' : 'text-muted-foreground'}`}>
                      {metric.trend}
                    </p>
                  </div>
                  <metric.icon className={`h-8 w-8 ${metric.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Monthly Cost Trend by Provider
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChartContainer data={monthlyTrend} className="h-64">
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-muted-foreground" />
                  <YAxis className="text-muted-foreground" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="aws" fill="hsl(var(--primary))" name="AWS" />
                  <Bar dataKey="azure" fill="hsl(var(--success))" name="Azure" />
                  <Bar dataKey="gcp" fill="hsl(var(--warning))" name="GCP" />
                </BarChart>
              </SimpleChartContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5" />
                Service Cost Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChartContainer data={serviceBreakdown} className="h-64">
                <PieChart>
                  <Pie
                    data={serviceBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {serviceBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </SimpleChartContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Provider Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cloud className="h-5 w-5" />
              Provider Cost Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {providerCosts.map((provider, index) => (
                <div key={index} className="p-4 rounded-lg border bg-muted/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold">{provider.provider}</h3>
                    <Badge className={`${provider.trend.startsWith('-') ? 'bg-success' : 'bg-warning'} text-white`}>
                      {provider.trend}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Month</p>
                      <p className="text-xl font-bold">{provider.current}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Last Month</p>
                      <p className="text-lg">{provider.lastMonth}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Budget</p>
                      <p className="text-lg">{provider.budget}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Budget Usage</p>
                      <p className="text-lg">
                        {(parseInt(provider.current.replace('$', '').replace(',', '')) / parseInt(provider.budget.replace('$', '').replace(',', '')) * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {provider.services.map((service, serviceIndex) => (
                      <Badge key={serviceIndex} variant="outline">{service}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Alerts and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Cost Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {costAlerts.map((alert, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        alert.severity === 'high' ? 'bg-destructive' : 
                        alert.severity === 'warning' ? 'bg-warning' : 'bg-blue-500'
                      }`} />
                      <div>
                        <p className="font-medium">{alert.type}</p>
                        <p className="text-sm text-muted-foreground">{alert.message}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {alert.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5" />
                Cost Optimization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendations.map((rec, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div>
                      <p className="font-medium">{rec.title}</p>
                      <p className="text-sm text-success">Save {rec.savings}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant={
                        rec.impact === 'High' ? 'default' : 
                        rec.impact === 'Medium' ? 'secondary' : 'outline'
                      }>
                        {rec.impact} Impact
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}