import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { IoSearchOutline, IoHeartOutline, IoBagOutline, IoMenuOutline, IoCloseOutline, IoPersonOutline } from 'react-icons/io5';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { useDebounce } from '../../hooks/useDebounce';
import { getSearchSuggestions } from '../../api/productApi';
import { formatCurrency } from '../../utils/formatCurrency';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { items: cartItems } = useCart();
  const { items: wishlistItems, fetchWishlist } = useWishlist();

  // Search States
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const debouncedSearch = useDebounce(searchQuery, 400);
  const searchRef = useRef(null);

  // Mobile Menu State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // User Dropdown State
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync wishlist on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated]);

  // Live Suggestions API Trigger
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearch.trim().length >= 2) {
        try {
          const res = await getSearchSuggestions(debouncedSearch);
          setSuggestions(res.suggestions);
        } catch (e) {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
      }
    };
    fetchSuggestions();
  }, [debouncedSearch]);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSuggestions([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSuggestions([]);
    }
  };

  const totalCartQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-brand-cream-darker shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden text-brand-charcoal hover:text-brand-gold p-1"
          >
            <IoMenuOutline size={26} />
          </button>

          {/* Elegant Logo */}
          <Link to="/" className="flex flex-col items-center">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-[4px] text-brand-charcoal">
              ITTEFAQ
            </span>
            <span className="text-[9px] uppercase tracking-[2px] font-semibold text-brand-gold -mt-0.5">
              Clothing House
            </span>
          </Link>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-8 font-sans text-xs font-bold uppercase tracking-widest text-brand-charcoal">
            <Link to="/" className="hover:text-brand-gold transition-colors">
              Home
            </Link>
            
            {/* Category Dropdowns */}
            <div className="relative group py-2">
              <Link to="/shop?category=Women" className="hover:text-brand-gold transition-colors">
                Women
              </Link>
              <div className="absolute top-full left-1/2 -translate-x-1/2 hidden group-hover:block bg-white border border-brand-cream-darker py-3 px-4 shadow-premium rounded min-w-[160px] text-left">
                <Link to="/shop?category=Women&type=Stitched" className="block py-1.5 hover:text-brand-gold transition-colors">Stitched</Link>
                <Link to="/shop?category=Women&type=Unstitched" className="block py-1.5 hover:text-brand-gold transition-colors">Unstitched</Link>
                <hr className="border-brand-cream-darker my-1"/>
                <Link to="/shop?category=Women&season=Summer" className="block py-1.5 hover:text-brand-gold transition-colors text-[10px]">Summer Edit</Link>
                <Link to="/shop?category=Women&season=Winter" className="block py-1.5 hover:text-brand-gold transition-colors text-[10px]">Winter Edit</Link>
              </div>
            </div>

            <div className="relative group py-2">
              <Link to="/shop?category=Men" className="hover:text-brand-gold transition-colors">
                Men
              </Link>
              <div className="absolute top-full left-1/2 -translate-x-1/2 hidden group-hover:block bg-white border border-brand-cream-darker py-3 px-4 shadow-premium rounded min-w-[160px] text-left">
                <Link to="/shop?category=Men&type=Unstitched" className="block py-1.5 hover:text-brand-gold transition-colors">Unstitched</Link>
                <hr className="border-brand-cream-darker my-1"/>
                <Link to="/shop?category=Men&season=Summer" className="block py-1.5 hover:text-brand-gold transition-colors text-[10px]">Summer Edit</Link>
                <Link to="/shop?category=Men&season=Winter" className="block py-1.5 hover:text-brand-gold transition-colors text-[10px]">Winter Edit</Link>
              </div>
            </div>

            <Link to="/shop?category=Accessories" className="hover:text-brand-gold transition-colors">
              Accessories
            </Link>
            
            <Link to="/about" className="hover:text-brand-gold transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-brand-gold transition-colors">
              Contact
            </Link>
          </nav>

          {/* Action Utilities */}
          <div className="flex items-center gap-4 sm:gap-6 text-brand-charcoal">
            
            {/* Live Search Icon */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="hover:text-brand-gold p-1 transition-colors"
            >
              <IoSearchOutline size={20} />
            </button>

            {/* User Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="hover:text-brand-gold p-1 transition-colors flex items-center gap-1"
              >
                <IoPersonOutline size={19} />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-3 bg-white border border-brand-cream-darker w-48 shadow-premium rounded-brand py-2 text-left font-sans text-xs font-semibold">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b border-brand-cream-darker font-bold">
                        Hi, {user?.name.split(' ')[0]}
                      </div>
                      {user?.role === 'admin' && (
                        <Link to="/admin" className="block px-4 py-2 hover:bg-brand-cream hover:text-brand-gold">
                          Admin Portal
                        </Link>
                      )}
                      <Link to="/account/profile" className="block px-4 py-2 hover:bg-brand-cream hover:text-brand-gold">
                        My Account
                      </Link>
                      <Link to="/account/orders" className="block px-4 py-2 hover:bg-brand-cream hover:text-brand-gold">
                        Track Orders
                      </Link>
                      <button
                        onClick={logout}
                        className="w-full text-left block px-4 py-2 hover:bg-brand-cream text-red-600 font-bold"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="block px-4 py-2 hover:bg-brand-cream hover:text-brand-gold">
                        Login
                      </Link>
                      <Link to="/signup" className="block px-4 py-2 hover:bg-brand-cream hover:text-brand-gold">
                        Sign Up
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link to="/wishlist" className="hover:text-brand-gold p-1 transition-colors relative">
              <IoHeartOutline size={21} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-gold text-brand-charcoal text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart Bag */}
            <Link to="/cart" className="hover:text-brand-gold p-1 transition-colors relative">
              <IoBagOutline size={20} />
              {totalCartQty > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-charcoal text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                  {totalCartQty}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Slide-out Search Panel (Desktop & Mobile) */}
      {searchOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-b border-brand-cream-darker py-4 shadow-soft" ref={searchRef}>
          <div className="max-w-2xl mx-auto px-4">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog for stitched/unstitched fabrics..."
                className="w-full pl-4 pr-12 py-3 border border-brand-cream-darker rounded-brand bg-brand-cream focus:border-brand-gold focus:ring-0 text-sm font-sans"
                autoFocus
              />
              <button type="submit" className="absolute right-4 text-brand-charcoal hover:text-brand-gold">
                <IoSearchOutline size={20} />
              </button>
            </form>

            {/* Suggestions Overlay */}
            {suggestions.length > 0 && (
              <div className="mt-2 bg-white border border-brand-cream-darker rounded-brand shadow-premium overflow-hidden font-sans text-xs">
                {suggestions.map((item) => (
                  <Link
                    key={item._id}
                    to={`/products/${item.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 p-3 hover:bg-brand-cream/60 transition-colors"
                  >
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-10 h-12 object-cover rounded bg-brand-cream-darker"
                    />
                    <div className="flex-1 text-left">
                      <p className="font-bold text-brand-charcoal">{item.name}</p>
                      <p className="text-brand-gold font-bold">{formatCurrency(item.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-in Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-brand-charcoal/40"
          />

          {/* Drawer Menu */}
          <div className="relative w-80 max-w-sm bg-white h-full flex flex-col justify-between py-6 px-6 shadow-premium z-10 transition-transform duration-300">
            <div>
              <div className="flex items-center justify-between border-b border-brand-cream-darker pb-4 mb-6">
                <span className="font-serif text-lg font-bold tracking-[3px] text-brand-charcoal">
                  ITTEFAQ
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-brand-charcoal hover:text-brand-gold p-1"
                >
                  <IoCloseOutline size={26} />
                </button>
              </div>

              <nav className="flex flex-col gap-6 text-sm font-bold uppercase tracking-widest text-brand-charcoal">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
                
                <div className="flex flex-col gap-2 pl-2 border-l border-brand-cream-darker">
                  <Link to="/shop?category=Women" className="text-brand-gold" onClick={() => setMobileMenuOpen(false)}>Women</Link>
                  <Link to="/shop?category=Women&type=Stitched" className="text-xs text-brand-charcoal/80 lowercase italic pl-2" onClick={() => setMobileMenuOpen(false)}>- stitched</Link>
                  <Link to="/shop?category=Women&type=Unstitched" className="text-xs text-brand-charcoal/80 lowercase italic pl-2" onClick={() => setMobileMenuOpen(false)}>- unstitched</Link>
                </div>

                <div className="flex flex-col gap-2 pl-2 border-l border-brand-cream-darker">
                  <Link to="/shop?category=Men" className="text-brand-gold" onClick={() => setMobileMenuOpen(false)}>Men</Link>
                  <Link to="/shop?category=Men&type=Unstitched" className="text-xs text-brand-charcoal/80 lowercase italic pl-2" onClick={() => setMobileMenuOpen(false)}>- unstitched</Link>
                </div>

                <Link to="/shop?category=Accessories" onClick={() => setMobileMenuOpen(false)}>Accessories</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)}>About Us</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>Contact Us</Link>
              </nav>
            </div>

            <div className="border-t border-brand-cream-darker pt-4 flex flex-col gap-3 font-sans text-xs">
              {isAuthenticated ? (
                <>
                  <p className="font-bold">Logged in as {user?.name}</p>
                  <Link to="/account/profile" className="text-brand-gold underline font-bold" onClick={() => setMobileMenuOpen(false)}>View Profile</Link>
                  <button onClick={logout} className="text-left text-red-600 font-bold mt-2">Log Out</button>
                </>
              ) : (
                <div className="flex gap-4">
                  <Link to="/login" className="flex-1 text-center py-2.5 bg-brand-charcoal text-white rounded font-bold uppercase tracking-wider" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                  <Link to="/signup" className="flex-1 text-center py-2.5 border border-brand-charcoal rounded font-bold uppercase tracking-wider" onClick={() => setMobileMenuOpen(false)}>Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
export default Navbar;
