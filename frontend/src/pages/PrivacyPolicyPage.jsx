import React from 'react';

export const PrivacyPolicyPage = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 font-sans text-left leading-relaxed text-sm text-brand-charcoal/80">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-8 text-center">Privacy Policy</h1>
      
      <p className="text-xs mb-4">
        At Ittefaq Clothing House, we respect your privacy. This policy details how we collect, store, and process your shipping address, transaction lists, and credentials to fulfill boutique purchases.
      </p>

      <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2 mt-6">1. Information Collection</h3>
      <p className="text-xs">
        When placing orders or registering account profiles, we collect name, email address, phone coordinates, shipping address, and size history parameters. This is used solely for order processing and tracking emails.
      </p>

      <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2 mt-6">2. Third-Party Integrations</h3>
      <p className="text-xs">
        Payment details are processed directly via secure gateways (e.g. Stripe checkout). We do not store raw card numbers on our server. Local notifications use transactional SMTP services to guarantee deliverability.
      </p>
    </div>
  );
};

export default PrivacyPolicyPage;
