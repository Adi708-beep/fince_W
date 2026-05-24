import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { RxDashboard } from 'react-icons/rx';
import { BsChatText } from 'react-icons/bs';
import { BiRupee } from 'react-icons/bi';
import { FiTarget, FiSettings, FiLogOut } from 'react-icons/fi';
import { LuUpload, LuHistory } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/images/logo2.jpeg';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [openMobile, setOpenMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const menuItems = [
    { id: 1, icon: <RxDashboard size={20} />, path: '/dashboard', label: 'Dashboard' },
    { id: 2, icon: <BsChatText size={20} />, path: '/chat', label: 'Chat' },
    { id: 3, icon: <BiRupee size={20} />, path: '/transactions', label: 'Transactions' },
    { id: 4, icon: <FiTarget size={20} />, path: '/budgets', label: 'Budgets' },
    { id: 5, icon: <LuUpload size={20} />, path: '/upload', label: 'Upload' },
    { id: 6, icon: <LuHistory size={20} />, path: '/history', label: 'History' },
    { id: 7, icon: <FiSettings size={20} />, path: '/settings', label: 'Settings' },
  ];

  // On mobile we render a compact toggle button and a slide-in panel
  if (isMobile) {
    return (
      <>
        <button
          aria-label="Open menu"
          onClick={() => setOpenMobile(true)}
          className="fixed top-4 left-4 z-50 w-11 h-11 rounded-xl bg-white shadow-md flex items-center justify-center"
        >
          <svg width="18" height="12" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect y="0" width="18" height="2" rx="1" fill="#6B7280" />
            <rect y="5" width="18" height="2" rx="1" fill="#6B7280" />
            <rect y="10" width="18" height="2" rx="1" fill="#6B7280" />
          </svg>
        </button>

        {openMobile && (
          <div className="fixed inset-0 z-40">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setOpenMobile(false)}
            />
            <aside className="w-64 h-full bg-white shadow-xl p-4 sidebar-glow overflow-y-auto">
              <div className="mb-6 flex items-center justify-between">
                <div className="w-10 h-10 flex items-center justify-center">
                  <img src={logo} alt="Fince" className="w-full h-full object-cover rounded" />
                </div>
                <button onClick={() => setOpenMobile(false)} className="p-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6L18 18M6 18L18 6" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
              <nav className="flex flex-col gap-2">
                {menuItems.map((item) => (
                  <NavLink key={item.id} to={item.path} onClick={() => setOpenMobile(false)} className="flex items-center gap-3 p-2 rounded hover:bg-slate-50">
                    <span className="text-slate-600">{item.icon}</span>
                    <span className="text-slate-800 font-medium">{item.label}</span>
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center text-purple-600 text-[10px] font-bold uppercase border border-purple-200/50">
                    {user?.fullName?.charAt(0) || 'U'}
                  </div>
                  <button onClick={logout} className="ml-auto text-slate-500 hover:text-red-500">Logout</button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </>
    );
  }

  return (
    <aside className="w-[72px] md:w-[80px] h-screen sidebar-glow flex flex-col items-center py-6 flex-shrink-0 relative z-10">
      {/* Decorative top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Brand Logo */}
      <div className="mb-10 w-11 h-11 flex items-center justify-center relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md" />
        <img src={logo} alt="Fince" className="w-full h-full object-cover rounded-xl relative z-10 shadow-sm" />
      </div>

      {/* Nav Items */}
      <nav className="flex flex-col gap-1.5 flex-1 w-full items-center px-3">
        {menuItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            title={item.label}
            className={({ isActive }) =>
              `relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 group ${isActive
                ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-purple-500/20'
                : 'text-slate-400 hover:text-purple-600 hover:bg-purple-50/80'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute -right-3 md:-right-[14px] top-1/2 -translate-y-1/2 w-[3px] h-5 bg-gradient-to-b from-blue-500 to-purple-600 rounded-l-full" />
                )}
                <span className={`transition-transform duration-200 ${isActive ? '' : 'group-hover:scale-110'}`}>
                  {item.icon}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="mt-auto flex flex-col items-center gap-3 pb-2">
        {/* User Avatar Dot */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center text-purple-600 text-[10px] font-bold uppercase border border-purple-200/50">
          {user?.fullName?.charAt(0) || 'U'}
        </div>
        <button 
          onClick={logout}
          className="w-11 h-11 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-all duration-300 cursor-pointer group"
          title="Logout"
        >
          <FiLogOut size={18} className="group-hover:scale-110 transition-transform duration-200" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
