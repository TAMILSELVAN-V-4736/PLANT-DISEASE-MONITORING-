import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sprout, Globe, Menu, X, History, LogOut } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { t, language, toggleLanguage } = useLanguage();
  const { isAuthenticated, logout, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#166534] to-[#22C55E] flex items-center justify-center text-white shadow-md shadow-[#166534]/20 group-hover:scale-105 transition-transform duration-200">
              <Sprout className="w-7 h-7" />
            </div>
            <div>
              <span className="font-extrabold text-2xl tracking-tight text-[#17231B] block leading-none">
                Thulir <span className="text-[#22C55E] text-lg font-semibold">(துளிர்)</span>
              </span>
              <span className="text-xs font-medium text-[#6B7A6D] hidden sm:block">
                {t.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-6">
            <Link
              to="/"
              className={`text-sm font-semibold transition-colors px-3 py-2 rounded-lg ${
                isActive('/') ? 'text-[#166534] bg-[#DCFCE7]/60' : 'text-[#17231B] hover:text-[#166534] hover:bg-[#F7F9F4]'
              }`}
            >
              {t.navHome}
            </Link>
            <a
              href="/#how-it-works"
              className="text-sm font-semibold text-[#17231B] hover:text-[#166534] px-3 py-2 rounded-lg hover:bg-[#F7F9F4] transition-colors"
            >
              {t.navHowItWorks}
            </a>
            <a
              href="/#supported-crops"
              className="text-sm font-semibold text-[#17231B] hover:text-[#166534] px-3 py-2 rounded-lg hover:bg-[#F7F9F4] transition-colors"
            >
              {t.navSupportedCrops}
            </a>
            {isAuthenticated && (
              <Link
                to="/history"
                className={`text-sm font-semibold transition-colors px-3 py-2 rounded-lg flex items-center gap-1.5 ${
                  isActive('/history') ? 'text-[#166534] bg-[#DCFCE7]/60' : 'text-[#17231B] hover:text-[#166534] hover:bg-[#F7F9F4]'
                }`}
              >
                <History className="w-4 h-4" />
                {t.navHistory}
              </Link>
            )}
          </nav>

          {/* Right Action Items */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Language Toggle Button */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#17231B] hover:bg-[#F7F9F4] hover:border-[#CBD5E1] transition-all cursor-pointer"
              title="Toggle English / தமிழ்"
            >
              <Globe className="w-4 h-4 text-[#166534]" />
              <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>

            {/* Auth / Profile State */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-[#6B7A6D] max-w-[120px] truncate font-medium">
                  {user?.email}
                </span>
                <button
                  onClick={logout}
                  className="p-2 text-[#6B7A6D] hover:text-[#DC2626] rounded-lg hover:bg-red-55 transition-colors"
                  title={t.navSignOut}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="text-sm font-semibold text-[#17231B] hover:text-[#166534] px-3 py-2 rounded-lg hover:bg-[#F7F9F4] transition-colors"
              >
                {t.navSignIn}
              </Link>
            )}

            {/* Detect Disease CTA */}
            <Link
              to="/analyze"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl font-semibold text-sm text-white bg-[#166534] hover:bg-[#14532D] shadow-sm hover:shadow-md transition-all duration-150 transform hover:-translate-y-0.5"
            >
              {t.navDetectDisease}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-bold text-[#166534]"
            >
              {language === 'en' ? 'தமிழ்' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#17231B] hover:bg-[#F7F9F4]"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-[#17231B] hover:bg-[#F7F9F4]"
          >
            {t.navHome}
          </Link>
          <a
            href="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-[#17231B] hover:bg-[#F7F9F4]"
          >
            {t.navHowItWorks}
          </a>
          <a
            href="/#supported-crops"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-[#17231B] hover:bg-[#F7F9F4]"
          >
            {t.navSupportedCrops}
          </a>
          {isAuthenticated && (
            <Link
              to="/history"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-[#17231B] hover:bg-[#F7F9F4]"
            >
              {t.navHistory}
            </Link>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] flex flex-col space-y-2">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm font-semibold text-[#DC2626] rounded-lg hover:bg-red-50"
              >
                {t.navSignOut} ({user?.email})
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#17231B]"
              >
                {t.navSignIn}
              </Link>
            )}

            <Link
              to="/analyze"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-center py-3 rounded-xl bg-[#166534] text-white font-semibold text-sm"
            >
              {t.navDetectDisease}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
