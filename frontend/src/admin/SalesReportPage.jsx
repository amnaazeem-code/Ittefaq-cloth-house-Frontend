import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { getSalesReport } from '../api/adminApi';
import { formatCurrency } from '../utils/formatCurrency';
import Button from '../components/ui/Button';

export const SalesReportPage = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [orders, setOrders] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      toast.error('Please specify both Start Date and End Date');
      return;
    }

    setLoading(true);
    try {
      const res = await getSalesReport({ startDate, endDate });
      setReport(res.report);
      setOrders(res.orders || []);
      toast.success('Sales report compiled successfully');
    } catch (err) {
      toast.error('Failed to compile sales report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans text-left">
      
      {/* Header */}
      <div className="border-b border-brand-cream-darker pb-6">
        <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Sales & Analytics Reports</h1>
        <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Compile sales data logs</p>
      </div>

      {/* Date filters form */}
      <form onSubmit={handleSubmit} className="bg-white border border-[#E5E1D8] p-6 rounded-brand shadow-soft flex flex-col md:flex-row gap-4 items-end max-w-2xl">
        <div className="flex-1 w-full text-xs">
          <label className="block font-bold uppercase tracking-wider text-brand-charcoal/50 mb-2">Start Date</label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E1D8] rounded-brand focus:border-brand-gold focus:ring-0 text-xs font-semibold"
          />
        </div>
        <div className="flex-1 w-full text-xs">
          <label className="block font-bold uppercase tracking-wider text-brand-charcoal/50 mb-2">End Date</label>
          <input
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E1D8] rounded-brand focus:border-brand-gold focus:ring-0 text-xs font-semibold"
          />
        </div>
        <Button type="submit" loading={loading} className="w-full md:w-auto px-8 py-3.5 text-xs font-bold uppercase tracking-wider">
          Compile Report
        </Button>
      </form>

      {/* Report Summary Cards */}
      {report && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Interval Revenue</p>
            <h3 className="text-2xl font-bold text-brand-charcoal mt-1">{formatCurrency(report.totalSales)}</h3>
          </div>
          <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Interval Orders</p>
            <h3 className="text-2xl font-bold text-brand-charcoal mt-1">{report.totalOrders}</h3>
          </div>
          <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Average Order Value (AOV)</p>
            <h3 className="text-2xl font-bold text-brand-charcoal mt-1">{formatCurrency(report.averageOrderValue)}</h3>
          </div>
        </div>
      )}

      {/* Compiled orders list table */}
      {report && (
        <div className="bg-white border border-brand-cream-darker rounded-brand shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-brand-cream-darker font-bold text-xs uppercase tracking-wider text-brand-charcoal">
            Compiled Transactions Summary ({orders.length} orders)
          </div>
          {orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-brand-cream/40 border-b border-brand-cream-darker text-[10px] uppercase font-bold text-brand-charcoal/60">
                    <th className="py-3 px-6">Order ID</th>
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-6">Customer</th>
                    <th className="py-3 px-6">Payment</th>
                    <th className="py-3 px-6">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-cream-darker">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="py-3 px-6 font-bold">{o.orderNumber}</td>
                      <td className="py-3 px-6">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-6">{o.user?.name || o.guestInfo?.name || 'Guest'}</td>
                      <td className="py-3 px-6 uppercase">{o.paymentMethod}</td>
                      <td className="py-3 px-6 font-semibold">{formatCurrency(o.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-brand-charcoal/50">No orders logged in this range.</div>
          )}
        </div>
      )}

    </div>
  );
};

export default SalesReportPage;
// Add tags inside class link tags if they represent React components: [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
