import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { IoCashOutline, IoCartOutline, IoPeopleOutline, IoWarningOutline } from 'react-icons/io5';
import { getDashboardStats } from '../api/adminApi';
import { formatCurrency } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';

export const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDashboardStats();
        setStats(res.stats);
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-sm font-semibold py-10">Loading Dashboard Metrics...</div>;
  }

  // Format Recharts sales array
  const salesData = stats?.weeklySales?.map((item) => ({
    name: item._id, // Date
    sales: item.revenue,
    orders: item.orders,
  })) || [];

  return (
    <div className="flex flex-col gap-8 font-sans">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Dashboard</h1>
        <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Overview of boutique transactions & metrics</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-brand border border-brand-cream-darker shadow-soft flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Total Revenue</p>
            <h3 className="text-2xl font-bold text-brand-charcoal mt-1">{formatCurrency(stats?.totalRevenue)}</h3>
          </div>
          <div className="p-3 bg-brand-cream-darker text-brand-gold rounded-full">
            <IoCashOutline size={22} />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-6 rounded-brand border border-brand-cream-darker shadow-soft flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Total Orders</p>
            <h3 className="text-2xl font-bold text-brand-charcoal mt-1">{stats?.totalOrders}</h3>
          </div>
          <div className="p-3 bg-brand-cream-darker text-brand-gold rounded-full">
            <IoCartOutline size={22} />
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-white p-6 rounded-brand border border-brand-cream-darker shadow-soft flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Total Customers</p>
            <h3 className="text-2xl font-bold text-brand-charcoal mt-1">{stats?.totalCustomers}</h3>
          </div>
          <div className="p-3 bg-brand-cream-darker text-brand-gold rounded-full">
            <IoPeopleOutline size={22} />
          </div>
        </div>

        {/* Low Stock Warning */}
        <div className={`bg-white p-6 rounded-brand border shadow-soft flex items-center justify-between ${
          stats?.lowStockCount > 0 ? 'border-red-150 bg-red-50/20' : 'border-brand-cream-darker'
        }`}>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Low Stock Variants</p>
            <h3 className={`text-2xl font-bold mt-1 ${stats?.lowStockCount > 0 ? 'text-red-600' : 'text-brand-charcoal'}`}>
              {stats?.lowStockCount}
            </h3>
          </div>
          <div className={`p-3 rounded-full ${stats?.lowStockCount > 0 ? 'bg-red-100 text-red-600' : 'bg-brand-cream-darker text-brand-gold'}`}>
            <IoWarningOutline size={22} />
          </div>
        </div>

      </div>

      {/* Sales Area Chart */}
      <div className="bg-white border border-brand-cream-darker p-6 rounded-brand shadow-soft">
        <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-6">Sales Activity (Last 7 Days)</h3>
        
        {salesData.length > 0 ? (
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A66B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#C9A66B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [`PKR ${value.toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="sales" stroke="#C9A66B" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="py-20 text-center text-xs text-brand-charcoal/55">No sales logs found for this week.</div>
        )}
      </div>

      {/* Grid of details: Low stock warnings, recent orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Recent orders */}
        <div className="lg:col-span-8 bg-white border border-brand-cream-darker rounded-brand p-6 shadow-soft">
          <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3 mb-4">
            Recent Orders
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-brand-cream-darker text-[10px] uppercase font-bold text-brand-charcoal/60">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Total</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-cream-darker">
                {stats?.recentOrders?.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 font-bold">{order.orderNumber}</td>
                    <td className="py-3">{order.user?.name || order.guestInfo?.name || 'Guest'}</td>
                    <td className="py-3 font-semibold">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-3"><Badge status={order.orderStatus} /></td>
                    <td className="py-3">
                      <Link to={`/admin/orders/${order._id}`} className="text-brand-gold underline font-bold">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-4 bg-white border border-[#E5E1D8] rounded-brand p-6 shadow-soft">
          <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal border-b border-brand-cream-darker pb-3 mb-4">
            Low Stock Alerts
          </h3>
          
          <div className="flex flex-col gap-4">
            {stats?.lowStockAlerts && stats.lowStockAlerts.length > 0 ? (
              stats.lowStockAlerts.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs border-b border-brand-cream-darker pb-3 last:border-b-0">
                  <div>
                    <p className="font-bold text-brand-charcoal line-clamp-1">{item.name}</p>
                    <p className="text-[10px] text-brand-charcoal/50 font-bold uppercase mt-0.5">
                      Opt: {item.color} / {item.size}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-red-100 text-red-600 font-bold rounded">
                    {item.stock} left
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-xs text-brand-charcoal/50">All variants are fully stocked.</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default DashboardPage;
// Add tags inside class link tags if they represent React components: [Badge](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Badge.jsx)
