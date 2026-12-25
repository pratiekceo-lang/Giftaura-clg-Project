import React from 'react';
import { Banknote, Building2, CreditCard, QrCode } from 'lucide-react';
import { PaymentMethod } from '../../types/database';

interface CheckoutPaymentMethodsProps {
  paymentMethod: PaymentMethod;
  onChangeMethod: (method: PaymentMethod) => void;
  upiId: string;
  onChangeUpiId: (value: string) => void;
  stepNumber?: number;
  onFocusSection?: () => void;
}

export const CheckoutPaymentMethods: React.FC<CheckoutPaymentMethodsProps> = ({
  paymentMethod,
  onChangeMethod,
  upiId,
  onChangeUpiId,
  stepNumber = 2,
  onFocusSection,
}) => {
  return (
    <div
      onFocusCapture={onFocusSection}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-5"
    >
      <div className="flex items-center gap-2.5 pb-3 border-b border-[#F3DDD8]">
        <div className="w-7 h-7 rounded-full bg-[#FFF0F5] text-[#A31F4B] font-bold text-xs flex items-center justify-center shrink-0">
          {stepNumber}
        </div>
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2A1418] leading-tight">
            Payment Method
          </h2>
          <p className="text-[11.5px] text-[#5C3D3A]">
            Choose how you&apos;d like to complete your order.
          </p>
        </div>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Payment method">
        {/* UPI / QR */}
        <label
          className={`flex items-start gap-3 p-4 min-h-[44px] rounded-2xl border cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-[#A31F4B]/30 ${
            paymentMethod === 'upi'
              ? 'border-[#A31F4B] bg-[#F8E7E4]'
              : 'border-[#F3DDD8] bg-white hover:bg-[#FFF9F3]'
          }`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="upi"
            checked={paymentMethod === 'upi'}
            onChange={() => onChangeMethod('upi')}
            className="accent-[#A31F4B] mt-1 w-4 h-4 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-semibold text-xs sm:text-sm text-[#2A1418] flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#A31F4B] shrink-0" />
                <span>UPI / QR (GPay, PhonePe, Paytm, BHIM)</span>
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                FASTEST
              </span>
            </div>
            {paymentMethod === 'upi' && (
              <div className="mt-3 pt-3 border-t border-[#EBD3CF] text-xs space-y-2">
                <p className="text-[#5C3D3A]">
                  Pay using your UPI ID or scan the QR after confirming.
                </p>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => onChangeUpiId(e.target.value)}
                  placeholder="username@upi"
                  aria-label="UPI ID"
                  className="bg-white border border-[#EBD3CF] rounded-2xl px-3.5 h-11 text-sm text-[#2A1418] w-full max-w-xs focus:outline-none focus:border-[#A31F4B] focus:ring-2 focus:ring-[#A31F4B]/15"
                />
              </div>
            )}
          </div>
        </label>

        {/* Card */}
        <label
          className={`flex items-start gap-3 p-4 min-h-[44px] rounded-2xl border cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-[#A31F4B]/30 ${
            paymentMethod === 'card'
              ? 'border-[#A31F4B] bg-[#F8E7E4]'
              : 'border-[#F3DDD8] bg-white hover:bg-[#FFF9F3]'
          }`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="card"
            checked={paymentMethod === 'card'}
            onChange={() => onChangeMethod('card')}
            className="accent-[#A31F4B] mt-1 w-4 h-4 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-xs sm:text-sm text-[#2A1418] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#A31F4B] shrink-0" />
              <span>Credit or Debit Card (Visa, MasterCard, RuPay)</span>
            </span>
            <span className="text-[11.5px] text-[#5C3D3A] block mt-0.5">
              256-bit encrypted card checkout.
            </span>
          </div>
        </label>

        {/* Net Banking */}
        <label
          className={`flex items-start gap-3 p-4 min-h-[44px] rounded-2xl border cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-[#A31F4B]/30 ${
            paymentMethod === 'netbanking'
              ? 'border-[#A31F4B] bg-[#F8E7E4]'
              : 'border-[#F3DDD8] bg-white hover:bg-[#FFF9F3]'
          }`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="netbanking"
            checked={paymentMethod === 'netbanking'}
            onChange={() => onChangeMethod('netbanking')}
            className="accent-[#A31F4B] mt-1 w-4 h-4 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-xs sm:text-sm text-[#2A1418] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#A31F4B] shrink-0" />
              <span>Net Banking (All Major Indian Banks)</span>
            </span>
          </div>
        </label>

        {/* Cash on Delivery */}
        <label
          className={`flex items-start gap-3 p-4 min-h-[44px] rounded-2xl border cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-[#A31F4B]/30 ${
            paymentMethod === 'cod'
              ? 'border-[#A31F4B] bg-[#F8E7E4]'
              : 'border-[#F3DDD8] bg-white hover:bg-[#FFF9F3]'
          }`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="cod"
            checked={paymentMethod === 'cod'}
            onChange={() => onChangeMethod('cod')}
            className="accent-[#A31F4B] mt-1 w-4 h-4 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-xs sm:text-sm text-[#2A1418] flex items-center gap-2">
              <Banknote className="w-4 h-4 text-[#A31F4B] shrink-0" />
              <span>Cash on Delivery (COD)</span>
            </span>
            <span className="text-[11.5px] text-[#5C3D3A] block mt-0.5">
              Pay cash or scan courier QR on arrival.
            </span>
          </div>
        </label>
      </div>
    </div>
  );
};
