import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, TrendingUp } from "lucide-react";

interface TransactionFormProps {
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

export const TransactionForm = ({ onSubmit, isLoading }: TransactionFormProps) => {
  const [formData, setFormData] = useState({
    step: "",
    type: "",
    amount: "",
    oldbalanceOrg: "",
    newbalanceOrig: "",
    oldbalanceDest: "",
    newbalanceDest: "",
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      step: Number(formData.step),
      type: formData.type,
      amount: Number(formData.amount),
      oldbalanceOrg: Number(formData.oldbalanceOrg),
      newbalanceOrig: Number(formData.newbalanceOrig),
      oldbalanceDest: Number(formData.oldbalanceDest),
      newbalanceDest: Number(formData.newbalanceDest),
    };

    onSubmit(payload);
  };

  return (
    <Card className="shadow-xl border-border/40 rounded-2xl">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-t-2xl border-b">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl font-semibold">Transaction Analysis</CardTitle>
            <CardDescription className="text-sm">
              Enter transaction details for fraud scoring
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-8">

          {/* Transaction Type + Step */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="font-medium">Transaction Type</Label>
              <Select
                value={formData.type}
                onValueChange={(v) => updateField("type", v)}
              >
                <SelectTrigger className="h-12 text-base bg-background">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PAYMENT">Payment</SelectItem>
                  <SelectItem value="TRANSFER">Transfer</SelectItem>
                  <SelectItem value="CASH_OUT">Cash Out</SelectItem>
                  <SelectItem value="DEBIT">Debit</SelectItem>
                  <SelectItem value="CASH_IN">Cash In</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-medium">Time Step</Label>
              <Input
                type="number"
                placeholder="e.g., 45"
                value={formData.step}
                onChange={(e) => updateField("step", e.target.value)}
                className="h-12 text-base"
              />
            </div>
          </div>

          {/* Transaction Amount */}
          <div className="space-y-2">
            <Label className="font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Transaction Amount
            </Label>
            <Input
              type="number"
              step="0.01"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={(e) => updateField("amount", e.target.value)}
              className="h-12 text-lg font-semibold"
            />
          </div>

          {/* Account Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* Origin */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Origin Account
              </h3>

              <div className="space-y-2">
                <Label>Old Balance</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.oldbalanceOrg}
                  onChange={(e) => updateField("oldbalanceOrg", e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label>New Balance</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.newbalanceOrig}
                  onChange={(e) => updateField("newbalanceOrig", e.target.value)}
                  className="h-11"
                />
              </div>
            </div>

            {/* Destination */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Destination Account
              </h3>

              <div className="space-y-2">
                <Label>Old Balance</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.oldbalanceDest}
                  onChange={(e) => updateField("oldbalanceDest", e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label>New Balance</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.newbalanceDest}
                  onChange={(e) => updateField("newbalanceDest", e.target.value)}
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 rounded-xl shadow-md"
            disabled={isLoading}
          >
            {isLoading ? "Analyzing..." : "Analyze Transaction"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
