import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChevronBackOutline, IoChevronForwardOutline } from 'react-icons/io5';
import ProductCard from '../components/ui/ProductCard';
import { getProducts } from '../api/productApi';
import { getBanners } from '../api/adminApi';
import { ProductSkeleton } from '../components/ui/Skeleton';

export const HomePage = () => {
  const [banners, setBanners] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newArrivals, setNewArrivals] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fallback banners if none in DB
  const defaultBanners = [
    {
      _id: 'default-1',
      title: 'Summer Lawn Collection \'26',
      subtitle: 'Effortless grace. Breathable premium cotton designs.',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&auto=format&fit=crop&q=80',
      link: '/shop?category=Women&season=Summer',
      buttonText: 'Explore Lawn'
    },
    {
      _id: 'default-2',
      title: 'Men\'s Heritage Unstitched',
      subtitle: 'Timeless style & premium Latha, Linen and Cotton weaves.',
      image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1600&auto=format&fit=crop&q=80',
      link: '/shop?category=Men&type=Unstitched',
      buttonText: 'Shop Heritage'
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Banners
        try {
          const bannerRes = await getBanners();
          if (bannerRes.banners && bannerRes.banners.length > 0) {
            setBanners(bannerRes.banners);
          } else {
            setBanners(defaultBanners);
          }
        } catch (err) {
          setBanners(defaultBanners);
        }

        // Products
        const arrivalsRes = await getProducts({ isNewArrival: true, limit: 4 });
        setNewArrivals(arrivalsRes.products || []);

        const featuredRes = await getProducts({ isFeatured: true, limit: 4 });
        setFeaturedProducts(featuredRes.products || []);
      } catch (error) {
        console.error('Home Page loading error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Slide Timers
  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners]);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  return (
    <div className="bg-brand-cream overflow-hidden">
      
      {/* 1. Hero Carousel */}
      <section className="relative h-[65vh] sm:h-[80vh] w-full bg-brand-cream-darker">
        {banners.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 w-full h-full"
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(43,43,43,0.3), rgba(43,43,43,0.3)), url(${banners[currentSlide].image})`,
                }}
              />
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-16 lg:px-24 text-white">
                <div className="max-w-xl">
                  <motion.span
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 0.8 }}
                    transition={{ delay: 0.2 }}
                    className="text-xs uppercase tracking-[3px] font-bold text-brand-gold"
                  >
                    New Arrivals
                  </motion.span>
                  <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl sm:text-5xl lg:text-6xl font-bold font-serif tracking-wide mt-2 mb-4 leading-tight"
                  >
                    {banners[currentSlide].title}
                  </motion.h1>
                  <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 0.9 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm sm:text-base text-gray-200 mb-8 font-sans leading-relaxed"
                  >
                    {banners[currentSlide].subtitle}
                  </motion.p>
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Link
                      to={banners[currentSlide].link}
                      className="inline-block bg-brand-gold text-brand-charcoal text-xs font-bold uppercase tracking-widest px-8 py-3.5 rounded-brand hover:bg-white hover:text-brand-charcoal transition-all duration-300"
                    >
                      {banners[currentSlide].buttonText || 'Discover Now'}
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Carousel controls */}
        {banners.length > 1 && (
          <>
            <button
              onClick={handlePrevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/30 text-white rounded-full p-2.5 transition-colors z-10"
            >
              <IoChevronBackOutline size={20} />
            </button>
            <button
              onClick={handleNextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/30 text-white rounded-full p-2.5 transition-colors z-10"
            >
              <IoChevronForwardOutline size={20} />
            </button>
          </>
        )}
      </section>

      {/* 2. Brand Story Strip */}
      <section className="max-w-5xl mx-auto px-4 py-20 text-center flex flex-col items-center gap-6">
        <span className="text-[10px] uppercase font-bold tracking-[3px] text-brand-gold">Our Philosophy</span>
        <h2 className="text-2xl sm:text-4xl font-serif text-brand-charcoal leading-snug max-w-3xl">
          Crafting fabrics that capture the heritage of loom weaves with modern, boutique elegance.
        </h2>
        <div className="w-16 h-[2px] bg-brand-gold my-2" />
        <p className="text-sm text-brand-charcoal/60 max-w-xl leading-relaxed font-sans">
          At Ittefaq Clothing House, we prioritize premium thread counts, intricate block print inspirations, and breezy lawns to ensure comfort matches statement styling.
        </p>
      </section>

      {/* 3. Category Grid Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Women */}
          <Link to="/shop?category=Women" className="relative group overflow-hidden rounded-brand h-96 aspect-[3/4]">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80')` }}
            />
            <div className="absolute inset-0 bg-brand-charcoal/20 transition-opacity duration-300 group-hover:opacity-40" />
            <div className="absolute bottom-8 left-8 text-white z-10">
              <h3 className="text-2xl font-serif font-bold tracking-wide">Women</h3>
              <p className="text-xs uppercase tracking-widest text-brand-gold mt-1">Stitched & Unstitched</p>
            </div>
          </Link>

          {/* Men */}
          <Link to="/shop?category=Men" className="relative group overflow-hidden rounded-brand h-96 aspect-[3/4]">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80')` }}
            />
            <div className="absolute inset-0 bg-brand-charcoal/20 transition-opacity duration-300 group-hover:opacity-40" />
            <div className="absolute bottom-8 left-8 text-white z-10">
              <h3 className="text-2xl font-serif font-bold tracking-wide">Men</h3>
              <p className="text-xs uppercase tracking-widest text-brand-gold mt-1">Unstitched Fabrics Only</p>
            </div>
          </Link>

          {/* Accessories */}
          <Link to="/shop?category=Accessories" className="relative group overflow-hidden rounded-brand h-96 aspect-[3/4]">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80')` }}
            />
            <div className="absolute inset-0 bg-brand-charcoal/20 transition-opacity duration-300 group-hover:opacity-40" />
            <div className="absolute bottom-8 left-8 text-white z-10">
              <h3 className="text-2xl font-serif font-bold tracking-wide">Accessories</h3>
              <p className="text-xs uppercase tracking-widest text-brand-gold mt-1">Bags, Scarves & More</p>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[3px] text-brand-gold">Seasonal Edit</span>
            <h2 className="text-2xl sm:text-3xl font-serif text-brand-charcoal mt-1">New Arrivals</h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-bold uppercase tracking-wider hover:text-brand-gold transition-colors border-b-2 border-brand-charcoal pb-1 hover:border-brand-gold"
          >
            Shop All
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => <ProductSkeleton key={i} />)
          ) : newArrivals.length > 0 ? (
            newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))
          ) : (
            <div className="col-span-full text-center py-10 text-brand-charcoal/50">
              No new products available currently.
            </div>
          )}
        </div>
      </section>

      {/* 5. Featured Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[3px] text-brand-gold">Boutique Choice</span>
            <h2 className="text-2xl sm:text-3xl font-serif text-brand-charcoal mt-1">Featured Products</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => <ProductSkeleton key={i} />)
          ) : featuredProducts.length > 0 ? (
            featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))
          ) : (
            <div className="col-span-full text-center py-10 text-brand-charcoal/50">
              No featured products available currently.
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default HomePage;
