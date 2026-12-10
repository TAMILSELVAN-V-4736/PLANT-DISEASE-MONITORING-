import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ShieldAlert, ExternalLink } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#17231B] text-[#F7F9F4] pt-16 pb-12 border-t border-[#2A3B2F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Agricultural Safety Disclaimer Notice */}
        <div className="bg-[#1E3024] border border-[#2D4534] rounded-2xl p-5 mb-12 flex items-start gap-4 shadow-inner">
          <ShieldAlert className="w-6 h-6 text-[#F59E0B] shrink-0 mt-0.5" />
          <div className="text-xs text-[#CBD5E1] leading-relaxed">
            <span className="font-bold text-[#F59E0B] uppercase tracking-wider block mb-1">
              Official Safety Guidance
            </span>
            {t.footerDisclaimer}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#2A3B2F]">
          
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#22C55E] flex items-center justify-center text-white">
                <Sprout className="w-6 h-6" />
              </div>
              <span className="font-extrabold text-xl text-white">
                Thulir <span className="text-[#22C55E]">(துளிர்)</span>
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {t.heroSubheading}
            </p>
            <div className="text-xs text-[#6B7A6D] pt-2">
              Model: <span className="text-[#22C55E] font-mono">MobileNetV3-Plant-v1.0</span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-[#94A3B8]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">{t.navHome}</Link>
              </li>
              <li>
                <Link to="/analyze" className="hover:text-white transition-colors">{t.navDetectDisease}</Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition-colors">{t.navHowItWorks}</a>
              </li>
              <li>
                <a href="/#supported-crops" className="hover:text-white transition-colors">{t.navSupportedCrops}</a>
              </li>
            </ul>
          </div>

          {/* Research & Extension Partners */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Knowledge Partners
            </h4>
            <ul className="space-y-2.5 text-xs text-[#94A3B8]">
              <li className="flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[#22C55E]" />
                <a href="https://agritech.tnau.ac.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  TNAU Agritech Portal
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[#22C55E]" />
                <a href="https://icar.org.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  ICAR Research Guidelines
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[#22C55E]" />
                <a href="https://cpri.icar.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  CPRI Potato Institute
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[#22C55E]" />
                <a href="https://cicr.icar.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  CICR Cotton Advisory
                </a>
              </li>
            </ul>
          </div>

          {/* Contact / Transparency */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Security & Policy
            </h4>
            <ul className="space-y-2.5 text-xs text-[#94A3B8]">
              <li>
                <span className="hover:text-white cursor-pointer">{t.footerPrivacy}</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer">{t.footerTerms}</span>
              </li>
              <li className="pt-2 text-xs text-[#94A3B8] leading-tight">
                No user crop photos are sold or shared with third-party advertising networks.
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7A6D] gap-4">
          <div>
            © {CURRENT_YEAR} Thulir (துளிர்). {t.footerRights}
          </div>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center gap-1 text-[#22C55E]">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse"></span>
              API Health: Online
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
