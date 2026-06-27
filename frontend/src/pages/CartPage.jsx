import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IoAdd, IoRemove, IoTrashOutline, IoTicketOutline } from 'react-icons/io5';
import { toast } from 'react-hot-toast';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { validateCoupon } from '../api/couponApi';
import Button from '../components/ui/Button';

export const CartPage = () => {
  const navigate = useNavigate();
  const {
    items: cartItems,
    subtotal,
    shippingCost,
    discount,
    totalAmount,
    coupon,
    updateQty,
    remove,
    applyPromo,
    removePromo,
  } = useCart();

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [validatingPromo, setValidatingPromo] = useState(false);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;

    setValidatingPromo(true);
    try {
      const res = await validateCoupon(promoCodeInput, subtotal);
      if (res.success) {
        applyPromo({
          code: res.code,
          discountType: res.discountType,
          discountValue: res.discountValue,
        });
        toast.success('Coupon applied successfully!');
        setPromoCodeInput('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setValidatingPromo(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center font-sans">
        <h2 className="text-2xl font-serif font-bold text-brand-charcoal mb-4">Your Shopping Cart is Empty</h2>
        <p className="text-sm text-brand-charcoal/60 mb-8">Add items from our seasonal Lawn & Heritage collections to begin.</p>
        <Link
          to="/shop"
          className="inline-block px-8 py-3.5 bg-brand-charcoal text-white text-xs font-bold uppercase tracking-widest rounded-brand hover:bg-brand-gold hover:text-brand-charcoal transition-all"
        >
          Explore Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-10">Shopping Cart Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Items List */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {cartItems.map((item) => (
            <div
              key={`${item.product}-${item.size}-${item.color}`}
              className="flex gap-4 sm:gap-6 border-b border-brand-cream-darker pb-6"
            >
              {/* Product Photo */}
              <div className="w-20 sm:w-24 aspect-[3/4] bg-brand-cream-darker rounded-brand overflow-hidden flex-shrink-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Line info details */}
              <div className="flex-1 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <div className="flex flex-col gap-1 text-left">
                  <h3 className="text-sm font-semibold tracking-wide text-brand-charcoal hover:text-brand-gold transition-colors">
                    <Link to={`/products/${item.product}`}>{item.name}</Link>
                  </h3>
                  <p className="text-xs text-brand-charcoal/50 font-semibold uppercase tracking-wider">
                    Option: {item.color} / {item.size}
                  </p>
                  <p className="text-xs text-brand-charcoal/40 mt-1">SKU: {item.sku || '-'}</p>
                </div>

                <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start gap-4">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-[#E5E1D8] rounded-brand bg-white px-1.5 py-0.5">
                    <button
                      onClick={() => updateQty(item.product, item.size, item.color, item.qty - 1)}
                      className="p-1.5 text-brand-charcoal hover:text-brand-gold"
                    >
                      <IoRemove size={14} />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-brand-charcoal">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.product, item.size, item.color, item.qty + 1)}
                      className="p-1.5 text-brand-charcoal hover:text-brand-gold"
                    >
                      <IoAdd size={14} />
                    </button>
                  </div>

                  {/* Pricing & delete action */}
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-brand-charcoal">
                      {formatCurrency(item.price * item.qty)}
                    </span>
                    <button
                      onClick={() => remove(item.product, item.size, item.color)}
                      className="text-brand-charcoal/40 hover:text-red-600 transition-colors p-1"
                    >
                      <IoTrashOutline size={16} />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Order Summary & Coupon */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Coupon form */}
          <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4 flex items-center gap-1.5">
              <IoTicketOutline size={16} /> Promo Coupon Code
            </h4>
            
            {coupon ? (
              <div className="flex items-center justify-between bg-brand-cream border border-brand-gold/20 px-4 py-3 rounded">
                <div className="text-xs">
                  <span className="font-bold text-brand-gold uppercase">{coupon.code}</span> applied!
                </div>
                <button
                  onClick={removePromo}
                  className="text-xs text-red-600 hover:underline font-bold"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  placeholder="CODE10"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  className="flex-1 px-3 py-2 border border-[#E5E1D8] bg-brand-cream rounded-brand text-xs font-semibold uppercase tracking-wider focus:border-brand-gold focus:ring-0"
                />
                <Button
                  type="submit"
                  loading={validatingPromo}
                  variant="primary"
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
                >
                  Apply
                </Button>
              </form>
            )}
          </div>

          {/* Summary table */}
          <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3">
              Order Summary
            </h4>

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
              onClick={() => navigate('/checkout')}
              variant="primary"
              className="w-full py-4 text-xs font-bold uppercase tracking-widest mt-2"
            >
              Proceed to Checkout
            </Button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CartPage;
// Add tags inside class link tags if they represent React components: [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
