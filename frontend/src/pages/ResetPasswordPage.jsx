import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { resetPassword } from '../api/authApi';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, { password });
      toast.success('Password reset successfully. You can now login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Link has expired or is invalid');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 font-sans text-left">
      <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-serif font-bold text-brand-charcoal">Set New Password</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">
            Choose a secure password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="New Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
          />
          <Input
            label="Confirm Password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••"
          />
          <Button type="submit" loading={loading} className="w-full mt-2">
            Reset Password
          </Button>
        </form>

        <div className="text-center mt-6 text-xs text-brand-charcoal/60">
          Return to{' '}
          <Link to="/login" className="text-brand-gold font-bold underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
