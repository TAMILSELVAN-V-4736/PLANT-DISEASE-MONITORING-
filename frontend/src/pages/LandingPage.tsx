import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sprout, 
  ShieldCheck, 
  Camera, 
  Cpu, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  Smartphone, 
  Languages, 
  Database
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export const LandingPage: React.FC = () => {
  const { t } = useLanguage();

  const crops = [
    { name: t.cropTomato, key: 'Tomato', icon: '🍅', status: t.statusSupported, desc: 'Early Blight, Late Blight, Healthy' },
    { name: t.cropRice, key: 'Rice', icon: '🌾', status: t.statusSupported, desc: 'Bacterial Leaf Blight, Blast, Healthy' },
    { name: t.cropChilli, key: 'Chilli', icon: '🌶️', status: t.statusSupported, desc: 'Leaf Curl Virus, Anthracnose, Healthy' },
    { name: t.cropPotato, key: 'Potato', icon: '🥔', status: t.statusSupported, desc: 'Early Blight, Late Blight, Healthy' },
    { name: t.cropCotton, key: 'Cotton', icon: '🌱', status: t.statusSupported, desc: 'Bacterial Blight (Black Arm), Healthy' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* ----------------- SECTION B: HERO ----------------- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#DCFCE7]/30 via-[#F7F9F4] to-[#F7F9F4] pt-12 pb-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DCFCE7] border border-[#22C55E]/40 text-[#166534] text-xs font-bold tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse"></span>
                {t.heroBadge}
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#17231B] tracking-tight leading-[1.15]">
                {t.heroHeading}
              </h1>

              {/* Supporting Text */}
              <p className="text-lg sm:text-xl text-[#6B7A6D] max-w-2xl leading-relaxed">
                {t.heroSubheading}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  to="/analyze"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-2xl font-bold text-base text-white bg-[#166534] hover:bg-[#14532D] shadow-lg shadow-[#166534]/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Camera className="w-5 h-5 mr-2.5" />
                  {t.heroCtaAnalyze}
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-2xl font-bold text-base text-[#17231B] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] hover:border-[#94A3B8] shadow-sm hover:shadow transition-all duration-200"
                >
                  {t.heroCtaHowItWorks}
                </a>
              </div>

              {/* 3 Trust Indicators */}
              <div className="pt-6 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#17231B]">
                    {t.trustPhoto}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#17231B]">
                    {t.trustGuidance}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#17231B]">
                    {t.trustLanguages}
                  </span>
                </div>
              </div>

            </div>

            {/* Right Column: Visual Farmer & Demonstration Overlay Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                {/* Farmer inspection photo placeholder using realistic curated SVG/illustration */}
                <div className="h-80 sm:h-96 w-full bg-gradient-to-br from-[#166534]/90 via-[#22C55E]/60 to-[#14532D] relative flex items-center justify-center p-6 text-white overflow-hidden">
                  <div className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "20px 20px" }}></div>
                  <div className="relative z-10 text-center space-y-3">
                    <div className="w-20 h-20 mx-auto rounded-3xl bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center shadow-lg">
                      <Sprout className="w-12 h-12 text-[#DCFCE7]" />
                    </div>
                    <p className="text-sm font-semibold tracking-wide text-[#DCFCE7] uppercase">
                      Indian Field Inspection
                    </p>
                    <p className="text-xs text-white/80 max-w-xs mx-auto">
                      AI leaf lesion classification fine-tuned on ICAR benchmark crop pathologies.
                    </p>
                  </div>
                </div>

                {/* Demonstration Overlay Card (clearly labeled as DEMO) */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-[#E2E8F0] shadow-xl">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#E2E8F0]">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F59E0B]/20 text-[#B45309] border border-[#F59E0B]/30">
                      {t.demoLabel}
                    </span>
                    <span className="text-[11px] text-[#6B7A6D] font-medium">
                      MobileNetV3 Screening
                    </span>
                  </div>
                  
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-[#6B7A6D]">Inspected Sample:</div>
                      <div className="text-base font-bold text-[#17231B] flex items-center gap-1.5">
                        <span>🍅</span> {t.demoCrop}
                      </div>
                      <div className="text-xs font-semibold text-[#DC2626] mt-0.5">
                        {t.demoResult}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-xs font-bold text-[#166534] bg-[#DCFCE7] px-2 py-1 rounded-lg">
                        {t.demoConfidence}
                      </span>
                      <span className="block text-[10px] text-[#6B7A6D] mt-1">Non-diagnostic demo</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ----------------- SECTION C: HOW IT WORKS ----------------- */}
      <section id="how-it-works" className="py-20 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17231B]">
              {t.howTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#6B7A6D]">
              {t.howSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Step 1 */}
            <div className="bg-[#F7F9F4] rounded-3xl p-8 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow relative group">
              <div className="w-14 h-14 rounded-2xl bg-[#166534] text-white flex items-center justify-center font-black text-xl mb-6 shadow-md shadow-[#166534]/20 group-hover:scale-110 transition-transform">
                <Camera className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#17231B] mb-3">
                {t.step1Title}
              </h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">
                {t.step1Desc}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#F7F9F4] rounded-3xl p-8 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow relative group">
              <div className="w-14 h-14 rounded-2xl bg-[#22C55E] text-white flex items-center justify-center font-black text-xl mb-6 shadow-md shadow-[#22C55E]/20 group-hover:scale-110 transition-transform">
                <Cpu className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#17231B] mb-3">
                {t.step2Title}
              </h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">
                {t.step2Desc}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#F7F9F4] rounded-3xl p-8 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow relative group">
              <div className="w-14 h-14 rounded-2xl bg-[#166534] text-white flex items-center justify-center font-black text-xl mb-6 shadow-md shadow-[#166534]/20 group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#17231B] mb-3">
                {t.step3Title}
              </h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">
                {t.step3Desc}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ----------------- SECTION D: SUPPORTED CROPS ----------------- */}
      <section id="supported-crops" className="py-20 bg-[#F7F9F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17231B]">
              {t.cropsTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#6B7A6D]">
              {t.cropsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {crops.map((crop) => (
              <div
                key={crop.key}
                className="bg-white rounded-3xl p-6 border border-[#E2E8F0] shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col justify-between group hover:-translate-y-1"
              >
                <div>
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                    {crop.icon}
                  </div>
                  <h3 className="text-lg font-bold text-[#17231B] mb-1">
                    {crop.name}
                  </h3>
                  <div className="text-xs text-[#6B7A6D] mb-4">
                    {crop.desc}
                  </div>
                </div>
                <div className="pt-4 border-t border-[#F1F5F9]">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#166534] bg-[#DCFCE7] px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span>
                    {crop.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ----------------- SECTION E: FEATURES ----------------- */}
      <section className="py-20 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17231B]">
              {t.featTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#6B7A6D]">
              Built for reliability, agronomic rigor, and ease of use in the field.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            <div className="p-6 rounded-3xl border border-[#E2E8F0] bg-[#F7F9F4] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#17231B]">{t.feat1Title}</h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">{t.feat1Desc}</p>
            </div>

            <div className="p-6 rounded-3xl border border-[#E2E8F0] bg-[#F7F9F4] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#17231B]">{t.feat2Title}</h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">{t.feat2Desc}</p>
            </div>

            <div className="p-6 rounded-3xl border border-[#E2E8F0] bg-[#F7F9F4] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center">
                <Languages className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#17231B]">{t.feat3Title}</h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">{t.feat3Desc}</p>
            </div>

            <div className="p-6 rounded-3xl border border-[#E2E8F0] bg-[#F7F9F4] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#17231B]">{t.feat4Title}</h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">{t.feat4Desc}</p>
            </div>

            <div className="p-6 rounded-3xl border border-[#E2E8F0] bg-[#DCFCE7] space-y-3 border-[#22C55E]/40">
              <div className="w-12 h-12 rounded-2xl bg-[#166534] text-white flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#17231B]">{t.feat5Title}</h3>
              <p className="text-sm text-[#166534] leading-relaxed">{t.feat5Desc}</p>
            </div>

            <div className="p-6 rounded-3xl border border-[#E2E8F0] bg-[#F7F9F4] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#17231B]">{t.feat6Title}</h3>
              <p className="text-sm text-[#6B7A6D] leading-relaxed">{t.feat6Desc}</p>
            </div>

          </div>

          {/* Action Callout */}
          <div className="mt-16 bg-gradient-to-r from-[#166534] to-[#14532D] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Better Crop Decisions Start Here
              </h3>
              <p className="text-sm text-[#DCFCE7]/90 max-w-xl">
                Upload a plant leaf photo now to inspect for bacterial, viral, or fungal damage before it spreads.
              </p>
            </div>
            <Link
              to="/analyze"
              className="inline-flex items-center justify-center px-8 py-4 rounded-2xl font-bold text-base text-[#166534] bg-white hover:bg-[#F7F9F4] shadow-lg transition-all shrink-0 hover:scale-105"
            >
              <span>{t.navDetectDisease}</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>

        </div>
      </section>

    </div>
  );
};
