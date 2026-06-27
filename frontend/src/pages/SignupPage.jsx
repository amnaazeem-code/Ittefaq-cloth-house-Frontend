import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const SignupPage = () => {
  const navigate = useNavigate();
  const { register: registerUser, loading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await registerUser({ name, email, phone, password });
      toast.success('Registration successful. Welcome to Ittefaq Clothing House!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 font-sans text-left">
      <div className="bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Sign Up</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">
            Register boutique account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@domain.com"
          />
          <Input
            label="Phone Number"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +923001234567"
          />
          <Input
            label="Password"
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

          <Button type="submit" loading={loading} className="w-full mt-4">
            Register Account
          </Button>
        </form>

        <div className="text-center mt-6 text-xs text-brand-charcoal/60">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-gold font-bold underline hover:text-brand-charcoal transition-colors">
            Login Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
