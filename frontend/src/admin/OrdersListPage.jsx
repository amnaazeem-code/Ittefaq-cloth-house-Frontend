import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getAdminOrders } from '../api/orderApi';
import { formatCurrency } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';

export const OrdersListPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.orderStatus = statusFilter;
      const res = await getAdminOrders(params);
      setOrders(res.orders || []);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  return (
    <div className="flex flex-col gap-8 font-sans">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-brand-cream-darker pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Transactions Ledger</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Review orders & confirmations</p>
        </div>
      </div>

      {/* Filter and search bar */}
      <div className="flex gap-4 items-center">
        <label className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Filter Status:</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs font-semibold px-3 py-2 bg-white border border-[#E5E1D8] rounded-brand focus:border-brand-gold focus:ring-0"
        >
          <option value="">All Statuses</option>
          <option value="Pending Confirmation">Pending Confirmation</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table grid */}
      <div className="bg-white border border-brand-cream-darker rounded-brand shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold">Loading orders ledger...</div>
        ) : orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-brand-cream/40 border-b border-brand-cream-darker text-[10px] uppercase font-bold text-brand-charcoal/60">
                  <th className="py-3 px-6">Order ID</th>
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Customer</th>
                  <th className="py-3 px-6">Items</th>
                  <th className="py-3 px-6">Total Amount</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-cream-darker">
                {orders.map((o) => {
                  const qtySum = o.items?.reduce((sum, item) => sum + item.qty, 0) || 0;
                  return (
                    <tr key={o._id} className="hover:bg-brand-cream/20">
                      <td className="py-3 px-6 font-bold">{o.orderNumber}</td>
                      <td className="py-3 px-6">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-6">{o.user?.name || o.guestInfo?.name || 'Guest'}</td>
                      <td className="py-3 px-6 font-semibold">{qtySum} items</td>
                      <td className="py-3 px-6 font-semibold">{formatCurrency(o.totalAmount)}</td>
                      <td className="py-3 px-6"><Badge status={o.orderStatus} /></td>
                      <td className="py-3 px-6">
                        <Link to={`/admin/orders/${o._id}`} className="text-brand-gold font-bold hover:underline">
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-brand-charcoal/50">No orders logged currently.</div>
        )}
      </div>

    </div>
  );
};

export default OrdersListPage;
// Add tags inside class link tags if they represent React components: [Badge](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Badge.jsx)
