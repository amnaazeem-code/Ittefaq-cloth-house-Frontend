import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getOrderDetails, confirmOrder, updateOrderStatus, addTrackingNumber, getInvoiceUrl } from '../api/orderApi';
import { formatCurrency } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [trackingCode, setTrackingCode] = useState('');

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await getOrderDetails(id);
      setOrder(res.order);
      setTrackingCode(res.order?.trackingNumber || '');
    } catch (err) {
      toast.error('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleConfirmOrder = async () => {
    setUpdating(true);
    try {
      const res = await confirmOrder(id);
      if (res.success) {
        toast.success('Order confirmed. Customer email dispatched.');
        setOrder(res.order);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not confirm order');
    } finally {
      setUpdating(false);
    }
  };

  const handleStatusChange = async (status) => {
    setUpdating(true);
    try {
      const res = await updateOrderStatus(id, status);
      if (res.success) {
        toast.success(`Status updated to ${status}`);
        setOrder(res.order);
      }
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleTrackingSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await addTrackingNumber(id, trackingCode);
      if (res.success) {
        toast.success('Tracking number updated');
        setOrder(res.order);
      }
    } catch (err) {
      toast.error('Could not save tracking number');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="text-sm font-semibold py-10">Fetching order ledger record...</div>;
  }

  if (!order) {
    return (
      <div className="py-10 text-center font-sans text-xs">
        <p className="text-brand-charcoal/50">Order record not found</p>
        <Link to="/admin/orders" className="text-brand-gold underline font-bold mt-2 inline-block">Back to ledger</Link>
      </div>
    );
  }

  const customerName = order.user?.name || order.guestInfo?.name || 'Guest Customer';
  const customerEmail = order.user?.email || order.guestInfo?.email || '-';
  const customerPhone = order.shippingAddress?.phone || order.guestInfo?.phone || '-';

  return (
    <div className="flex flex-col gap-8 font-sans text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-brand-cream-darker pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Order Record Details</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">
            Order Number: {order.orderNumber}
          </p>
        </div>
        
        {/* PDF Invoice download button */}
        <a
          href={getInvoiceUrl(order._id)}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 bg-brand-charcoal hover:bg-brand-gold text-white hover:text-brand-charcoal font-bold text-xs uppercase tracking-wider rounded-brand transition-all"
        >
          Download PDF Invoice
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Summary Items */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Order items lists */}
          <div className="bg-white border border-brand-cream-darker rounded-brand p-6 shadow-soft">
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3 mb-4">
              Items Ordered
            </h3>
            <div className="flex flex-col gap-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex gap-4 items-center border-b border-brand-cream-darker pb-4 last:border-b-0 last:pb-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-12 object-cover rounded bg-brand-cream-darker flex-shrink-0"
                  />
                  <div className="flex-grow text-xs">
                    <p className="font-bold text-brand-charcoal">{item.name}</p>
                    <p className="text-[10px] text-brand-charcoal/50 uppercase font-bold mt-0.5">
                      Opt: {item.color} / {item.size} × {item.qty}
                    </p>
                  </div>
                  <span className="font-bold text-brand-charcoal text-xs">{formatCurrency(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-brand-cream-darker pt-4 mt-6 flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-brand-charcoal/60">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-charcoal/60">Shipping</span>
                <span>{formatCurrency(order.shippingCost)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-brand-gold font-bold">
                  <span>Discount</span>
                  <span>- {formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="border-t border-brand-cream-darker pt-3 mt-2 flex justify-between font-bold text-sm text-brand-charcoal">
                <span>Total Amount</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Customer Address Details */}
          <div className="bg-white border border-brand-cream-darker rounded-brand p-6 shadow-soft text-xs">
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3 mb-4">
              Shipping & Customer Info
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <p className="font-bold uppercase text-[10px] text-brand-charcoal/55">Customer Details</p>
                <p><strong>Name:</strong> {customerName}</p>
                <p><strong>Email:</strong> {customerEmail}</p>
                <p><strong>Phone:</strong> {customerPhone}</p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold uppercase text-[10px] text-brand-charcoal/55">Address</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.province}</p>
                <p><strong>Postal Code:</strong> {order.shippingAddress.postalCode || '-'}</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right: Status actions, tracking number */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Action triggers */}
          <div className="bg-white border border-brand-cream-darker rounded-brand p-6 shadow-soft flex flex-col gap-4 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3">
              Order Controls
            </h3>
            
            <div className="flex flex-col gap-2.5">
              <p className="font-bold text-[10px] text-brand-charcoal/50 uppercase">Current Status</p>
              <div className="flex items-center justify-between">
                <Badge status={order.orderStatus} />
              </div>
            </div>

            {/* MANUAL CONFIRMATION WORKFLOW: ONLY SHOW FOR PENDING CONFIRMATION */}
            {order.orderStatus === 'Pending Confirmation' ? (
              <div className="border-t border-brand-cream-darker pt-4 mt-2">
                <p className="text-xs text-brand-charcoal/60 leading-relaxed mb-4">
                  Manual confirm reviews fabric stock and unlocks automatic customer email confirmation.
                </p>
                <Button
                  onClick={handleConfirmOrder}
                  loading={updating}
                  variant="gold"
                  className="w-full text-xs font-bold uppercase tracking-widest"
                >
                  Confirm Order
                </Button>
              </div>
            ) : (
              // Status Stepper updates
              <div className="flex flex-col gap-3.5 border-t border-brand-cream-darker pt-4 mt-2">
                <p className="font-bold text-[10px] text-brand-charcoal/50 uppercase">Move Status to:</p>
                <div className="flex gap-2">
                  <button
                    disabled={updating || order.orderStatus === 'Processing'}
                    onClick={() => handleStatusChange('Processing')}
                    className="flex-1 py-2 bg-brand-cream hover:bg-brand-cream-darker border border-[#E5E1D8] font-bold uppercase tracking-wider rounded text-[9px] disabled:opacity-30"
                  >
                    Processing
                  </button>
                  <button
                    disabled={updating || order.orderStatus === 'Shipped'}
                    onClick={() => handleStatusChange('Shipped')}
                    className="flex-1 py-2 bg-brand-cream hover:bg-brand-cream-darker border border-[#E5E1D8] font-bold uppercase tracking-wider rounded text-[9px] disabled:opacity-30"
                  >
                    Shipped
                  </button>
                  <button
                    disabled={updating || order.orderStatus === 'Delivered'}
                    onClick={() => handleStatusChange('Delivered')}
                    className="flex-1 py-2 bg-brand-cream hover:bg-brand-cream-darker border border-[#E5E1D8] font-bold uppercase tracking-wider rounded text-[9px] disabled:opacity-30"
                  >
                    Delivered
                  </button>
                </div>
              </div>
            )}

            {/* Courier Tracking form */}
            {order.orderStatus !== 'Pending Confirmation' && (
              <form onSubmit={handleTrackingSubmit} className="border-t border-brand-cream-darker pt-4 mt-2">
                <p className="font-bold text-[10px] text-brand-charcoal/50 uppercase mb-2">Tracking Code</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="e.g. TCS-738273"
                    className="flex-grow px-3 py-2 border border-[#E5E1D8] rounded text-xs"
                  />
                  <Button type="submit" loading={updating} className="px-4 py-2 text-xs">
                    Save
                  </Button>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrderDetailPage;
// Add tags inside class link tags if they represent React components: [Badge](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Badge.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
