/**
 * Razorpay Payment Integration Service for Giftora (Indian E-commerce)
 */

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export interface RazorpayOrderPayload {
  amount: number; // in INR
  currency: string;
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
}

export const paymentService = {
  /**
   * Dynamically loads Razorpay checkout script if not already present
   */
  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  },

  /**
   * Initializes Razorpay checkout window
   */
  async openRazorpayCheckout({
    amount,
    currency = 'INR',
    orderId,
    customerName,
    email,
    phone,
    onSuccess,
    onFailure,
  }: RazorpayOrderPayload & {
    onSuccess: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => void;
    onFailure: (error: any) => void;
  }) {
    const loaded = await this.loadRazorpayScript();
    if (!loaded) {
      onFailure(new Error('Razorpay SDK failed to load. Please check your internet connection.'));
      return;
    }

    // Public Key ID (safe in frontend, secrets stay on server/Edge functions)
    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_giftora_demo';

    const options = {
      key: keyId,
      amount: Math.round(amount * 100), // in paise
      currency,
      name: 'Giftora Boutique',
      description: `Payment for Order #${orderId}`,
      image: '/src/assets/images/category_celebration_cake_1797684392463.webp',
      order_id: undefined, // Generated on backend in production
      prefill: {
        name: customerName,
        email,
        contact: phone,
      },
      theme: {
        color: '#B72F5C',
      },
      handler: function (response: any) {
        onSuccess(response);
      },
      modal: {
        ondismiss: function () {
          onFailure(new Error('Payment window dismissed by user.'));
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        onFailure(resp.error);
      });
      rzp.open();
    } catch (err) {
      onFailure(err);
    }
  },
};
