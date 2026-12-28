import React from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  CheckCircle,
  Truck,
  Calendar,
  Gift,
  ArrowRight,
  Package,
  Printer,
  Sparkles,
} from 'lucide-react';

export const OrderConfirmationPage: React.FC = () => {
  const { lastOrder, orders, selectedOrderId, navigateTo } = useEcommerce();
  const order =
    (selectedOrderId && orders.find((o) => o.id === selectedOrderId)) ||
    lastOrder ||
    orders[0];

  const TIMELINE_STEPS = [
    { key: 'Confirmed', label: 'Confirmed' },
    { key: 'Preparing', label: 'Preparing' },
    { key: 'Out for Delivery', label: 'Out for Delivery' },
    { key: 'Delivered', label: 'Delivered' },
  ];
  const currentIdx = order
    ? Math.max(
        0,
        TIMELINE_STEPS.findIndex((s) => s.key === order.status)
      )
    : 0;

  if (!order) {
    return (
      <div className="py-20 text-center bg-[#FFF9F3] min-h-screen">
        <h2 className="text-xl font-bold">No recent order found</h2>
        <button
          onClick={() => navigateTo('shop')}
          className="mt-4 bg-[#A81F4C] text-white px-6 py-2.5 rounded-full text-xs font-semibold"
        >
          Explore Gifts
        </button>
      </div>
    );
  }

  return (
    <div className="py-12 lg:py-20 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] text-center space-y-6">
          {/* Success Icon */}
          <div className="w-20 h-20 rounded-full bg-[#FFF0F5] border border-pink-200 text-[#A81F4C] flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-10 h-10 text-[#A81F4C]" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-[#A81F4C] uppercase mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Celebration is on the way</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C]">
              Thank You! Your Order is Confirmed
            </h1>
            <p className="text-sm text-[#463C49] mt-2">
              We&apos;ve sent an order confirmation and live delivery tracking link to{' '}
              <strong className="text-[#1A111C]">{order.shippingAddress.email}</strong>.
            </p>
          </div>

          {/* Quick Info Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-[#F3DDD8] text-left text-xs bg-[#FBEBE6] rounded-2xl p-4">
            <div>
              <span className="text-[#463C49] block">Order ID</span>
              <strong className="font-mono text-[#1A111C] text-sm">{order.id}</strong>
            </div>
            <div>
              <span className="text-[#463C49] block">Order Date</span>
              <strong className="text-[#1A111C]">{order.date}</strong>
            </div>
            <div>
              <span className="text-[#463C49] block">Delivery Target</span>
              <strong className="text-[#A81F4C]">{order.estimatedDelivery}</strong>
            </div>
            <div>
              <span className="text-[#463C49] block">Total Paid</span>
              <strong className="font-serif text-[#1A111C] text-sm tabular-nums">
                {formatINR(order.totals.total)}
              </strong>
            </div>
          </div>

          {/* Order Progress Timeline */}
          <div className="text-left px-1">
            <div className="grid grid-cols-4 gap-2 relative">
              {TIMELINE_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center gap-1.5 relative">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 z-10 ${
                        done
                          ? 'bg-[#A31F4B] border-[#A31F4B] text-white'
                          : 'bg-white border-[#EBD3CF] text-[#5C3D3A]'
                      }`}
                    >
                      {done ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[10.5px] sm:text-xs font-semibold leading-tight ${
                        done ? 'text-[#A31F4B]' : 'text-[#5C3D3A]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Recipient Card */}
          <div className="text-left bg-[#FBEBE6] rounded-2xl p-5 border border-[#F3DDD8] space-y-2 text-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A111C]">
              <Truck className="w-4 h-4 text-[#A81F4C]" />
              <span>Delivering To</span>
            </div>
            <p className="font-bold text-[#1A111C] text-sm">
              {order.shippingAddress.recipientName || order.shippingAddress.fullName}
            </p>
            <p className="text-[#463C49]">
              {order.shippingAddress.addressLine1}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </p>
            <p className="text-[#463C49]">Phone: {order.shippingAddress.phone}</p>
            {order.shippingAddress.giftMessage && (
              <div className="mt-2 pt-2 border-t border-pink-100">
                <span className="font-semibold text-[#1A111C] block mb-0.5">
                  Greeting Card Message:
                </span>
                <p className="italic text-[#463C49]">&ldquo;{order.shippingAddress.giftMessage}&rdquo;</p>
              </div>
            )}
          </div>

          {/* Itemized summary */}
          <div className="text-left space-y-3 pt-2">
            <h3 className="font-serif font-bold text-base text-[#1A111C]">
              Ordered Gifts ({order.items.length})
            </h3>
            <div className="divide-y divide-[#F3DDD8] border border-[#F3DDD8] rounded-2xl p-4 bg-white">
              {order.items.map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl overflow-hidden p-1 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: item.product.pastelBgColor || '#FFF0F5' }}
                    >
                      <OptimizedImage
                        src={item.product.image}
                        alt={item.product.name}
                        width={48}
                        height={48}
                        sizes="48px"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1A111C]">{item.product.name}</p>
                      <p className="text-[11px] text-[#463C49]">
                        Qty: {item.quantity} {item.giftWrap && '· Luxury Gift Wrap'}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif font-bold text-sm text-[#1A111C] tabular-nums">
                    {formatINR(item.price * item.quantity + (item.giftWrap ? 99 * item.quantity : 0))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigateTo('account')}
              className="flex-1 bg-[#A81F4C] hover:bg-[#82143A] text-white py-3.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer"
            >
              View Order in Account
            </button>
            <button
              onClick={() => navigateTo('shop')}
              className="flex-1 border border-pink-200 text-[#1A111C] hover:bg-pink-50 py-3.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Explore More Gifts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
