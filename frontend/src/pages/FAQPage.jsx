import React, { useState } from 'react';
import { IoAddOutline, IoRemoveOutline } from 'react-icons/io5';

export const FAQPage = () => {
  const faqsList = [
    {
      q: "What types of fabrics do you offer?",
      a: "We offer premium grade lawn cotton, unstitched linen, latha, soft cotton weaves, and select khaddar blends for all seasons."
    },
    {
      q: "How does the manual order confirmation work?",
      a: "Once you check out, your order is placed as 'Pending Confirmation'. Our team reviews stock availability and ships details immediately, then confirms it. You will receive an automated email confirmation once checked."
    },
    {
      q: "Do you ship internationally?",
      a: "Yes, we ship internationally using premium cargo couriers. Shipping costs are calculated at checkout based on weight and zone."
    },
    {
      q: "What is your return policy?",
      a: "We offer a 15-day return policy on unused, unstitched products in original packaging. Stitched clothing is eligible for exchanges if size adjustments are needed."
    }
  ];

  const [activeIndex, setActiveIndex] = useState(null);

  const toggle = (idx) => {
    setActiveIndex(activeIndex === idx ? null : idx);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 font-sans text-left">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-4 text-center">Frequently Asked Questions</h1>
      <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold text-center mb-12">Answers to boutique order and shipping questions</p>

      <div className="flex flex-col gap-4">
        {faqsList.map((faq, idx) => {
          const isOpen = activeIndex === idx;
          return (
            <div key={idx} className="bg-white border border-brand-cream-darker rounded-brand overflow-hidden shadow-soft">
              <button
                onClick={() => toggle(idx)}
                className="w-full flex justify-between items-center px-6 py-5 font-bold text-sm text-brand-charcoal text-left"
              >
                <span>{faq.q}</span>
                {isOpen ? <IoRemoveOutline size={18} /> : <IoAddOutline size={18} />}
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-xs text-brand-charcoal/70 leading-relaxed border-t border-brand-cream-darker pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FAQPage;
