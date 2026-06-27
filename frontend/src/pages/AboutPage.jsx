import React from 'react';
import { Link } from 'react-router-dom';

export const AboutPage = () => {
  return (
    <div className="bg-brand-cream font-sans">
      
      {/* Hero Strip */}
      <section className="relative py-24 bg-brand-charcoal text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <span className="text-[10px] uppercase font-bold tracking-[3px] text-brand-gold">Our Legacy</span>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-wide mt-2 mb-6">
            About Ittefaq Clothing House
          </h1>
          <p className="text-sm text-gray-400 max-w-xl mx-auto leading-relaxed">
            Crafting luxury fabrics, intricate block prints, and classic cuts designed for effortless style and all-day comfort.
          </p>
        </div>
      </section>

      {/* Philosophy and story */}
      <section className="max-w-5xl mx-auto px-4 py-20 flex flex-col md:flex-row items-center gap-12 text-left">
        <div className="md:w-1/2 aspect-[4/5] bg-brand-cream-darker rounded-brand overflow-hidden shadow-soft">
          <img
            src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80"
            alt="Tailoring craftsmanship"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="md:w-1/2 flex flex-col gap-6">
          <span className="text-[10px] uppercase font-bold tracking-[2px] text-brand-gold">Craftsmanship First</span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-brand-charcoal leading-snug">
            Rooted in timeless looms, tailored for modern boutiques.
          </h2>
          <div className="w-12 h-[2px] bg-brand-gold" />
          <p className="text-sm text-brand-charcoal/70 leading-relaxed">
            Founded with a vision to preserve traditional Pakistani textile weaves, Ittefaq Clothing House blends high-grade lawn cotton thread counts with contemporary patterns. Every collection is designed in-house, focusing on breezy aesthetics, soft shadows, and clean styling lines.
          </p>
          <p className="text-sm text-brand-charcoal/70 leading-relaxed">
            From unstitched summer lawn sets for women to heritage khaddar rolls for men and premium boutique bags, we create wardrobe staples that represent timeless value.
          </p>
          <Link
            to="/shop"
            className="mt-4 self-start px-8 py-3.5 bg-brand-charcoal text-white text-xs font-bold uppercase tracking-widest rounded-brand hover:bg-brand-gold hover:text-brand-charcoal transition-all"
          >
            Explore Collections
          </Link>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;
