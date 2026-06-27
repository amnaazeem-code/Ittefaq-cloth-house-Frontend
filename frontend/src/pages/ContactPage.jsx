import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { IoMailOutline, IoCallOutline, IoLocationOutline, IoLogoFacebook, IoLogoInstagram, IoLogoYoutube } from 'react-icons/io5';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Your message has been sent successfully. We will get back to you shortly.');
      setName('');
      setEmail('');
      setMessage('');
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans text-left">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-10">Contact Us</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Coordinates */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase font-bold tracking-[2px] text-brand-gold">Reach Out</span>
            <h2 className="text-2xl font-serif font-bold text-brand-charcoal">Get in Touch with Our Team</h2>
            <p className="text-xs text-brand-charcoal/60 leading-relaxed mt-2">
              For order inquiries, custom measurements, bulk orders, or franchise requests, reach out via the coordinates below.
            </p>
          </div>

          <div className="flex flex-col gap-6 text-sm text-brand-charcoal/80">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-brand-cream-darker text-brand-gold">
                <IoLocationOutline size={20} />
              </div>
              <div>
                <p className="font-bold text-xs uppercase tracking-wider text-brand-charcoal">Flagship Store</p>
                <p className="text-xs text-brand-charcoal/70">Main Boulevard, Gulberg III, Lahore, Pakistan</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-brand-cream-darker text-brand-gold">
                <IoCallOutline size={20} />
              </div>
              <div>
                <p className="font-bold text-xs uppercase tracking-wider text-brand-charcoal">Call Us</p>
                <p className="text-xs text-brand-charcoal/70">+92 (42) 111-488-333</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-brand-cream-darker text-brand-gold">
                <IoMailOutline size={20} />
              </div>
              <div>
                <p className="font-bold text-xs uppercase tracking-wider text-brand-charcoal">Email Support</p>
                <p className="text-xs text-brand-charcoal/70">support@ittefaqclothing.com</p>
              </div>
            </div>
          </div>

          {/* Social Platforms */}
          <div className="flex flex-col gap-3 border-t border-brand-cream-darker pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-charcoal/60">Follow Our Journey</p>
            <div className="flex items-center gap-4 text-brand-charcoal">
              <a href="#" className="hover:text-brand-gold transition-colors"><IoLogoFacebook size={20} /></a>
              <a href="#" className="hover:text-brand-gold transition-colors"><IoLogoInstagram size={20} /></a>
              <a href="#" className="hover:text-brand-gold transition-colors"><IoLogoYoutube size={20} /></a>
            </div>
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="lg:col-span-7 bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
          <h3 className="text-lg font-serif font-bold text-brand-charcoal mb-6">Send Us a Message</h3>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Your Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@domain.com"
            />
            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-brand-charcoal/80 mb-2">Message</label>
              <textarea
                id="contact-message"
                rows="6"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help you today?"
                className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-sm focus:border-brand-gold focus:ring-0"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full mt-2">
              Send Message
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default ContactPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
