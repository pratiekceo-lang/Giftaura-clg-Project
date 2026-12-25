import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, AlertCircle } from 'lucide-react';
import { ShippingAddress } from '../../types/ecommerce';
import { checkPincodeDelivery } from '../../utils/cart';
import { getDeliveryDateISO } from '../../utils/buyNow';

interface CheckoutAddressFormProps {
  address: ShippingAddress;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  onFieldChange?: (name: keyof ShippingAddress, value: string) => void;
  errors?: Record<string, string>;
  stepNumber?: number;
  showDeliveryChips?: boolean;
  showPincodeCheck?: boolean;
  onFocusSection?: () => void;
}

export const CheckoutAddressForm: React.FC<CheckoutAddressFormProps> = ({
  address,
  onChange,
  onFieldChange,
  errors = {},
  stepNumber = 1,
  showDeliveryChips = true,
  showPincodeCheck = true,
  onFocusSection,
}) => {
  const [pincodeResult, setPincodeResult] = useState<{
    serviceable: boolean;
    message: string;
  } | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const todayISO = getDeliveryDateISO(0);
  const tomorrowISO = getDeliveryDateISO(1);

  const isToday = address.deliveryDate === todayISO && !showDatePicker;
  const isTomorrow = address.deliveryDate === tomorrowISO && !showDatePicker;
  const isCustomDate =
    showDatePicker ||
    (Boolean(address.deliveryDate) &&
      address.deliveryDate !== todayISO &&
      address.deliveryDate !== tomorrowISO);

  const setField = (name: keyof ShippingAddress, value: string) => {
    if (onFieldChange) {
      onFieldChange(name, value);
    } else {
      onChange({
        target: { name, value },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleCheckPincode = () => {
    const res = checkPincodeDelivery(address.pincode);
    setPincodeResult({
      serviceable: res.serviceable,
      message: res.message,
    });
  };

  const inputBase =
    'w-full h-11 bg-white border rounded-2xl px-3.5 text-sm text-[#2A1418] placeholder:text-[#5C3D3A]/60 transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2';
  const getInputClass = (field: string) =>
    errors[field]
      ? `${inputBase} border-[#A31F4B] focus:border-[#A31F4B] focus:ring-[#A31F4B]/20`
      : `${inputBase} border-[#EBD3CF] focus:border-[#A31F4B] focus:ring-[#A31F4B]/15`;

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
            Delivery Details
          </h2>
          <p className="text-[11.5px] text-[#5C3D3A]">
            Where should we hand-deliver this surprise?
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="checkout-fullName"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Your Full Name *
          </label>
          <input
            id="checkout-fullName"
            type="text"
            name="fullName"
            value={address.fullName}
            onChange={onChange}
            required
            autoComplete="name"
            placeholder="e.g. Ananya Sharma"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'err-fullName' : undefined}
            className={getInputClass('fullName')}
          />
          {errors.fullName && (
            <p
              id="err-fullName"
              className="mt-1 text-[11.5px] text-[#A31F4B] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        {/* Mobile Number */}
        <div>
          <label
            htmlFor="checkout-phone"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Mobile Number *
          </label>
          <input
            id="checkout-phone"
            type="tel"
            name="phone"
            value={address.phone}
            onChange={onChange}
            required
            autoComplete="tel"
            inputMode="tel"
            placeholder="98765 43210"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'err-phone' : undefined}
            className={getInputClass('phone')}
          />
          {errors.phone && (
            <p
              id="err-phone"
              className="mt-1 text-[11.5px] text-[#A31F4B] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        {/* Email */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-email"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Email Address (for receipt &amp; tracking) *
          </label>
          <input
            id="checkout-email"
            type="email"
            name="email"
            value={address.email}
            onChange={onChange}
            required
            autoComplete="email"
            placeholder="ananya@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'err-email' : undefined}
            className={getInputClass('email')}
          />
          {errors.email && (
            <p
              id="err-email"
              className="mt-1 text-[11.5px] text-[#A31F4B] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* Full Address */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-addressLine1"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Full Address (Flat / Street / Landmark) *
          </label>
          <input
            id="checkout-addressLine1"
            type="text"
            name="addressLine1"
            value={address.addressLine1}
            onChange={onChange}
            required
            autoComplete="street-address"
            placeholder="B-402, Lotus Grandeur, 14th Main Road"
            aria-invalid={Boolean(errors.addressLine1)}
            aria-describedby={errors.addressLine1 ? 'err-addressLine1' : undefined}
            className={getInputClass('addressLine1')}
          />
          {errors.addressLine1 && (
            <p
              id="err-addressLine1"
              className="mt-1 text-[11.5px] text-[#A31F4B] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.addressLine1}</span>
            </p>
          )}
        </div>

        {/* City */}
        <div>
          <label
            htmlFor="checkout-city"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            City *
          </label>
          <input
            id="checkout-city"
            type="text"
            name="city"
            value={address.city}
            onChange={onChange}
            required
            autoComplete="address-level2"
            placeholder="Bengaluru"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'err-city' : undefined}
            className={getInputClass('city')}
          />
          {errors.city && (
            <p
              id="err-city"
              className="mt-1 text-[11.5px] text-[#A31F4B] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.city}</span>
            </p>
          )}
        </div>

        {/* Pincode + Availability check */}
        <div>
          <label
            htmlFor="checkout-pincode"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            PIN Code *
          </label>
          <div className="flex gap-2">
            <input
              id="checkout-pincode"
              type="text"
              name="pincode"
              maxLength={6}
              inputMode="numeric"
              value={address.pincode}
              onChange={(e) => {
                onChange(e);
                if (pincodeResult) setPincodeResult(null);
              }}
              required
              autoComplete="postal-code"
              placeholder="560038"
              aria-invalid={Boolean(errors.pincode)}
              aria-describedby={errors.pincode ? 'err-pincode' : undefined}
              className={`${getInputClass('pincode')} flex-1 min-w-0 tabular-nums`}
            />
            {showPincodeCheck && (
              <button
                type="button"
                onClick={handleCheckPincode}
                className="h-11 px-4 rounded-2xl border border-[#EBD3CF] bg-[#FFF9F3] hover:bg-[#F8E7E4] text-xs font-semibold text-[#A31F4B] transition-colors motion-reduce:transition-none cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B]"
              >
                Check
              </button>
            )}
          </div>
          {errors.pincode && (
            <p
              id="err-pincode"
              className="mt-1 text-[11.5px] text-[#A31F4B] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.pincode}</span>
            </p>
          )}
          {pincodeResult && !errors.pincode && (
            <p
              className={`mt-1.5 text-[11.5px] font-medium flex items-center gap-1 ${
                pincodeResult.serviceable ? 'text-emerald-700' : 'text-[#A31F4B]'
              }`}
            >
              {pincodeResult.serviceable ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{pincodeResult.message}</span>
            </p>
          )}
        </div>

        {/* Delivery Date Quick Chips */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-deliveryDate"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Delivery Date *
          </label>
          {showDeliveryChips && (
            <div className="flex flex-wrap gap-2 mb-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowDatePicker(false);
                  setField('deliveryDate', todayISO);
                }}
                aria-pressed={isToday}
                className={`min-h-[44px] px-4 rounded-2xl border text-xs font-semibold transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] ${
                  isToday
                    ? 'bg-[#A31F4B] border-[#A31F4B] text-white shadow-sm'
                    : 'bg-[#FFF9F3] border-[#EBD3CF] text-[#2A1418] hover:border-[#A31F4B]/50'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDatePicker(false);
                  setField('deliveryDate', tomorrowISO);
                }}
                aria-pressed={isTomorrow}
                className={`min-h-[44px] px-4 rounded-2xl border text-xs font-semibold transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] ${
                  isTomorrow
                    ? 'bg-[#A31F4B] border-[#A31F4B] text-white shadow-sm'
                    : 'bg-[#FFF9F3] border-[#EBD3CF] text-[#2A1418] hover:border-[#A31F4B]/50'
                }`}
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => setShowDatePicker(true)}
                aria-pressed={isCustomDate}
                className={`min-h-[44px] px-4 rounded-2xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A31F4B] ${
                  isCustomDate
                    ? 'bg-[#A31F4B] border-[#A31F4B] text-white shadow-sm'
                    : 'bg-[#FFF9F3] border-[#EBD3CF] text-[#2A1418] hover:border-[#A31F4B]/50'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Pick date</span>
              </button>
            </div>
          )}

          {(!showDeliveryChips || isCustomDate) && (
            <input
              id="checkout-deliveryDate"
              type="date"
              name="deliveryDate"
              min={todayISO}
              value={address.deliveryDate || tomorrowISO}
              onChange={onChange}
              required
              className={getInputClass('deliveryDate')}
            />
          )}
        </div>

        {/* Recipient Name */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-recipientName"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Recipient&apos;s Name <span className="font-normal text-[#5C3D3A]">(Optional, if gifting)</span>
          </label>
          <input
            id="checkout-recipientName"
            type="text"
            name="recipientName"
            value={address.recipientName || ''}
            onChange={onChange}
            placeholder="e.g. Riya Patel"
            className={getInputClass('recipientName')}
          />
        </div>

        {/* Gift Message */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-giftMessage"
            className="block text-xs font-semibold text-[#2A1418] mb-1.5"
          >
            Gift Card Message <span className="font-normal text-[#5C3D3A]">(Optional · Complimentary)</span>
          </label>
          <textarea
            id="checkout-giftMessage"
            name="giftMessage"
            rows={2}
            value={address.giftMessage || ''}
            onChange={onChange}
            placeholder="Wishing you endless joy on your special day!"
            className="w-full min-h-[76px] resize-none bg-white border border-[#EBD3CF] rounded-2xl px-3.5 py-2.5 text-sm text-[#2A1418] placeholder:text-[#5C3D3A]/60 focus:outline-none focus:border-[#A31F4B] focus:ring-2 focus:ring-[#A31F4B]/15"
          />
        </div>
      </div>
    </div>
  );
};
