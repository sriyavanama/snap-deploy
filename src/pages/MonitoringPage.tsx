import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Server,
  AlertTriangle,
  TrendingUp,
  Eye
} from "lucide-react";
import { SimpleChartContainer, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "@/components/ui/simple-chart";

export default function MonitoringPage() {
  // Mock data for charts
  const performanceData = [
    { time: '00:00', cpu: 45, memory: 62, network: 23 },
    { time: '04:00', cpu: 52, memory: 58, network: 31 },
    { time: '08:00', cpu: 78, memory: 71, network: 45 },
    { time: '12:00', cpu: 85, memory: 76, network: 52 },
    { time: '16:00', cpu: 72, memory: 69, network: 38 },
    { time: '20:00', cpu: 58, memory: 64, network: 28 },
  ];

  const uptimeData = [
    { time: 'Mon', uptime: 99.9 },
    { time: 'Tue', uptime: 99.8 },
    { time: 'Wed', uptime: 100 },
    { time: 'Thu', uptime: 99.9 },
    { time: 'Fri', uptime: 99.7 },
    { time: 'Sat', uptime: 100 },
    { time: 'Sun', uptime: 99.9 },
  ];

  const services = [
    { name: "API Gateway", status: "healthy", uptime: "99.9%", response: "45ms" },
    { name: "Database Cluster", status: "healthy", uptime: "99.8%", response: "12ms" },
    { name: "CDN", status: "warning", uptime: "99.5%", response: "230ms" },
    { name: "Load Balancer", status: "healthy", uptime: "100%", response: "8ms" },
    { name: "Cache Layer", status: "healthy", uptime: "99.9%", response: "3ms" },
  ];

  const alerts = [
    { severity: "high", message: "High CPU usage detected on production servers", time: "2 min ago" },
    { severity: "medium", message: "Memory usage approaching threshold", time: "15 min ago" },
    { severity: "low", message: "Disk usage above 80% on backup servers", time: "1 hour ago" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold">System Monitoring</h1>
          <p className="text-muted-foreground">Real-time infrastructure health and performance metrics</p>
        </div>
        <Badge className="bg-success text-success-foreground">
          All Systems Operational
        </Badge>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Overall Uptime", value: "99.9%", icon: Server, trend: "+0.1%", color: "text-success" },
          { label: "Avg Response Time", value: "45ms", icon: Wifi, trend: "-12ms", color: "text-primary" },
          { label: "Active Services", value: "24", icon: Activity, trend: "+2", color: "text-blue-500" },
          { label: "CPU Usage", value: "72%", icon: Cpu, trend: "+5%", color: "text-warning" }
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
                    <p className={`text-sm ${metric.trend.startsWith('+') && !metric.label.includes('CPU') ? 'text-success' : metric.trend.startsWith('-') ? 'text-success' : 'text-warning'}`}>
                      {metric.trend} vs last hour
                    </p>
                  </div>
                  <metric.icon className={`h-8 w-8 ${metric.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Performance Charts */}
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
                System Performance (24h)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChartContainer data={performanceData} className="h-64">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="time" className="text-muted-foreground" />
                  <YAxis className="text-muted-foreground" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="cpu" stroke="hsl(var(--destructive))" strokeWidth={2} name="CPU %" />
                  <Line type="monotone" dataKey="memory" stroke="hsl(var(--primary))" strokeWidth={2} name="Memory %" />
                  <Line type="monotone" dataKey="network" stroke="hsl(var(--success))" strokeWidth={2} name="Network %" />
                </LineChart>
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
                <Activity className="h-5 w-5" />
                Uptime Trend (7 days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChartContainer data={uptimeData} className="h-64">
                <AreaChart data={uptimeData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="time" className="text-muted-foreground" />
                  <YAxis domain={[99, 100]} className="text-muted-foreground" />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="uptime" 
                    stroke="hsl(var(--success))" 
                    fill="hsl(var(--success))" 
                    fillOpacity={0.3}
                    name="Uptime %"
                  />
                </AreaChart>
              </SimpleChartContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Services Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Service Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {services.map((service, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${service.status === 'healthy' ? 'bg-success' : 'bg-warning'}`} />
                    <span className="font-medium">{service.name}</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span>Uptime: {service.uptime}</span>
                    <span>Response: {service.response}</span>
                    <Badge variant={service.status === 'healthy' ? 'default' : 'secondary'}>
                      {service.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Alerts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Recent Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      alert.severity === 'high' ? 'bg-destructive' : 
                      alert.severity === 'medium' ? 'bg-warning' : 'bg-blue-500'
                    }`} />
                    <span>{alert.message}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{alert.time}</span>
                    <Badge variant="outline" className="capitalize">
                      {alert.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}