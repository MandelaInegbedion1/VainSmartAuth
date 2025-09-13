import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTransactions } from "@/hooks/use-wallet";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Send, AlertCircle } from "lucide-react";

const p2pTransferSchema = z.object({
  recipientId: z.string().min(1, "Recipient ID is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  description: z.string().optional(),
});

type P2PTransferForm = z.infer<typeof p2pTransferSchema>;

interface P2PTransferDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
}

export default function P2PTransferDialog({
  isOpen,
  onClose,
  currentBalance,
}: P2PTransferDialogProps) {
  const { performP2PTransfer, isPerformingTransfer } = useTransactions();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<P2PTransferForm>({
    resolver: zodResolver(p2pTransferSchema),
    defaultValues: {
      recipientId: "",
      amount: 0,
      description: "",
    },
  });

  const onSubmit = async (data: P2PTransferForm) => {
    try {
      setError(null);

      // Validate sufficient balance
      if (data.amount > currentBalance) {
        setError("Insufficient balance for this transfer");
        return;
      }

      await performP2PTransfer({
        toUserId: data.recipientId,
        amount: data.amount,
        description: data.description,
      });

      toast({
        title: "Transfer Successful",
        description: `Successfully sent ${formatCurrency(data.amount)} to ${data.recipientId}`,
      });

      form.reset();
      onClose();
    } catch (error) {
      console.error("P2P transfer error:", error);
      setError(error instanceof Error ? error.message : "Failed to complete transfer");
    }
  };

  const handleClose = () => {
    form.reset();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose} data-testid="dialog-p2p-transfer">
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Money
          </DialogTitle>
          <DialogDescription>
            Transfer money from your wallet to another user's wallet instantly.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive" data-testid="alert-transfer-error">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="text-sm text-muted-foreground">Available Balance</div>
              <div className="text-lg font-semibold" data-testid="text-available-balance">
                {formatCurrency(currentBalance)}
              </div>
            </div>

            <FormField
              control={form.control}
              name="recipientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipient User ID</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter recipient's user ID"
                      {...field}
                      data-testid="input-recipient-id"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      data-testid="input-transfer-amount"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What's this transfer for?"
                      className="resize-none"
                      {...field}
                      data-testid="input-transfer-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose}
                data-testid="button-cancel-transfer"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPerformingTransfer}
                data-testid="button-send-transfer"
              >
                {isPerformingTransfer ? "Sending..." : "Send Money"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}