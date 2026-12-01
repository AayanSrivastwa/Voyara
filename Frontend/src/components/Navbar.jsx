import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Compass, Calendar, Wallet, Search, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout, demoLogin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Explore', path: '/explore', icon: Search },
    { label: 'Trips', path: '/trips', icon: Calendar },
    { label: 'Budget', path: '/budget', icon: Wallet },
  ];

  const handleDemoClick = async () => {
    await demoLogin();
    navigate('/explore');
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-8 py-4 pointer-events-none"
      role="banner"
    >
      {/* Left Brand Pill */}
      <Link
        to="/explore"
        aria-label="Voyara Home"
        className="pointer-events-auto glass-pill px-4 py-2 rounded-full flex items-center space-x-2 text-white hover:opacity-90 transition-opacity shadow-lg"
      >
        <Compass className="w-4 h-4 text-amber-400" aria-hidden="true" />
        <span className="font-semibold tracking-tight text-sm">Voyara</span>
      </Link>

      {/* Center Floating Pill Navigation */}
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto glass-pill px-1.5 py-1.5 rounded-full shadow-lg flex items-center space-x-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Right Auth Pills */}
      <div className="pointer-events-auto flex items-center space-x-2">
        {user ? (
          <div className="glass-pill flex items-center space-x-2 pl-3.5 pr-1.5 py-1.5 rounded-full shadow-lg">
            <span className="hidden md:inline text-xs font-medium text-zinc-200 max-w-[120px] truncate">
              {user.name}
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-400 flex items-center justify-center transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleDemoClick}
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full text-xs font-medium glass-pill text-zinc-100 hover:bg-white/10 transition-colors shadow-lg"
            >
              Demo Login
            </button>
            <Link
              to="/login"
              className="flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-medium bg-white text-zinc-950 hover:bg-zinc-200 transition-colors shadow-lg"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign In</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
