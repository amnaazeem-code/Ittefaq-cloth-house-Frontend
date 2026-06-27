import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { getBanners, createBanner, deleteBanner } from '../api/adminApi';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const BannersPage = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form States
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [link, setLink] = useState('/shop');
  const [buttonText, setButtonText] = useState('Shop Now');

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await getBanners();
      setBanners(res.banners || []);
    } catch (err) {
      toast.error('Failed to load banner list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createBanner({ title, subtitle, image, link, buttonText });
      if (res.success) {
        toast.success('Hero banner slide created successfully!');
        setTitle('');
        setSubtitle('');
        setImage('');
        setLink('/shop');
        setButtonText('Shop Now');
        fetchBanners();
      }
    } catch (err) {
      toast.error('Could not save banner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this hero slide?')) return;
    try {
      await deleteBanner(id);
      toast.success('Banner slide removed');
      fetchBanners();
    } catch (e) {
      toast.error('Failed to remove banner');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 font-sans text-left">
      
      {/* Header */}
      <div className="lg:col-span-12 border-b border-brand-cream-darker pb-6">
        <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Homepage Banners CMS</h1>
        <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Manage hero carousel slide assets</p>
      </div>

      {/* Left Column: Form to create */}
      <div className="lg:col-span-5 bg-white border border-[#E5E1D8] p-8 rounded-brand shadow-soft h-fit">
        <h3 className="text-lg font-serif font-bold text-brand-charcoal mb-6">Create Hero Slide</h3>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Slide Main Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Summer Lawn Collection"
          />
          <Input
            label="Slide Subtitle Description"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Timeless prints and breezy threads"
          />
          <Input
            label="Image URL Address"
            required
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://images.unsplash.com/photo-..."
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="CTA Redirect Link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="/shop?category=Women"
            />
            <Input
              label="CTA Button Text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Shop Now"
            />
          </div>
          <Button type="submit" loading={submitting} className="w-full mt-2">
            Create Banner Slide
          </Button>
        </form>
      </div>

      {/* Right Column: Display list */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal">Active Carousel Slides</h3>

        {loading ? (
          <div className="text-sm font-semibold py-10 text-center">Loading banners asset...</div>
        ) : banners.length > 0 ? (
          <div className="flex flex-col gap-6">
            {banners.map((item) => (
              <div key={item._id} className="bg-white border border-[#E5E1D8] rounded-brand shadow-soft overflow-hidden">
                <div className="aspect-[16/6] bg-brand-cream-darker relative">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-brand-charcoal/20 flex flex-col justify-end p-6 text-white text-left">
                    <h4 className="text-lg font-serif font-bold">{item.title}</h4>
                    <p className="text-xs text-gray-200 mt-1">{item.subtitle}</p>
                  </div>
                </div>
                <div className="p-4 flex justify-between items-center text-xs">
                  <span className="font-semibold text-brand-charcoal/50">Redirects to: <strong className="text-brand-charcoal">{item.link}</strong></span>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 font-bold hover:underline"
                  >
                    Delete Slide
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-brand-cream-darker rounded-brand text-xs text-brand-charcoal/50">No hero banners created. Falling back to static assets.</div>
        )}
      </div>

    </div>
  );
};

export default BannersPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
