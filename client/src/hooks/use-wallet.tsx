import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { 
  getWallet, 
  createWallet, 
  updateWalletBalance,
  performP2PTransfer,
  getTransactionsByUser,
  createPlatformWallet,
  getPlatformWallet,
  addCommissionToPlatform
} from "@/lib/firestore-wallets";
import type { Wallet, Transaction } from "@shared/schema";

export function useWallet() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Get user's wallet
  const {
    data: wallet,
    isLoading: isWalletLoading,
    error: walletError,
    refetch: refetchWallet
  } = useQuery({
    queryKey: ['wallet', user?.uid],
    queryFn: () => user?.uid ? getWallet(user.uid) : null,
    enabled: !!user?.uid,
  });

  // Create wallet mutation
  const createWalletMutation = useMutation({
    mutationFn: ({ userId, walletType }: { userId: string; walletType: "customer" | "merchant" | "platform" }) =>
      createWallet(userId, walletType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
    },
  });

  // Update wallet balance mutation  
  const updateBalanceMutation = useMutation({
    mutationFn: ({ userId, newBalance }: { userId: string; newBalance: number }) =>
      updateWalletBalance(userId, newBalance),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
    },
  });

  return {
    wallet,
    isWalletLoading,
    walletError,
    refetchWallet,
    createWallet: createWalletMutation.mutateAsync,
    updateBalance: updateBalanceMutation.mutateAsync,
    isCreatingWallet: createWalletMutation.isPending,
    isUpdatingBalance: updateBalanceMutation.isPending,
  };
}

export function useTransactions() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get user's transactions
  const {
    data: transactions = [],
    isLoading: isTransactionsLoading,
    error: transactionsError,
    refetch: refetchTransactions
  } = useQuery({
    queryKey: ['transactions', user?.uid],
    queryFn: () => user?.uid ? getTransactionsByUser(user.uid) : [],
    enabled: !!user?.uid,
  });

  // P2P Transfer mutation
  const p2pTransferMutation = useMutation({
    mutationFn: ({ 
      toUserId, 
      amount, 
      description 
    }: { 
      toUserId: string; 
      amount: number; 
      description?: string; 
    }) => {
      if (!user?.uid) throw new Error("User not authenticated");
      return performP2PTransfer(user.uid, toUserId, amount, description);
    },
    onSuccess: () => {
      // Invalidate both wallet and transactions queries
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
      queryClient.invalidateQueries({ queryKey: ['transactions', user?.uid] });
    },
  });

  return {
    transactions,
    isTransactionsLoading,
    transactionsError,
    refetchTransactions,
    performP2PTransfer: p2pTransferMutation.mutateAsync,
    isPerformingTransfer: p2pTransferMutation.isPending,
  };
}

export function usePlatformWallet() {
  const queryClient = useQueryClient();

  // Get platform wallet (admin only)
  const {
    data: platformWallet,
    isLoading: isPlatformWalletLoading,
    error: platformWalletError,
    refetch: refetchPlatformWallet
  } = useQuery({
    queryKey: ['wallet', 'platformWallet'],
    queryFn: () => getPlatformWallet(),
  });

  // Create platform wallet mutation
  const createPlatformWalletMutation = useMutation({
    mutationFn: createPlatformWallet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', 'platformWallet'] });
    },
  });

  // Add commission mutation
  const addCommissionMutation = useMutation({
    mutationFn: (amount: number) => addCommissionToPlatform(amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', 'platformWallet'] });
    },
  });

  return {
    platformWallet,
    isPlatformWalletLoading,
    platformWalletError,
    refetchPlatformWallet,
    createPlatformWallet: createPlatformWalletMutation.mutateAsync,
    addCommission: addCommissionMutation.mutateAsync,
    isCreatingPlatformWallet: createPlatformWalletMutation.isPending,
    isAddingCommission: addCommissionMutation.isPending,
  };
}