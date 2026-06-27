import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { IoCheckmarkCircleOutline, IoMailOutline, IoTimeOutline } from 'react-icons/io5';
import { formatCurrency } from '../utils/formatCurrency';

export const OrderConfirmationPage = () => {
  const location = useLocation();
  const order = location.state?.order;

  // Safeguard if hit directly
  if (!order) {
    return <Navigate to="/shop" replace />;
  }

  const customerName = order.user?.name || order.guestInfo?.name || 'Customer';
  const customerEmail = order.user?.email || order.guestInfo?.email || '';

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 font-sans text-center">
      
      {/* Visual Header */}
      <div className="flex flex-col items-center gap-4 mb-8">
        <IoTimeOutline className="text-brand-gold animate-pulse" size={60} />
        <h1 className="text-3xl font-serif font-bold text-brand-charcoal">
          Order Received — Pending Confirmation
        </h1>
        <p className="text-xs text-brand-charcoal/60 uppercase tracking-widest font-bold">
          Order Number: {order.orderNumber}
        </p>
      </div>

      {/* Workflow Explanation details */}
      <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft text-left flex flex-col gap-5 mb-8">
        <div className="flex items-start gap-4">
          <IoMailOutline className="text-brand-gold mt-1 flex-shrink-0" size={20} />
          <div>
            <h3 className="font-bold text-sm text-brand-charcoal">Admin Notification Triggered</h3>
            <p className="text-xs text-brand-charcoal/65 mt-1 leading-relaxed">
              We have sent an immediate review notification to the boutique owner. The order is stored as **Pending Confirmation** and is not yet final.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <IoCheckmarkCircleOutline className="text-brand-gold mt-1 flex-shrink-0" size={20} />
          <div>
            <h3 className="font-bold text-sm text-brand-charcoal">Your Confirmation Email</h3>
            <p className="text-xs text-brand-charcoal/65 mt-1 leading-relaxed">
              Once approved by the shop team, your order status will update to **Confirmed** and you will receive a summary email at <strong className="text-brand-charcoal">{customerEmail}</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Invoice Details Table */}
      <div className="bg-white border border-brand-cream-darker rounded-brand p-6 text-left mb-10">
        <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3 mb-4">
          Order Summary
        </h3>

        <div className="flex flex-col gap-3 mb-4">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-xs">
              <span className="text-brand-charcoal/70">
                {item.name} ({item.color} / {item.size}) × {item.qty}
              </span>
              <span className="font-semibold text-brand-charcoal">
                {formatCurrency(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-brand-cream-darker pt-4 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-charcoal">Grand Total</span>
          <span className="text-lg font-bold text-brand-charcoal">{formatCurrency(order.totalAmount)}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <Link
          to="/shop"
          className="px-8 py-3.5 bg-brand-charcoal text-white text-xs font-bold uppercase tracking-widest rounded-brand hover:bg-brand-gold hover:text-brand-charcoal transition-all"
        >
          Continue Shopping
        </Link>
        <Link
          to="/account/orders"
          className="px-8 py-3.5 border border-brand-charcoal text-brand-charcoal text-xs font-bold uppercase tracking-widest rounded-brand hover:bg-brand-charcoal hover:text-white transition-all"
        >
          Track My Order
        </Link>
      </div>

    </div>
  );
};

export default OrderConfirmationPage;
