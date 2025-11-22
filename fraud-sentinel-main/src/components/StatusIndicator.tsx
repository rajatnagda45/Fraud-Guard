import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Activity } from "lucide-react";

interface StatusIndicatorProps {
  apiUrl: string;
}

export const StatusIndicator = ({ apiUrl }: StatusIndicatorProps) => {
  const [status, setStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch(`${apiUrl}/`);
        const data = await response.json();
        setStatus(data.status === "ok" ? "online" : "offline");
      } catch (error) {
        setStatus("offline");
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30s

    return () => clearInterval(interval);
  }, [apiUrl]);

  return (
    <Badge
      variant={status === "online" ? "default" : status === "offline" ? "destructive" : "secondary"}
      className={`flex items-center gap-2 px-3 py-1.5 ${status === "online" && 'bg-success hover:bg-success/90'}`}
    >
      <Activity className="w-3 h-3" />
      {status === "checking" && "Checking..."}
      {status === "online" && "API Online"}
      {status === "offline" && "API Offline"}
    </Badge>
  );
};
