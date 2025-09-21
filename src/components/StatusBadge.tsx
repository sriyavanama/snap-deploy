import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "success" | "error" | "pending" | "warning";
  text?: string;
  className?: string;
}

const statusConfig = {
  success: {
    icon: CheckCircle,
    variant: "default" as const,
    className: "bg-success text-success-foreground",
    text: "Success"
  },
  error: {
    icon: XCircle,
    variant: "destructive" as const,
    className: "bg-destructive text-destructive-foreground",
    text: "Error"
  },
  pending: {
    icon: Clock,
    variant: "secondary" as const,
    className: "bg-warning text-warning-foreground",
    text: "Pending"
  },
  warning: {
    icon: AlertTriangle,
    variant: "outline" as const,
    className: "bg-warning text-warning-foreground border-warning",
    text: "Warning"
  }
};

export function StatusBadge({ status, text, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge 
      variant={config.variant} 
      className={cn(config.className, "flex items-center gap-1", className)}
    >
      <Icon className="h-3 w-3" />
      {text || config.text}
    </Badge>
  );
}