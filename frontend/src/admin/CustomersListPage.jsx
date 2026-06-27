import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { getCustomersList, toggleBlockCustomer } from '../api/adminApi';
import { formatCurrency } from '../utils/formatCurrency';

export const CustomersListPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await getCustomersList();
      setCustomers(res.customers || []);
    } catch (err) {
      toast.error('Failed to load customers list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleToggleBlock = async (id) => {
    setUpdatingId(id);
    try {
      const res = await toggleBlockCustomer(id);
      if (res.success) {
        toast.success(res.message);
        setCustomers((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isBlocked: res.customer.isBlocked } : c))
        );
      }
    } catch (e) {
      toast.error('Failed to update customer block status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-brand-sand-50-darker pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-forest">Registered Customers</h1>
          <p className="text-xs text-brand-forest/50 uppercase tracking-widest font-bold mt-1">Review accounts & values</p>
        </div>
      </div>

      {/* Grid Table */}
      <div className="bg-white border border-brand-sand-50-darker rounded-brand shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold">Loading customers grid...</div>
        ) : customers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-brand-sand-50/40 border-b border-brand-sand-50-darker text-[10px] uppercase font-bold text-brand-forest/60">
                  <th className="py-3 px-6">Customer Name</th>
                  <th className="py-3 px-6">Email Address</th>
                  <th className="py-3 px-6">Phone Number</th>
                  <th className="py-3 px-6">Orders Count</th>
                  <th className="py-3 px-6">Lifetime Value (LTV)</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-sand-50-darker">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-brand-sand-50/20">
                    <td className="py-3 px-6 font-semibold">{c.name}</td>
                    <td className="py-3 px-6">{c.email}</td>
                    <td className="py-3 px-6">{c.phone || '-'}</td>
                    <td className="py-3 px-6 font-semibold">{c.orderCount} orders</td>
                    <td className="py-3 px-6 font-semibold">{formatCurrency(c.ltv)}</td>
                    <td className="py-3 px-6">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        c.isBlocked ? 'bg-red-100 text-red-600' : 'bg-green-150 text-emerald-600'
                      }`}>
                        {c.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-6">
                      <button
                        disabled={updatingId === c.id}
                        onClick={() => handleToggleBlock(c.id)}
                        className={`font-bold hover:underline ${c.isBlocked ? 'text-emerald-600' : 'text-red-600'}`}
                      >
                        {updatingId === c.id ? 'Processing...' : c.isBlocked ? 'Unblock' : 'Block Account'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-brand-forest/50">No registered customers logged yet.</div>
        )}
      </div>

    </div>
  );
};

export default CustomersListPage;
