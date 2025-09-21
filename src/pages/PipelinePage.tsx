import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  Play, 
  GitBranch, 
  Clock, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Settings,
  Eye,
  Terminal
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";

interface Pipeline {
  id: string;
  name: string;
  status: "success" | "error" | "pending" | "warning";
  lastRun: string;
  duration: string;
  branch: string;
  commit: string;
  environment: string;
}

export default function PipelinePage() {
  const { toast } = useToast();
  const [isDeploying, setIsDeploying] = useState(false);
  
  const [pipelines] = useState<Pipeline[]>([
    {
      id: "1",
      name: "web-app-production",
      status: "success",
      lastRun: "2 minutes ago",
      duration: "3m 42s",
      branch: "main",
      commit: "a7f8d23",
      environment: "Production"
    },
    {
      id: "2", 
      name: "api-gateway-staging",
      status: "pending",
      lastRun: "Running now",
      duration: "1m 15s",
      branch: "develop",
      commit: "b9e2f41",
      environment: "Staging"
    },
    {
      id: "3",
      name: "ml-training-pipeline",
      status: "error",
      lastRun: "1 hour ago",
      duration: "Failed at 2m 30s",
      branch: "feature/new-model",
      commit: "c3d5a89",
      environment: "Development"
    },
    {
      id: "4",
      name: "database-backup",
      status: "success",
      lastRun: "6 hours ago",
      duration: "45s",
      branch: "main",
      commit: "d1f7b12",
      environment: "Production"
    }
  ]);

  const handleDeploy = async (pipelineId: string) => {
    setIsDeploying(true);
    
    toast({
      title: "Deployment Started",
      description: "Pipeline deployment is now in progress...",
    });

    // Simulate API call
    setTimeout(() => {
      setIsDeploying(false);
      toast({
        title: "Deployment Initiated",
        description: "Check the pipeline status for updates.",
      });
    }, 2000);
  };

  const environmentColors = {
    "Production": "bg-destructive",
    "Staging": "bg-warning", 
    "Development": "bg-primary"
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
          <h1 className="text-3xl font-bold">CI/CD Pipelines</h1>
          <p className="text-muted-foreground">Manage deployments across multiple environments</p>
        </div>
        <Button 
          onClick={() => handleDeploy("new")}
          disabled={isDeploying}
          className="flex items-center gap-2"
        >
          {isDeploying ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          New Deployment
        </Button>
      </motion.div>

      {/* Pipeline Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Pipelines", value: "12", icon: GitBranch, color: "text-primary" },
          { label: "Successful", value: "8", icon: CheckCircle, color: "text-success" },
          { label: "Failed", value: "1", icon: XCircle, color: "text-destructive" },
          { label: "Running", value: "3", icon: Clock, color: "text-warning" }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Pipelines List */}
      <div className="space-y-4">
        {pipelines.map((pipeline, index) => (
          <motion.div
            key={pipeline.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            <Card className="hover:shadow-hover transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {pipeline.name}
                        <Badge 
                          className={`text-white ${environmentColors[pipeline.environment as keyof typeof environmentColors]}`}
                        >
                          {pipeline.environment}
                        </Badge>
                      </CardTitle>
                      <CardDescription className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1">
                          <GitBranch className="h-3 w-3" />
                          {pipeline.branch}
                        </span>
                        <span className="flex items-center gap-1">
                          <Terminal className="h-3 w-3" />
                          {pipeline.commit}
                        </span>
                      </CardDescription>
                    </div>
                  </div>
                  <StatusBadge status={pipeline.status} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Last run: {pipeline.lastRun}
                    </span>
                    <span>Duration: {pipeline.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      View Logs
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4 mr-1" />
                      Configure
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => handleDeploy(pipeline.id)}
                      disabled={isDeploying || pipeline.status === "pending"}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Deploy
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}