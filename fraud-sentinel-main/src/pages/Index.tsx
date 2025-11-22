import { useState } from "react";
import { TransactionForm } from "@/components/TransactionForm";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { StatusIndicator } from "@/components/StatusIndicator";
import { useToast } from "@/hooks/use-toast";
import { Shield, TrendingUp, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const API_URL = "http://127.0.0.1:8000";
// Update with your FastAPI URL

const Index = () => {
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (data: any) => {
    setIsLoading(true);
    setResults(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const result = await response.json();
      setResults(result);

      toast({
        title: "Analysis Complete",
        description: result.prediction === 1
          ? "⚠️ Potential fraud detected"
          : "✓ Transaction appears legitimate",
      });
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to analyze transaction. Please check if the API is running.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary via-primary to-accent shadow-md border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">FraudGuard</h1>
                <p className="text-sm text-white/80">Banking Transaction Security System</p>
              </div>
            </div>
            <StatusIndicator apiUrl={API_URL} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Alert className="mb-6 bg-primary/5 border-primary/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            This system uses machine learning to detect potentially fraudulent banking transactions in real-time.
            Enter transaction details below for analysis.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div>
            <TransactionForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>

          {/* Results Section */}
          <div>
            {results ? (
              <ResultsDisplay
                prediction={results.prediction}
                probability={results.probability}
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-4 p-8">
                  <div className="mx-auto w-20 h-20 bg-muted rounded-full flex items-center justify-center">
                    <TrendingUp className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Ready to Analyze</h3>
                    <p className="text-muted-foreground">
                      Submit a transaction to see fraud detection results
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t bg-muted/20">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2024 FraudGuard. Powered by Machine Learning.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
