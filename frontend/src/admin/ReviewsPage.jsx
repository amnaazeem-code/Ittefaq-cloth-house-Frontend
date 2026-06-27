import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { getAllReviewsAdmin, approveReviewAdmin, deleteReviewAdmin } from '../api/reviewApi';
import StarRating from '../components/ui/StarRating';

export const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await getAllReviewsAdmin();
      setReviews(res.reviews || []);
    } catch (err) {
      toast.error('Failed to load reviews logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await approveReviewAdmin(id);
      if (res.success) {
        toast.success('Review approved successfully');
        setReviews((prev) =>
          prev.map((r) => (r._id === id ? { ...r, isApproved: true } : r))
        );
      }
    } catch (e) {
      toast.error('Could not approve review');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await deleteReviewAdmin(id);
      toast.success('Review deleted');
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {
      toast.error('Could not delete review');
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-brand-cream-darker pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Reviews Moderation</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Approve or reject customer comments</p>
        </div>
      </div>

      {/* Review list */}
      <div className="flex flex-col gap-6">
        {loading ? (
          <div className="text-sm font-semibold py-10 text-center">Loading reviews logs...</div>
        ) : reviews.length > 0 ? (
          reviews.map((rev) => (
            <div key={rev._id} className="bg-white border border-[#E5E1D8] rounded-brand p-6 shadow-soft flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs">
                <div>
                  <span className="font-bold text-brand-charcoal">{rev.user?.name}</span>
                  <span className="text-brand-charcoal/55 font-medium ml-2">({rev.user?.email})</span>
                  <span className="text-brand-charcoal/40 font-semibold ml-2">on product: <strong>{rev.product?.name}</strong></span>
                </div>
                <span className="text-brand-charcoal/40 font-bold uppercase">{new Date(rev.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center gap-3">
                <StarRating rating={rev.rating} size={14} />
                <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                  rev.isApproved ? 'bg-green-150 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {rev.isApproved ? 'Approved' : 'Pending Approval'}
                </span>
                {rev.isVerifiedPurchase && (
                  <span className="text-[9px] font-bold uppercase text-emerald-600 border border-emerald-200 px-2 bg-emerald-50 rounded">Verified</span>
                )}
              </div>

              <p className="text-xs text-brand-charcoal/70 leading-relaxed bg-brand-cream/25 p-3 rounded border border-brand-cream-darker mt-1">
                {rev.comment}
              </p>

              <div className="flex justify-end gap-4 mt-2">
                {!rev.isApproved && (
                  <button
                    onClick={() => handleApprove(rev._id)}
                    className="text-xs text-emerald-600 hover:underline font-bold"
                  >
                    ✓ Approve Review
                  </button>
                )}
                <button
                  onClick={() => handleDelete(rev._id)}
                  className="text-xs text-red-600 hover:underline font-bold"
                >
                  Delete Review
                </button>
              </div>

            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-brand border border-brand-cream-darker text-xs text-brand-charcoal/50">No customer reviews submitted currently.</div>
        )}
      </div>

    </div>
  );
};

export default ReviewsPage;
// Add tags inside class link tags if they represent React components: [StarRating](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/StarRating.jsx)
