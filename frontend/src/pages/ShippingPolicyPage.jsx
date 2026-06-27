import React from 'react';

export const ShippingPolicyPage = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 font-sans text-left leading-relaxed">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-8 text-center">Shipping & Returns Policy</h1>
      
      <div className="flex flex-col gap-6 text-sm text-brand-charcoal/80">
        <div>
          <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2">Domestic Shipping (Pakistan)</h3>
          <p className="text-xs">
            We offer flat rate shipping of PKR 250 across Pakistan. Orders above PKR 5,000 qualify for **Free Shipping**. Delivery times vary between 3 to 7 business days once confirmed by our team.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2">Manual Order Review</h3>
          <p className="text-xs">
            To ensure item stock and fabric quality control, all orders placed undergo a manual review. Your order lands as *Pending Confirmation*. Once approved by our administrators, you will receive a second email notification with active courier tracking links.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-lg font-bold text-brand-charcoal mb-2">Easy Returns & Exchanges</h3>
          <p className="text-xs">
            Unstitched garments can be returned within 15 days of purchase, provided the product remains unwashed and in original branding folds. Exchange requests for stitched variants can be filed under support tickets on Gulberg store address.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShippingPolicyPage;
