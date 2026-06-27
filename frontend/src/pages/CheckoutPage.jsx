import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-hot-toast';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { placeOrder } from '../api/orderApi';
import { formatCurrency } from '../utils/formatCurrency';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

// Shipping Address Validation schema using Zod
const checkoutSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  addressLine1: z.string().min(5, 'Address line 1 is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(3, 'City is required'),
  province: z.string().min(3, 'Province is required'),
  postalCode: z.string().optional(),
});

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items: cartItems, subtotal, shippingCost, discount, totalAmount, coupon, reset: clearCartStore } = useCart();
  const { user, isAuthenticated } = useAuth();
  
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Setup form validation
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      addressLine1: user?.addresses?.find((a) => a.isDefault)?.addressLine1 || '',
      addressLine2: user?.addresses?.find((a) => a.isDefault)?.addressLine2 || '',
      city: user?.addresses?.find((a) => a.isDefault)?.city || '',
      province: user?.addresses?.find((a) => a.isDefault)?.province || '',
      postalCode: user?.addresses?.find((a) => a.isDefault)?.postalCode || '',
    },
  });

  const onSubmit = async (data) => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setSubmittingOrder(true);
    try {
      const orderPayload = {
        items: cartItems.map((item) => ({
          product: item.product,
          qty: item.qty,
          size: item.size,
          color: item.color,
          name: item.name,
          image: item.image,
          price: item.price,
          sku: item.sku,
        })),
        shippingAddress: {
          fullName: data.fullName,
          phone: data.phone,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2,
          city: data.city,
          province: data.province,
          postalCode: data.postalCode,
        },
        paymentMethod,
        couponCode: coupon?.code || null,
        notes: '',
      };

      if (!isAuthenticated) {
        orderPayload.guestInfo = {
          name: data.fullName,
          email: data.email,
          phone: data.phone,
        };
      }

      const res = await placeOrder(orderPayload);
      if (res.success) {
        clearCartStore();
        // Redirect to confirmation page passing order details
        navigate('/order-confirmation', { state: { order: res.order } });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-10">Checkout Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Shipping Address + Payment Options */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* 1. Shipping Address Form */}
          <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft text-left">
            <h2 className="text-xl font-serif font-bold text-brand-charcoal mb-6">Shipping Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                error={errors.fullName}
                {...register('fullName')}
              />
              <Input
                label="Email Address"
                type="email"
                required
                error={errors.email}
                {...register('email')}
              />
              <Input
                label="Phone Number"
                required
                error={errors.phone}
                {...register('phone')}
              />
              <Input
                label="Address Line 1"
                required
                error={errors.addressLine1}
                {...register('addressLine1')}
              />
              <Input
                label="Address Line 2 (Optional)"
                error={errors.addressLine2}
                {...register('addressLine2')}
              />
              <Input
                label="City"
                required
                error={errors.city}
                {...register('city')}
              />
              <Input
                label="Province"
                required
                error={errors.province}
                {...register('province')}
              />
              <Input
                label="Postal Code (Optional)"
                error={errors.postalCode}
                {...register('postalCode')}
              />
            </div>
          </div>

          {/* 2. Payment Method Selector */}
          <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft text-left">
            <h2 className="text-xl font-serif font-bold text-brand-charcoal mb-6">Payment Options</h2>
            
            <div className="flex flex-col gap-4">
              {/* Cash on Delivery (COD) */}
              <label className={`flex items-center gap-4 p-4 border rounded-brand cursor-pointer transition-all ${
                paymentMethod === 'COD' ? 'border-brand-gold bg-brand-cream/30' : 'border-[#E5E1D8]'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="accent-brand-gold"
                />
                <div>
                  <p className="font-bold text-xs uppercase tracking-wider text-brand-charcoal">Cash on Delivery (COD)</p>
                  <p className="text-xs text-brand-charcoal/50">Pay in cash when order is delivered to your doorstep. Free Shipping above PKR 5000.</p>
                </div>
              </label>

              {/* Stripe Credit Card */}
              <label className={`flex items-center gap-4 p-4 border rounded-brand cursor-pointer transition-all ${
                paymentMethod === 'Stripe' ? 'border-brand-gold bg-brand-cream/30' : 'border-[#E5E1D8]'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Stripe"
                  checked={paymentMethod === 'Stripe'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="accent-brand-gold"
                />
                <div>
                  <p className="font-bold text-xs uppercase tracking-wider text-brand-charcoal">Stripe Credit / Debit Card</p>
                  <p className="text-xs text-brand-charcoal/50">Secure payment via credit or debit card. Fast and secure checkout.</p>
                </div>
              </label>

              {/* JazzCash / EasyPaisa Integration Note */}
              <label className={`flex items-center gap-4 p-4 border rounded-brand cursor-pointer transition-all ${
                paymentMethod === 'JazzCash' ? 'border-brand-gold bg-brand-cream/30' : 'border-[#E5E1D8]'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="JazzCash"
                  checked={paymentMethod === 'JazzCash'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="accent-brand-gold"
                />
                <div>
                  <p className="font-bold text-xs uppercase tracking-wider text-brand-charcoal">JazzCash / EasyPaisa Wallet (Stub Demo)</p>
                  <p className="text-xs text-brand-charcoal/50">Simulated mobile wallet processing for Pakistan markets.</p>
                </div>
              </label>
            </div>
          </div>

        </div>

        {/* Right Column: Checkout Summary Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft flex flex-col gap-4 text-left">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3">
              Order Review
            </h2>

            <div className="flex flex-col gap-3.5 border-b border-brand-cream-darker pb-4 max-h-60 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={`${item.product}-${item.size}-${item.color}`} className="flex justify-between items-start text-xs gap-3">
                  <div className="flex-grow">
                    <p className="font-bold text-brand-charcoal line-clamp-1">{item.name}</p>
                    <p className="text-brand-charcoal/50 font-medium">{item.color} / {item.size} × {item.qty}</p>
                  </div>
                  <span className="font-bold text-brand-charcoal flex-shrink-0">{formatCurrency(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-brand-charcoal/65">Subtotal</span>
              <span className="font-semibold text-brand-charcoal">{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-brand-charcoal/65">Shipping Cost</span>
              <span className="font-semibold text-brand-charcoal">
                {shippingCost === 0 ? 'Free Shipping' : formatCurrency(shippingCost)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-xs text-brand-gold font-bold">
                <span>Discount</span>
                <span>- {formatCurrency(discount)}</span>
              </div>
            )}

            <div className="border-t border-brand-cream-darker pt-4 flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-charcoal">Grand Total</span>
              <span className="text-lg font-bold text-brand-charcoal">{formatCurrency(totalAmount)}</span>
            </div>

            <Button
              type="submit"
              loading={submittingOrder}
              variant="primary"
              className="w-full py-4 text-xs font-bold uppercase tracking-widest mt-2"
            >
              Place Order
            </Button>
          </div>
        </div>

      </form>
    </div>
  );
};

export default CheckoutPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
