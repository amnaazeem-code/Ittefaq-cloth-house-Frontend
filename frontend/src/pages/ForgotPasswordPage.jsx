import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { forgotPassword } from '../api/authApi';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword({ email });
      toast.success('Password reset link sent! Check your Ethereal mock logs or email.');
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email not registered');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 font-sans text-left">
      <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-serif font-bold text-brand-charcoal">Forgot Password</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">
            Request reset link
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@domain.com"
          />
          <Button type="submit" loading={loading} className="w-full mt-2">
            Send Reset Link
          </Button>
        </form>

        <div className="text-center mt-6 text-xs text-brand-charcoal/60">
          Back to{' '}
          <Link to="/login" className="text-brand-gold font-bold underline hover:text-brand-charcoal transition-colors">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
