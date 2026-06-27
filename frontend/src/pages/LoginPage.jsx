import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Redirect path after success
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login({ email, password });
      toast.success(`Welcome back, ${res.user.name}!`);
      // If admin, redirect to admin panel, else redirect to previous path
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Invalid email or password');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 font-sans text-left">
      <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Login</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">
            Access your boutique account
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
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider">Password</label>
              <Link to="/forgot-password" className="text-xs text-brand-gold font-bold hover:underline">Forgot?</Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full px-4 py-3 bg-white border border-[#E5E1D8] focus:border-brand-gold focus:ring-0 rounded-brand text-brand-charcoal text-sm"
            />
          </div>

          <Button type="submit" loading={loading} className="w-full mt-4">
            Sign In
          </Button>
        </form>

        <div className="text-center mt-6 text-xs text-brand-charcoal/60">
          Don&apos;t have a boutique account?{' '}
          <Link to="/signup" className="text-brand-gold font-bold underline hover:text-brand-charcoal transition-colors">
            Register Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
