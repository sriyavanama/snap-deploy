import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Play, 
  Pause,
  Clock,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle
} from "lucide-react";

interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warning" | "error" | "debug";
  service: string;
  message: string;
  source: string;
}

export default function LogsPage() {
  const [isStreaming, setIsStreaming] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "1",
      timestamp: new Date().toISOString(),
      level: "info",
      service: "api-gateway",
      message: "Request processed successfully for user authentication",
      source: "production"
    },
    {
      id: "2", 
      timestamp: new Date(Date.now() - 30000).toISOString(),
      level: "warning",
      service: "database",
      message: "Connection pool nearing maximum capacity (85% utilized)",
      source: "production"
    },
    {
      id: "3",
      timestamp: new Date(Date.now() - 60000).toISOString(),
      level: "error",
      service: "payment-processor",
      message: "Payment gateway timeout - transaction failed for order #12345",
      source: "production"
    },
    {
      id: "4",
      timestamp: new Date(Date.now() - 90000).toISOString(),
      level: "info",
      service: "cdn",
      message: "Cache invalidation completed for region us-east-1",
      source: "production"
    },
    {
      id: "5",
      timestamp: new Date(Date.now() - 120000).toISOString(),
      level: "debug",
      service: "load-balancer",
      message: "Health check passed for all backend instances",
      source: "staging"
    }
  ]);

  // Simulate real-time log streaming
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      const newLog: LogEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        level: ["info", "warning", "error", "debug"][Math.floor(Math.random() * 4)] as LogEntry["level"],
        service: ["api-gateway", "database", "auth-service", "cdn", "load-balancer"][Math.floor(Math.random() * 5)],
        message: [
          "Request processed successfully",
          "Configuration updated",
          "Cache miss detected",
          "Security scan completed", 
          "Backup operation started",
          "Performance threshold exceeded",
          "New deployment detected"
        ][Math.floor(Math.random() * 7)],
        source: Math.random() > 0.7 ? "staging" : "production"
      };

      setLogs(prev => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
    }, 3000);

    return () => clearInterval(interval);
  }, [isStreaming]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = selectedLevel === "all" || log.level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const levelCounts = {
    info: logs.filter(log => log.level === "info").length,
    warning: logs.filter(log => log.level === "warning").length,
    error: logs.filter(log => log.level === "error").length,
    debug: logs.filter(log => log.level === "debug").length
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "info": return <Info className="h-4 w-4" />;
      case "warning": return <AlertTriangle className="h-4 w-4" />;
      case "error": return <XCircle className="h-4 w-4" />;
      case "debug": return <CheckCircle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "info": return "text-blue-500 bg-blue-50 dark:bg-blue-950";
      case "warning": return "text-warning bg-warning/10";
      case "error": return "text-destructive bg-destructive/10";
      case "debug": return "text-muted-foreground bg-muted/50";
      default: return "text-muted-foreground bg-muted/50";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold">System Logs</h1>
          <p className="text-muted-foreground">Real-time log streaming and analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isStreaming ? "default" : "outline"}
            onClick={() => setIsStreaming(!isStreaming)}
            className="flex items-center gap-2"
          >
            {isStreaming ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isStreaming ? "Pause Stream" : "Resume Stream"}
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </motion.div>

      {/* Log Level Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(levelCounts).map(([level, count], index) => (
          <motion.div
            key={level}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="cursor-pointer hover:shadow-hover transition-all duration-300" 
                  onClick={() => setSelectedLevel(selectedLevel === level ? "all" : level)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground capitalize">{level}</p>
                    <p className="text-2xl font-bold">{count}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${getLevelColor(level)}`}>
                    {getLevelIcon(level)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs by message or service..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="px-3 py-2 border rounded-md bg-background"
                >
                  <option value="all">All Levels</option>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                  <option value="debug">Debug</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Logs Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Live Logs ({filteredLogs.length})
            </CardTitle>
            {isStreaming && (
              <Badge className="bg-success text-success-foreground animate-pulse">
                Streaming Live
              </Badge>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto">
              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No logs match your current filters
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredLogs.map((log, index) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-start gap-4 p-3 hover:bg-muted/50 transition-colors border-b last:border-b-0"
                    >
                      <div className="flex items-center gap-2 min-w-[80px]">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground font-mono">
                          {formatTimestamp(log.timestamp)}
                        </span>
                      </div>
                      
                      <div className={`flex items-center gap-1 min-w-[80px] px-2 py-1 rounded text-xs font-medium ${getLevelColor(log.level)}`}>
                        {getLevelIcon(log.level)}
                        {log.level.toUpperCase()}
                      </div>
                      
                      <Badge variant="outline" className="min-w-[120px] justify-center">
                        {log.service}
                      </Badge>
                      
                      <div className="flex-1">
                        <p className="text-sm leading-relaxed">{log.message}</p>
                      </div>
                      
                      <Badge variant={log.source === "production" ? "default" : "secondary"} className="text-xs">
                        {log.source}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}