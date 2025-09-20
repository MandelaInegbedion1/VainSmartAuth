import { User } from 'firebase/auth';

// Paystack types
interface PaystackPop {
  setup: (options: PaystackOptions) => void;
  openIframe: () => void;
  resumeTransaction: (accessCode: string) => void;
}

interface PaystackOptions {
  key: string;
  email: string;
  amount: number; // Amount in kobo (minor currency units)
  currency?: string;
  ref?: string;
  callback?: (response: PaystackResponse) => void;
  onClose?: () => void;
  metadata?: {
    custom_fields?: Array<{
      display_name: string;
      variable_name: string;
      value: string;
    }>;
    [key: string]: any;
  };
}

interface PaystackResponse {
  message: string;
  redirecturl: string;
  reference: string;
  status: string;
  trans: string;
  transaction: string;
  trxref: string;
}

declare global {
  interface Window {
    PaystackPop?: PaystackPop;
  }
}

/**
 * Initialize Paystack checkout for wallet top-up
 */
export const initializeWalletTopUp = (
  user: User,
  amount: number, // Amount in Naira (will be converted to kobo)
  onSuccess: (response: PaystackResponse) => void,
  onClose?: () => void
) => {
  if (!window.PaystackPop) {
    console.error('❌ Paystack not loaded');
    throw new Error('Paystack library not loaded. Please refresh the page.');
  }

  const amountInKobo = Math.round(amount * 100); // Convert to kobo
  const reference = `wallet_topup_${user.uid}_${Date.now()}`;

  console.log(`🚀 Initializing Paystack checkout for wallet top-up:`, {
    email: user.email,
    amount: amountInKobo,
    amountInNaira: amount,
    reference
  });

  const paystackOptions: PaystackOptions = {
    key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '',
    email: user.email || '',
    amount: amountInKobo,
    currency: 'NGN',
    ref: reference,
    metadata: {
      custom_fields: [
        {
          display_name: 'Payment Type',
          variable_name: 'payment_type',
          value: 'wallet_topup'
        },
        {
          display_name: 'User ID',
          variable_name: 'user_id',
          value: user.uid
        },
        {
          display_name: 'Amount (Naira)',
          variable_name: 'amount_naira',
          value: amount.toString()
        }
      ]
    },
    callback: (response: PaystackResponse) => {
      console.log('✅ Paystack payment successful:', response);
      onSuccess(response);
    },
    onClose: () => {
      console.log('❌ Paystack popup closed by user');
      if (onClose) onClose();
    }
  };

  const handler = window.PaystackPop.setup(paystackOptions);
  handler.openIframe();
};

/**
 * Verify payment with backend
 */
export const verifyWalletTopUpPayment = async (
  reference: string,
  authToken: string
): Promise<{ success: boolean; newBalance?: number; error?: string }> => {
  console.log('🔍 Verifying wallet top-up payment:', { reference });

  try {
    const response = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        reference,
        paymentType: 'wallet_topup',
      }),
    });

    const data = await response.json();

    if (response.ok && data.status === 'success') {
      console.log('✅ Payment verification successful:', data);
      return {
        success: true,
        newBalance: data.data?.newBalance || 0,
      };
    } else {
      console.error('❌ Payment verification failed:', data);
      return {
        success: false,
        error: data.message || data.error || 'Payment verification failed',
      };
    }
  } catch (error) {
    console.error('❌ Error verifying payment:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error during verification',
    };
  }
};

/**
 * Load Paystack script dynamically
 */
export const loadPaystackScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.PaystackPop) {
      resolve();
      return;
    }

    // Check if script already exists
    const existingScript = document.getElementById('paystack-js');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve());
      existingScript.addEventListener('error', () => reject(new Error('Failed to load Paystack')));
      return;
    }

    // Create and load script
    const script = document.createElement('script');
    script.id = 'paystack-js';
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    
    script.onload = () => {
      console.log('✅ Paystack script loaded successfully');
      resolve();
    };
    
    script.onerror = () => {
      console.error('❌ Failed to load Paystack script');
      reject(new Error('Failed to load Paystack script'));
    };
    
    document.body.appendChild(script);
  });
};

/**
 * Format amount from kobo to naira with currency symbol
 */
export const formatAmount = (amountInKobo: number): string => {
  return `₦${(amountInKobo / 100).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Format amount that's already in major units (NGN) with currency symbol
 */
export const formatCurrency = (amountInNGN: number): string => {
  return `₦${amountInNGN.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Convert naira to kobo (minor currency units)
 */
export const toKobo = (amountInNaira: number): number => {
  return Math.round(amountInNaira * 100);
};

/**
 * Convert kobo to naira (major currency units)
 */
export const fromKobo = (amountInKobo: number): number => {
  return amountInKobo / 100;
};

/**
 * Validate amount for wallet top-up
 */
export const validateTopUpAmount = (amount: number): { valid: boolean; error?: string } => {
  if (amount < 100) {
    return { valid: false, error: 'Minimum top-up amount is ₦100' };
  }
  
  if (amount > 1000000) {
    return { valid: false, error: 'Maximum top-up amount is ₦1,000,000' };
  }
  
  if (amount % 1 !== 0) {
    return { valid: false, error: 'Amount must be a whole number' };
  }
  
  return { valid: true };
};