import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { IoLogoFacebook, IoLogoInstagram, IoLogoYoutube, IoMailOutline } from 'react-icons/io5';
import { toast } from 'react-hot-toast';

export const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Thank you for subscribing to our newsletter!');
      setEmail('');
    }
  };

  return (
    <footer className="bg-brand-charcoal text-[#CCCCCC] font-sans border-t-2 border-brand-gold mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="flex flex-col items-start">
              <span className="font-serif text-2xl font-bold tracking-[4px] text-white">
                ITTEFAQ
              </span>
              <span className="text-[10px] uppercase tracking-[2px] font-semibold text-brand-gold -mt-0.5">
                Clothing House
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-[#999999] mt-2">
              Timeless designs, classic weaves, and high quality unstitched & stitched garments. Rooted in traditional craftsmanship, tailored for modern style.
            </p>
            <div className="flex items-center gap-4 mt-2 text-white">
              <a href="#" className="hover:text-brand-gold transition-colors"><IoLogoFacebook size={18} /></a>
              <a href="#" className="hover:text-brand-gold transition-colors"><IoLogoInstagram size={18} /></a>
              <a href="#" className="hover:text-brand-gold transition-colors"><IoLogoYoutube size={18} /></a>
            </div>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Customer Service</h4>
            <ul className="flex flex-col gap-3.5 text-xs text-[#999999]">
              <li><Link to="/faqs" className="hover:text-brand-gold transition-colors">FAQs</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-brand-gold transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/contact" className="hover:text-brand-gold transition-colors">Store Locator</Link></li>
              <li><Link to="/terms-conditions" className="hover:text-brand-gold transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-brand-gold transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Quick Shop */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Collections</h4>
            <ul className="flex flex-col gap-3.5 text-xs text-[#999999]">
              <li><Link to="/shop?category=Women&type=Stitched" className="hover:text-brand-gold transition-colors">Women Stitched</Link></li>
              <li><Link to="/shop?category=Women&type=Unstitched" className="hover:text-brand-gold transition-colors">Women Unstitched</Link></li>
              <li><Link to="/shop?category=Men&type=Unstitched" className="hover:text-brand-gold transition-colors">Men Unstitched Fabrics</Link></li>
              <li><Link to="/shop?category=Accessories" className="hover:text-brand-gold transition-colors">Bags & Accessories</Link></li>
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Join the Registry</h4>
            <p className="text-xs text-[#999999] leading-relaxed mb-4">
              Subscribe to receive updates on new arrivals, flash events, and exclusive seasonal releases.
            </p>
            <form onSubmit={handleSubscribe} className="relative flex items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full px-4 py-3 bg-[#1C1C1C] border border-[#3A3A3A] rounded-brand text-xs text-white placeholder-gray-500 focus:border-brand-gold focus:ring-0"
              />
              <button
                type="submit"
                className="absolute right-3 text-brand-gold hover:text-white transition-colors"
              >
                <IoMailOutline size={18} />
              </button>
            </form>
          </div>

        </div>

        <div className="border-t border-[#3A3A3A] mt-16 pt-8 text-center text-[10px] text-[#666666]">
          <p>© {new Date().getFullYear()} Ittefaq Clothing House. Crafted premium cotton & lawn clothing.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
