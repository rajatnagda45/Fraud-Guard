import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";

interface ResultsDisplayProps {
  prediction: number;
  probability: number | null;
}

export const ResultsDisplay = ({ prediction, probability }: ResultsDisplayProps) => {
  const isFraud = prediction === 1;
  const probabilityPercent = probability ? probability * 100 : 0;

  const getRiskLevel = () => {
    if (!probability) return "Unknown";
    if (probability < 0.3) return "Low";
    if (probability < 0.7) return "Medium";
    return "High";
  };

  const getRiskColor = () => {
    const risk = getRiskLevel();
    if (risk === "Low") return "success";
    if (risk === "Medium") return "warning";
    return "destructive";
  };

  return (
    <Card className="shadow-lg border-border/50 overflow-hidden">
      <CardHeader className={`${isFraud ? 'bg-destructive/10' : 'bg-success/10'} border-b`}>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">Analysis Results</CardTitle>
          <Badge
            variant={isFraud ? "destructive" : "default"}
            className={`px-4 py-2 text-sm font-bold ${!isFraud && 'bg-success hover:bg-success/90'}`}
          >
            {isFraud ? "FRAUD DETECTED" : "LEGITIMATE"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="flex items-center justify-center py-8">
          {isFraud ? (
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 bg-destructive/10 rounded-full">
                <XCircle className="w-16 h-16 text-destructive" />
              </div>
              <p className="text-lg font-semibold text-destructive">Transaction Flagged as Fraudulent</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 bg-success/10 rounded-full">
                <CheckCircle className="w-16 h-16 text-success" />
              </div>
              <p className="text-lg font-semibold text-success">Transaction Appears Safe</p>
            </div>
          )}
        </div>

        {probability !== null && (
          <div className="space-y-4 bg-muted/30 p-6 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <span className="font-semibold">Fraud Probability</span>
              </div>
              <span className="text-2xl font-bold">{probabilityPercent.toFixed(1)}%</span>
            </div>

            <Progress
              value={probabilityPercent}
              className="h-3"
            />

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-muted-foreground">Risk Level</span>
              <Badge variant={getRiskColor() as any} className="font-semibold">
                {getRiskLevel().toUpperCase()}
              </Badge>
            </div>
          </div>
        )}

        <div className="pt-4 border-t">
          <p className="text-sm text-muted-foreground text-center">
            Model Classification: <span className="font-semibold text-foreground">{isFraud ? "Class 1 (Fraud)" : "Class 0 (Legitimate)"}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
