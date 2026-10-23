import { apiRequest } from './apiClient';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export interface PaymentConfigResponse {
  success: boolean;
  configured: boolean;
  keyId: string | null;
}

export interface RazorpayOrderResponse {
  success: boolean;
  configured: boolean;
  orderId?: string;
  orderNumber?: string;
  razorpayOrderId?: string;
  amount?: number;
  amountPaise?: number;
  currency?: string;
  keyId?: string;
  message?: string;
}

export interface VerifyPaymentPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  orderId?: string;
}

export const paymentApi = {
  async getConfig(): Promise<PaymentConfigResponse> {
    return apiRequest('/payments/config');
  },

  async createPaymentOrder(orderId: string): Promise<RazorpayOrderResponse> {
    return apiRequest('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  },

  async verifyPayment(payload: VerifyPaymentPayload): Promise<{
    success: boolean;
    verified: boolean;
    message: string;
    order?: any;
    payment?: any;
  }> {
    return apiRequest('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Safely load official Razorpay SDK script dynamically
   */
  async loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        console.error('[PulseNet] Failed to load Razorpay checkout script');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  },

  /**
   * Open Real Razorpay Standard Checkout UI
   */
  async openCheckout(options: {
    keyId: string;
    razorpayOrderId: string;
    amountPaise: number;
    currency?: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    onSuccess: (paymentResult: VerifyPaymentPayload) => Promise<void> | void;
    onDismiss?: () => void;
  }): Promise<void> {
    const isLoaded = await this.loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
      throw new Error('Unable to initialize Razorpay Standard Checkout. Please check your network connection.');
    }

    const rzpOptions = {
      key: options.keyId,
      amount: options.amountPaise,
      currency: options.currency || 'INR',
      name: 'PulseNet Emergency Healthcare',
      description: `Medicine Order ${options.orderNumber}`,
      image: '/favicon.ico',
      order_id: options.razorpayOrderId,
      prefill: {
        name: options.customerName,
        contact: options.customerPhone,
        email: options.customerEmail || 'patient@pulsenet.health',
      },
      theme: {
        color: '#E11D48', // PulseNet rose emergency color
      },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        await options.onSuccess({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: () => {
          if (options.onDismiss) options.onDismiss();
        },
      },
    };

    const rzp = new window.Razorpay(rzpOptions);
    rzp.open();
  },
};
