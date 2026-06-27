import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoHeart, IoHeartOutline, IoAdd, IoRemove, IoCartOutline, IoCheckmarkCircle } from 'react-icons/io5';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { toast } from 'react-hot-toast';
import { getProductBySlug, registerStockNotification, getProducts } from '../api/productApi';
import { getReviews, addReview } from '../api/reviewApi';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/formatCurrency';
import Breadcrumb from '../components/ui/Breadcrumb';
import StarRating from '../components/ui/StarRating';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ProductCard from '../components/ui/ProductCard';

export const ProductDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add: addToCartStore } = useCart();
  const { items: wishlistItems, toggle: toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Image states
  const [activeImage, setActiveImage] = useState('');

  // Selector states
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Reviews states
  const [reviews, setReviews] = useState([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Modals / Alerts
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [submittingNotify, setSubmittingNotify] = useState(false);

  // Related products
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const res = await getProductBySlug(slug);
        setProduct(res.product);
        
        if (res.product) {
          setActiveImage(res.product.images[0] || '');
          
          // Auto select first variant properties if available
          if (res.product.variants && res.product.variants.length > 0) {
            setSelectedSize(res.product.variants[0].size);
            setSelectedColor(res.product.variants[0].color);
          }

          // Fetch reviews
          const reviewRes = await getReviews(res.product._id);
          setReviews(reviewRes.reviews || []);

          // Fetch related products (same category)
          const relatedRes = await getProducts({ category: res.product.category, limit: 4 });
          setRelatedProducts(relatedRes.products.filter(p => p._id !== res.product._id) || []);
        }
      } catch (err) {
        console.error('Failed to load product details:', err);
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center items-center">
        <span className="w-10 h-10 border-4 border-brand-gold border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-sans">
        <h2 className="text-xl font-serif font-bold">Product not found</h2>
        <Link to="/shop" className="mt-4 inline-block text-brand-gold underline font-bold">Back to shop</Link>
      </div>
    );
  }

  // Calculate current available stock for the selected variant
  const activeVariant = product.variants.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  );
  const currentStock = activeVariant ? activeVariant.stock : 0;
  const isOutOfStock = currentStock === 0;

  const handleAddToCart = (e, andBuy = false) => {
    if (!selectedSize || !selectedColor) {
      toast.error('Please select both Size and Color');
      return;
    }
    
    if (quantity > currentStock) {
      toast.error(`Only ${currentStock} units in stock currently`);
      return;
    }

    addToCartStore({
      product: product._id,
      name: product.name,
      image: product.images[0] || '',
      price: product.effectivePrice,
      qty: quantity,
      size: selectedSize,
      color: selectedColor,
      sku: activeVariant?.sku || '',
    });

    toast.success('Added to Cart bag successfully!');
    if (andBuy) {
      navigate('/cart');
    }
  };

  const handleNotifySubmit = async (e) => {
    e.preventDefault();
    if (!notifyEmail) return;
    setSubmittingNotify(true);
    try {
      await registerStockNotification(product._id, { email: notifyEmail });
      toast.success("We'll email you as soon as this item is back in stock!");
      setIsNotifyModalOpen(false);
      setNotifyEmail('');
    } catch (e) {
      toast.error('Could not register notification request');
    } finally {
      setSubmittingNotify(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!isAuthenticated) {
      toast.error('Please login to leave a product review');
      return;
    }
    setSubmittingReview(true);
    try {
      await addReview(product._id, { rating: newRating, comment: newComment });
      toast.success('Review submitted successfully. Pending moderator approval.');
      setNewComment('');
      setNewRating(5);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review. Verified purchase is required.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const isWishlisted = wishlistItems.some(
    (item) => (typeof item === 'string' ? item : item._id) === product._id
  );

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  // Render lists of sizes and colors available on variants
  const availableSizes = [...new Set(product.variants.map((v) => v.size))];
  const availableColors = [...new Set(product.variants.map((v) => v.color))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      <Breadcrumb
        items={[
          { label: product.category, link: `/shop?category=${product.category}` },
          { label: product.name, link: '#' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-4">
        
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-7 flex flex-col md:flex-row-reverse gap-4">
          <div className="flex-grow aspect-[3/4] bg-brand-cream-darker rounded-brand overflow-hidden relative">
            <Zoom>
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
            </Zoom>
          </div>
          
          {/* Thumbnails list */}
          <div className="flex md:flex-col gap-3.5 overflow-x-auto md:overflow-x-visible">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`w-20 h-24 aspect-[3/4] flex-shrink-0 bg-brand-cream-darker rounded overflow-hidden border-2 transition-all ${
                  activeImage === img ? 'border-brand-gold' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="Thumbnail view" className="w-full h-full object-cover object-top" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Details & Actions */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] uppercase font-bold tracking-[2px] text-brand-gold">
              {product.category} {product.type ? `· ${product.type}` : ''}
            </span>
            <h1 className="text-3xl font-serif font-bold text-brand-charcoal leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <StarRating rating={product.rating} />
              <span className="text-xs text-brand-charcoal/50 font-semibold">({product.numReviews} Reviews)</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-center gap-4">
            {hasDiscount ? (
              <>
                <span className="text-2xl font-bold text-brand-gold">
                  {formatCurrency(product.discountPrice)}
                </span>
                <span className="text-base text-brand-charcoal/45 line-through">
                  {formatCurrency(product.price)}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-brand-charcoal">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <div className="border-t border-b border-brand-cream-darker py-4">
            <p className="text-sm text-brand-charcoal/80 leading-relaxed">
              {product.description}
            </p>
            {product.fabric && (
              <p className="text-xs font-semibold text-brand-charcoal/60 mt-3 uppercase tracking-wider">
                Fabric: {product.fabric}
              </p>
            )}
          </div>

          {/* Variants Selectors */}
          <div className="flex flex-col gap-6">
            
            {/* Color Select */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal/80 mb-3">Color: {selectedColor}</h4>
              <div className="flex gap-2">
                {availableColors.map((color) => {
                  const hex = product.variants.find(v => v.color === color)?.colorHex || '#000000';
                  return (
                    <button
                      key={color}
                      onClick={() => {
                        setSelectedColor(color);
                        // Auto-select size if currently empty or invalid
                        const sizeForColor = product.variants.find(v => v.color === color && v.size === selectedSize);
                        if (!sizeForColor) {
                          const fallbackSize = product.variants.find(v => v.color === color)?.size;
                          setSelectedSize(fallbackSize || '');
                        }
                      }}
                      title={color}
                      style={{ backgroundColor: hex }}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === color 
                          ? 'border-brand-gold scale-110 shadow-soft' 
                          : 'border-white hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Select */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal/80">Size: {selectedSize}</h4>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-xs text-brand-gold underline font-bold"
                >
                  Size Guide
                </button>
              </div>
              <div className="flex gap-2">
                {availableSizes.map((size) => {
                  const isAvailable = product.variants.some(v => v.size === size && v.color === selectedColor && v.stock > 0);
                  return (
                    <button
                      key={size}
                      disabled={!isAvailable}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border text-xs font-semibold rounded-brand transition-all disabled:opacity-20 disabled:cursor-not-allowed ${
                        selectedSize === size
                          ? 'bg-brand-charcoal text-white border-brand-charcoal'
                          : 'bg-white text-brand-charcoal border-[#E5E1D8] hover:border-brand-gold'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Qty & Stock Indicators */}
            <div className="flex items-center gap-6 mt-2">
              <div className="flex items-center border border-[#E5E1D8] rounded-brand bg-white px-2 py-1">
                <button
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity((q) => q - 1)}
                  className="p-2 text-brand-charcoal hover:text-brand-gold disabled:opacity-30"
                >
                  <IoRemove size={16} />
                </button>
                <span className="w-12 text-center text-sm font-bold text-brand-charcoal">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  disabled={quantity >= currentStock || isOutOfStock}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-brand-charcoal hover:text-brand-gold disabled:opacity-30"
                >
                  <IoAdd size={16} />
                </button>
              </div>

              {/* Stock status indicator */}
              <div className="text-xs">
                {isOutOfStock ? (
                  <span className="text-red-600 font-bold uppercase tracking-wider">Out of Stock</span>
                ) : currentStock <= 5 ? (
                  <span className="text-amber-600 font-bold uppercase tracking-wider">Only {currentStock} left in stock!</span>
                ) : (
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <IoCheckmarkCircle size={14} /> Available In Stock
                  </span>
                )}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-4 mt-6">
              {isOutOfStock ? (
                <Button
                  onClick={() => setIsNotifyModalOpen(true)}
                  variant="primary"
                  className="flex-grow py-4"
                >
                  Notify Me When Available
                </Button>
              ) : (
                <>
                  <Button
                    onClick={(e) => handleAddToCart(e, false)}
                    variant="primary"
                    className="flex-grow py-4"
                  >
                    <IoCartOutline size={18} /> Add to Cart
                  </Button>
                  <Button
                    onClick={(e) => handleAddToCart(e, true)}
                    variant="gold"
                    className="flex-grow py-4"
                  >
                    Buy Now
                  </Button>
                </>
              )}

              <button
                onClick={async () => {
                  if (!isAuthenticated) {
                    toast.error('Please login to save to wishlist');
                    return;
                  }
                  await toggleWishlist(product._id);
                  toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
                }}
                className="px-4 border border-[#E5E1D8] hover:border-brand-gold hover:text-brand-gold rounded-brand text-brand-charcoal transition-all"
              >
                {isWishlisted ? <IoHeart className="text-red-500" size={20} /> : <IoHeartOutline size={20} />}
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* 2. Reviews Section */}
      <section className="mt-20 border-t border-brand-cream-darker pt-16">
        <h2 className="text-2xl font-serif font-bold text-brand-charcoal mb-10">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Submit review column */}
          <div className="lg:col-span-5 bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
            <h3 className="text-lg font-serif font-bold text-brand-charcoal mb-4">Write a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-brand-charcoal/80 mb-2">Rating</label>
                  <StarRating rating={newRating} onChange={setNewRating} size={24} />
                </div>
                <div>
                  <label htmlFor="review-comment" className="block text-xs font-semibold uppercase tracking-wider text-brand-charcoal/80 mb-2">Comment</label>
                  <textarea
                    id="review-comment"
                    rows="4"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    required
                    placeholder="Share your experience with the fabric texture, fit, or stitching quality..."
                    className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-sm focus:border-brand-gold focus:ring-0"
                  />
                </div>
                <Button type="submit" loading={submittingReview} className="w-full">
                  Submit Review
                </Button>
              </form>
            ) : (
              <div className="text-center py-6">
                <p className="text-xs text-brand-charcoal/60">You must be logged in to leave reviews.</p>
                <Link to="/login" className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-brand-gold underline">Login Now</Link>
              </div>
            )}
          </div>

          {/* Display reviews list */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {reviews.length > 0 ? (
              reviews.map((rev) => (
                <div key={rev._id} className="border-b border-brand-cream-darker pb-6 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{rev.user?.name}</span>
                    <span className="text-[10px] text-brand-charcoal/40 font-semibold">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <StarRating rating={rev.rating} size={14} />
                    {rev.isVerifiedPurchase && (
                      <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-brand-charcoal/70 mt-1">{rev.comment}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-brand-charcoal/50 text-xs">
                No reviews yet for this product. Be the first to write one!
              </div>
            )}
          </div>

        </div>
      </section>

      {/* 3. Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-24">
          <h2 className="text-2xl font-serif font-bold text-brand-charcoal mb-10">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <Modal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        title="Size Guide"
        maxWidth="max-w-lg"
      >
        <div className="font-sans text-xs">
          <p className="mb-4 text-brand-charcoal/70 leading-relaxed">
            All sizes are in inches. Standard size parameters for stitched kurtas and shirts.
          </p>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-cream-darker text-[10px] uppercase font-bold text-brand-charcoal/60">
                <th className="py-2">Size</th>
                <th className="py-2">Chest</th>
                <th className="py-2">Length</th>
                <th className="py-2">Shoulder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-darker">
              <tr>
                <td className="py-2.5 font-bold">Small (S)</td>
                <td className="py-2.5">19&quot;</td>
                <td className="py-2.5">38&quot;</td>
                <td className="py-2.5">14&quot;</td>
              </tr>
              <tr>
                <td className="py-2.5 font-bold">Medium (M)</td>
                <td className="py-2.5">21&quot;</td>
                <td className="py-2.5">40&quot;</td>
                <td className="py-2.5">15&quot;</td>
              </tr>
              <tr>
                <td className="py-2.5 font-bold">Large (L)</td>
                <td className="py-2.5">23&quot;</td>
                <td className="py-2.5">42&quot;</td>
                <td className="py-2.5">16&quot;</td>
              </tr>
              <tr>
                <td className="py-2.5 font-bold">Extra Large (XL)</td>
                <td className="py-2.5">25&quot;</td>
                <td className="py-2.5">44&quot;</td>
                <td className="py-2.5">17&quot;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Notify Out of Stock Modal */}
      <Modal
        isOpen={isNotifyModalOpen}
        onClose={() => setIsNotifyModalOpen(false)}
        title="Notify When Available"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleNotifySubmit} className="flex flex-col gap-4 font-sans text-xs">
          <p className="text-brand-charcoal/70 leading-relaxed">
            Leave your email address and we&apos;ll automatically email you when the <strong>{product.name} ({selectedColor} / {selectedSize})</strong> variant is restocked.
          </p>
          <Input
            type="email"
            label="Email Address"
            required
            value={notifyEmail}
            onChange={(e) => setNotifyEmail(e.target.value)}
            placeholder="example@domain.com"
          />
          <Button type="submit" loading={submittingNotify} className="w-full">
            Submit Request
          </Button>
        </form>
      </Modal>

    </div>
  );
};

export default ProductDetailPage;
// Add tags inside class link tags if they represent React components: [StarRating](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/StarRating.jsx), [ProductCard](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/ProductCard.jsx), [Modal](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Modal.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx), [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx)
