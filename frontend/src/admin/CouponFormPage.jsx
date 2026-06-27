import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { createCoupon, updateCoupon, getCoupons } from '../api/couponApi';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const CouponFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // Form Fields State
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [minOrderValue, setMinOrderValue] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isEditMode) return;

    const fetchCoupon = async () => {
      setFetching(true);
      try {
        const res = await getCoupons();
        const found = res.coupons?.find((c) => c._id === id);
        if (found) {
          setCode(found.code);
          setDiscountType(found.discountType);
          setDiscountValue(found.discountValue);
          setExpiryDate(new Date(found.expiryDate).toISOString().substring(0, 10));
          setUsageLimit(found.usageLimit || '');
          setMinOrderValue(found.minOrderValue || '');
          setIsActive(found.isActive);
        }
      } catch (err) {
        toast.error('Failed to load coupon details');
      } finally {
        setFetching(false);
      }
    };
    fetchCoupon();
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      code: code.toUpperCase(),
      discountType,
      discountValue: parseFloat(discountValue),
      expiryDate: new Date(expiryDate),
      usageLimit: usageLimit ? parseInt(usageLimit) : null,
      minOrderValue: minOrderValue ? parseFloat(minOrderValue) : 0,
      isActive,
    };

    try {
      if (isEditMode) {
        await updateCoupon(id, payload);
        toast.success('Coupon updated successfully!');
      } else {
        await createCoupon(payload);
        toast.success('Coupon created successfully!');
      }
      navigate('/admin/coupons');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-sm font-semibold py-10">Fetching coupon details...</div>;
  }

  return (
    <div className="max-w-2xl flex flex-col gap-8 font-sans text-left">
      <div>
        <h1 className="text-3xl font-serif font-bold text-brand-charcoal">
          {isEditMode ? 'Edit Promo Coupon' : 'Create Promo Coupon'}
        </h1>
        <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Specify coupon values & expirations</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
        
        <Input
          label="Coupon Code (Unique uppercase string)"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g. SUMMER10"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider mb-2">Discount Type</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-brand-charcoal text-sm"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Value (PKR)</option>
            </select>
          </div>

          <Input
            label="Discount Value"
            type="number"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder={discountType === 'percentage' ? '10' : '500'}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Expiry Date"
            type="date"
            required
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />

          <Input
            label="Min Order Value (PKR)"
            type="number"
            value={minOrderValue}
            onChange={(e) => setMinOrderValue(e.target.value)}
            placeholder="0"
          />

          <Input
            label="Usage Limit (Optional)"
            type="number"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder="e.g. 100"
          />
        </div>

        {/* IsActive toggle */}
        <label className="flex items-center gap-3 text-xs font-semibold text-brand-charcoal uppercase tracking-wider cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-[#E5E1D8] text-brand-gold focus:ring-0 w-4 h-4"
          />
          <span>Coupon is Active</span>
        </label>

        {/* Submit */}
        <div className="flex justify-end gap-4 mt-4">
          <Link to="/admin/coupons">
            <Button variant="secondary" className="px-6 py-2.5">
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={loading} variant="primary" className="px-8 py-2.5">
            Save Coupon
          </Button>
        </div>

      </form>
    </div>
  );
};

export default CouponFormPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
