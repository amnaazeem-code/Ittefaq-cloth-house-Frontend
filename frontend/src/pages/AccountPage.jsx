import React, { useEffect, useState } from 'react';
import { NavLink, Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getMyOrders, cancelOrder } from '../api/orderApi';
import { updatePassword, updateProfile } from '../api/authApi';
import { formatCurrency } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export const AccountPage = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans text-left">
      <h1 className="text-3xl font-serif font-bold text-brand-forest mb-10">My Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <nav className="flex flex-col gap-1 border-r border-brand-sand-50-darker pr-6 text-sm font-bold uppercase tracking-wider text-brand-forest/70">
          <NavLink
            to="/account/profile"
            className={({ isActive }) => `px-4 py-3 rounded-brand hover:bg-brand-sand-50/55 ${isActive ? 'bg-brand-sand-50 text-brand-tan' : ''}`}
          >
            Profile Info
          </NavLink>
          <NavLink
            to="/account/orders"
            className={({ isActive }) => `px-4 py-3 rounded-brand hover:bg-brand-sand-50/55 ${isActive ? 'bg-brand-sand-50 text-brand-tan' : ''}`}
          >
            Order History
          </NavLink>
          <NavLink
            to="/account/password"
            className={({ isActive }) => `px-4 py-3 rounded-brand hover:bg-brand-sand-50/55 ${isActive ? 'bg-brand-sand-50 text-brand-tan' : ''}`}
          >
            Change Password
          </NavLink>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-4 py-3 text-left rounded-brand hover:bg-brand-sand-50/55 text-red-600 font-bold border-t border-brand-sand-50-darker mt-4"
          >
            Logout
          </button>
        </nav>

        {/* Dynamic Detail Panel */}
        <main className="md:col-span-3">
          <Routes>
            <Route path="profile" element={<ProfileInfo />} />
            <Route path="orders" element={<OrderHistory />} />
            <Route path="password" element={<ChangePassword />} />
            <Route path="*" element={<Navigate to="profile" replace />} />
          </Routes>
        </main>

      </div>
    </div>
  );
};

// ─── Profile Sub-view ────────────────────────────────────────────────────────
const ProfileInfo = () => {
  const { user, editProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await editProfile({ name, phone });
      toast.success('Profile details updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-brand-sand-50-darker p-8 rounded-brand shadow-soft max-w-xl">
      <h2 className="text-xl font-serif font-bold text-brand-forest mb-6">Profile Settings</h2>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Full Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="w-full">
          <label className="block text-xs font-semibold text-brand-forest/80 uppercase tracking-wider mb-2">Email Address</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full px-4 py-3 bg-brand-sand-50 border border-[#E5E1D8] rounded-brand text-brand-forest/60 text-sm cursor-not-allowed"
          />
        </div>
        <Input
          label="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Button type="submit" loading={loading} className="w-full mt-2">
          Save Details
        </Button>
      </form>
    </div>
  );
};

// ─── Order History Sub-view ──────────────────────────────────────────────────
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getMyOrders();
        setOrders(res.orders || []);
      } catch (err) {
        toast.error('Failed to load order history');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleCancelOrder = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const res = await cancelOrder(id);
      if (res.success) {
        toast.success('Order cancelled successfully');
        setOrders((prev) =>
          prev.map((o) => (o._id === id ? { ...o, orderStatus: 'Cancelled' } : o))
        );
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not cancel order');
    }
  };

  if (loading) {
    return <div className="text-sm font-semibold py-10">Loading order list...</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-serif font-bold text-brand-forest mb-2">Order History</h2>

      {orders.length > 0 ? (
        orders.map((order) => (
          <div key={order._id} className="bg-white border border-brand-sand-50-darker rounded-brand p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-sand-50-darker pb-4 mb-4">
              <div>
                <p className="text-xs font-bold text-brand-forest uppercase tracking-wider">
                  Order ID: {order.orderNumber}
                </p>
                <p className="text-[10px] text-brand-forest/50 font-bold uppercase mt-1">
                  Placed: {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge status={order.orderStatus} />
                {order.orderStatus === 'Pending Confirmation' && (
                  <button
                    onClick={() => handleCancelOrder(order._id)}
                    className="text-xs text-red-600 hover:underline font-bold"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>

            {/* List items in order */}
            <div className="flex flex-col gap-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-brand-forest">{item.name}</span>
                    <span className="text-brand-forest/50 ml-2">({item.color} / {item.size}) × {item.qty}</span>
                  </div>
                  <span className="font-semibold">{formatCurrency(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-brand-sand-50-darker pt-4 mt-4 flex justify-between items-center text-xs">
              <span className="text-brand-forest/60">Grand Total</span>
              <span className="font-bold text-brand-forest text-sm">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-12 bg-white rounded-brand border border-brand-sand-50-darker">
          <p className="text-xs text-brand-forest/50">You haven&apos;t placed any orders yet.</p>
        </div>
      )}
    </div>
  );
};

// ─── Change Password Sub-view ────────────────────────────────────────────────
const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await updatePassword({ currentPassword, newPassword });
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-brand-sand-50-darker p-8 rounded-brand shadow-soft max-w-xl">
      <h2 className="text-xl font-serif font-bold text-brand-forest mb-6">Change Password</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Current Password"
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <Input
          label="New Password"
          type="password"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Input
          label="Confirm New Password"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button type="submit" loading={loading} className="w-full mt-2">
          Update Password
        </Button>
      </form>
    </div>
  );
};

export default AccountPage;
// Add tags inside class link tags if they represent React components: [Badge](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Badge.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx), [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx)
