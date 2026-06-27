import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  IoSpeedometerOutline,
  IoGridOutline,
  IoReceiptOutline,
  IoPeopleOutline,
  IoTicketOutline,
  IoChatboxEllipsesOutline,
  IoStorefrontOutline,
  IoLayersOutline,
  IoStatsChartOutline,
  IoLogOutOutline,
  IoMenuOutline,
  IoCloseOutline
} from 'react-icons/io5';
import { useAuth } from '../hooks/useAuth';

export const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'Dashboard', path: '/admin', icon: <IoSpeedometerOutline size={18} />, end: true },
    { label: 'Products', path: '/admin/products', icon: <IoGridOutline size={18} /> },
    { label: 'Orders', path: '/admin/orders', icon: <IoReceiptOutline size={18} /> },
    { label: 'Customers', path: '/admin/customers', icon: <IoPeopleOutline size={18} /> },
    { label: 'Coupons', path: '/admin/coupons', icon: <IoTicketOutline size={18} /> },
    { label: 'Reviews', path: '/admin/reviews', icon: <IoChatboxEllipsesOutline size={18} /> },
    { label: 'Inventory', path: '/admin/inventory', icon: <IoLayersOutline size={18} /> },
    { label: 'Banners CMS', path: '/admin/banners', icon: <IoStorefrontOutline size={18} /> },
    { label: 'Sales Reports', path: '/admin/reports', icon: <IoStatsChartOutline size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col md:flex-row font-sans text-left">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-brand-charcoal text-white px-4 py-4 flex justify-between items-center shadow-soft">
        <span className="font-serif tracking-widest font-bold">ITTEFAQ ADMIN</span>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white">
          <IoMenuOutline size={26} />
        </button>
      </div>

      {/* Sidebar navigation */}
      <aside className={`fixed md:sticky top-0 z-30 w-64 h-screen bg-brand-charcoal text-[#CCCCCC] flex flex-col justify-between p-6 transition-all duration-300 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full md:block'
      }`}>
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <div className="flex justify-between items-center border-b border-[#3A3A3A] pb-5">
            <Link to="/admin" className="flex flex-col">
              <span className="font-serif text-lg font-bold tracking-[3px] text-white">
                ITTEFAQ
              </span>
              <span className="text-[9px] uppercase tracking-[1px] font-semibold text-brand-gold -mt-0.5">
                Admin Panel
              </span>
            </Link>
            <button onClick={() => setMobileOpen(false)} className="md:hidden text-white">
              <IoCloseOutline size={22} />
            </button>
          </div>

          {/* Links list */}
          <nav className="flex flex-col gap-1 text-xs font-bold uppercase tracking-wider">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `flex items-center gap-3.5 px-4 py-3.5 rounded-brand hover:bg-[#1E1E1E] hover:text-white transition-colors ${
                  isActive ? 'bg-[#1E1E1E] text-brand-gold border-r-4 border-brand-gold' : ''
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="border-t border-[#3A3A3A] pt-4 flex flex-col gap-4">
          <div className="text-xs">
            <p className="font-bold text-white line-clamp-1">{user?.name}</p>
            <p className="text-[10px] text-brand-gold mt-0.5">Role: Administrator</p>
          </div>

          <Link to="/" className="text-xs font-semibold hover:text-brand-gold flex items-center gap-2">
            <IoStorefrontOutline size={16} /> View Storefront
          </Link>

          <button
            onClick={handleLogout}
            className="text-xs font-bold text-red-500 hover:text-red-400 flex items-center gap-2 text-left"
          >
            <IoLogOutOutline size={18} /> Logout Session
          </button>
        </div>
      </aside>

      {/* Main content body */}
      <main className="flex-1 p-6 md:p-10 max-w-full overflow-x-hidden">
        {children}
      </main>

    </div>
  );
};

export default AdminLayout;
