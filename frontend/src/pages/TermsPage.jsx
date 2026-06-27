import React from 'react';

export const TermsPage = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 font-sans text-left leading-relaxed text-sm text-brand-charcoal/80">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-8 text-center">Terms & Conditions</h1>
      
      <p className="text-xs mb-4">
        Welcome to Ittefaq Clothing House. By browsing our catalog, checkout cart pages, and placing boutique orders, you agree to comply with the terms below.
      </p>

      <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2 mt-6">1. Catalog Pricing</h3>
      <p className="text-xs">
        All prices are shown in Pakistani Rupees (PKR) and are inclusive of standard local taxes. Shipping flat rates are appended at checkout reviews. We reserve the right to correct fabric pricing errors.
      </p>

      <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2 mt-6">2. Order Approval</h3>
      <p className="text-xs">
        Boutique orders are not final upon checkout. The team retains the right to cancel or adjust orders based on fabric stock checks, notify confirmations, or blocked billing credentials.
      </p>
    </div>
  );
};

export default TermsPage;
