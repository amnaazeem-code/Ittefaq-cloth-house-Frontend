import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getCoupons, deleteCoupon } from '../api/couponApi';
import { formatCurrency } from '../utils/formatCurrency';
import Button from '../components/ui/Button';

export const CouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCouponList = async () => {
    setLoading(true);
    try {
      const res = await getCoupons();
      setCoupons(res.coupons || []);
    } catch (err) {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCouponList();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      toast.success('Coupon deleted successfully');
      fetchCouponList();
    } catch (e) {
      toast.error('Could not delete coupon');
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-brand-sand-50-darker pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-forest">Promo Coupons</h1>
          <p className="text-xs text-brand-forest/50 uppercase tracking-widest font-bold mt-1">Manage checkouts discount codes</p>
        </div>
        <Link to="/admin/coupons/new">
          <Button variant="gold" className="text-xs font-bold uppercase tracking-wider">
            + Create Coupon
          </Button>
        </Link>
      </div>

      {/* Table grid */}
      <div className="bg-white border border-brand-sand-50-darker rounded-brand shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold">Loading coupons grid...</div>
        ) : coupons.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-brand-sand-50/40 border-b border-brand-sand-50-darker text-[10px] uppercase font-bold text-brand-forest/60">
                  <th className="py-3 px-6">Coupon Code</th>
                  <th className="py-3 px-6">Discount</th>
                  <th className="py-3 px-6">Expiry Date</th>
                  <th className="py-3 px-6">Min Order Value</th>
                  <th className="py-3 px-6">Usage Count</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-sand-50-darker">
                {coupons.map((c) => (
                  <tr key={c._id} className="hover:bg-brand-sand-50/20">
                    <td className="py-3 px-6 font-bold uppercase text-brand-tan">{c.code}</td>
                    <td className="py-3 px-6 font-semibold">
                      {c.discountType === 'percentage' ? `${c.discountValue}% Off` : `${formatCurrency(c.discountValue)} Off`}
                    </td>
                    <td className="py-3 px-6">{new Date(c.expiryDate).toLocaleDateString()}</td>
                    <td className="py-3 px-6 font-semibold">{formatCurrency(c.minOrderValue)}</td>
                    <td className="py-3 px-6">
                      {c.usedCount} {c.usageLimit !== null ? `/ ${c.usageLimit}` : 'used'}
                    </td>
                    <td className="py-3 px-6">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        c.isActive && new Date(c.expiryDate) > new Date()
                          ? 'bg-green-150 text-emerald-600'
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {c.isActive && new Date(c.expiryDate) > new Date() ? 'Active' : 'Expired/Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-6 flex items-center gap-3">
                      <Link to={`/admin/coupons/edit/${c._id}`} className="text-brand-tan font-bold hover:underline">
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="text-red-600 font-bold hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-brand-forest/50">No coupons created currently.</div>
        )}
      </div>

    </div>
  );
};

export default CouponsPage;
// Add tags inside class link tags if they represent React components: [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
