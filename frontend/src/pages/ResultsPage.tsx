import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  XCircle, 
  Calendar, 
  ShieldAlert, 
  Bot, 
  ArrowLeft, 
  Download, 
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { AnalysisResponse } from '../types';
import { AgriAssistantModal } from '../components/AgriAssistantModal';

interface ResultsPageProps {
  analysisResult: AnalysisResponse | null;
  imagePreviewUrl: string | null;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  analysisResult,
  imagePreviewUrl,
}) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [reportDate] = useState(() => new Date().toLocaleDateString());
  const isTa = language === 'ta';

  if (!analysisResult) {
    return (
      <div className="max-w-3xl mx-auto py-24 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#166534] mx-auto flex items-center justify-center">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#17231B]">No Analysis Available</h2>
        <p className="text-sm text-[#6B7A6D]">
          Please upload a plant leaf image in the analysis workspace to generate real diagnostic results.
        </p>
        <button
          onClick={() => navigate('/analyze')}
          className="px-6 py-3 rounded-xl bg-[#166534] text-white font-bold text-sm"
        >
          {t.heroCtaAnalyze}
        </button>
      </div>
    );
  }

  const {
    crop_type,
    predicted_class,
    confidence,
    model_version,
    status,
    guidance,
    cautionary_note,
    alternative_possibilities
  } = analysisResult;

  // Status badges & color schemes
  const getStatusBadge = () => {
    switch (status) {
      case 'Possible disease detected':
        return {
          label: t.statusDetected,
          color: 'bg-red-50 text-[#DC2626] border-red-200',
          icon: <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
        };
      case 'No disease detected by the model':
        return {
          label: t.statusHealthy,
          color: 'bg-[#DCFCE7] text-[#166534] border-[#22C55E]/40',
          icon: <CheckCircle2 className="w-4 h-4 text-[#166534]" />
        };
      case 'Inconclusive result':
        return {
          label: t.statusInconclusive,
          color: 'bg-amber-50 text-[#F59E0B] border-amber-200',
          icon: <HelpCircle className="w-4 h-4 text-[#F59E0B]" />
        };
      default:
        return {
          label: t.statusUnsupported,
          color: 'bg-gray-100 text-gray-700 border-gray-300',
          icon: <XCircle className="w-4 h-4 text-gray-500" />
        };
    }
  };

  const statusBadge = getStatusBadge();

  // Download PDF-like summary report
  const handleDownloadReport = () => {
    const reportText = `THULIR (துளிர்) - FIELD DIAGNOSIS SUMMARY
==========================================
Date: ${new Date().toLocaleString()}
Crop: ${crop_type}
Classification: ${predicted_class}
Confidence Score: ${(confidence * 100).toFixed(1)}%
Model Version: ${model_version}
Status: ${status}

Cautionary Notice:
${cautionary_note}

${guidance ? `
SYMPTOMS:
${guidance.symptoms}

WHAT TO DO NOW:
${guidance.what_to_do_now}

SPREAD PREVENTION:
${guidance.how_to_reduce_risk}

MANAGEMENT GUIDANCE:
${guidance.management_guidance}

VERIFIED SOURCE:
${guidance.source_name} (${guidance.verified_at})
` : ''}
==========================================
Disclaimer: Thulir (துளிர்) is a digital screening aid, not a certified agronomic lab certificate.`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Thulir_${crop_type}_${predicted_class.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Top Navigation Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <button
            onClick={() => navigate('/analyze')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534] hover:text-[#14532D] mb-1"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.btnAnalyzeAnother}
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17231B]">
            {t.resultsTitle}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#166534] hover:bg-[#14532D] text-white text-xs font-bold flex items-center gap-2 shadow-sm"
          >
            <Bot className="w-4 h-4 text-[#22C55E]" />
            <span>{t.btnAskAssistant}</span>
          </button>
          <button
            onClick={handleDownloadReport}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#17231B] hover:bg-[#F8FAFC] text-xs font-bold flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4 text-[#166534]" />
            <span>{t.btnDownloadReport}</span>
          </button>
        </div>
      </div>

      {/* ----------------- SECTION A: SUMMARY CARD ----------------- */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Uploaded Leaf Image */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl overflow-hidden bg-black/5 border border-[#E2E8F0] aspect-square max-h-[320px] flex items-center justify-center shadow-inner">
              {imagePreviewUrl ? (
                <img
                  src={imagePreviewUrl}
                  alt="Analyzed leaf specimen"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-xs text-[#94A3B8]">Image unavailable</div>
              )}
            </div>
          </div>

          {/* Diagnosis & Metrics */}
          <div className="lg:col-span-8 space-y-5">
            
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusBadge.color}`}>
                {statusBadge.icon}
                {statusBadge.label}
              </span>
              <span className="text-xs text-[#6B7A6D] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {reportDate}
              </span>
              <span className="text-xs text-[#94A3B8] font-mono">
                {model_version}
              </span>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#6B7A6D]">
                Crop Specimen: <span className="text-[#17231B]">{crop_type}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17231B] mt-1">
                {status === 'Unsupported image' ? 'Non-Plant / Invalid Subject' : predicted_class}
              </h2>
              {guidance?.scientific_name && (
                <p className="text-xs italic text-[#6B7A6D] mt-0.5 font-medium">
                  Pathogen: {guidance.scientific_name}
                </p>
              )}
            </div>

            {/* Confidence Score Bar */}
            <div className="space-y-1.5 max-w-md">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-[#17231B]">{t.confidence}</span>
                <span className="text-[#166534]">{(confidence * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    confidence >= 0.80 ? 'bg-[#22C55E]' :
                    confidence >= 0.60 ? 'bg-[#F59E0B]' : 'bg-[#DC2626]'
                  }`}
                  style={{ width: `${Math.min(confidence * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Cautionary Note */}
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
              <p className="text-xs text-[#6B7A6D] leading-relaxed">
                {cautionary_note}
              </p>
            </div>

          </div>

        </div>
      </div>

      {/* ----------------- SECTION B, C, D: GUIDANCE & ACTIONS ----------------- */}
      {guidance ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. What to do now */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-3">
              <h3 className="text-lg font-bold text-[#17231B] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]"></span>
                {t.whatNow}
              </h3>
              <p className="text-sm text-[#17231B] leading-relaxed">
                {isTa && guidance.what_to_do_now_ta ? guidance.what_to_do_now_ta : guidance.what_to_do_now}
              </p>
            </div>

            {/* 2. Spread Reduction & Cultural sanitation */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-3">
              <h3 className="text-lg font-bold text-[#17231B] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]"></span>
                {t.reduceRisk}
              </h3>
              <p className="text-sm text-[#17231B] leading-relaxed">
                {isTa && guidance.how_to_reduce_risk_ta ? guidance.how_to_reduce_risk_ta : guidance.how_to_reduce_risk}
              </p>
            </div>

            {/* 3. Evidence-Based Management */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-3">
              <h3 className="text-lg font-bold text-[#17231B] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]"></span>
                {t.mgmtGuidance}
              </h3>
              <p className="text-sm text-[#17231B] leading-relaxed">
                {isTa && guidance.management_guidance_ta ? guidance.management_guidance_ta : guidance.management_guidance}
              </p>
            </div>

            {/* 4. Prevention & Crop Rotation */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-3">
              <h3 className="text-lg font-bold text-[#17231B] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#166534]"></span>
                {t.prevention}
              </h3>
              <p className="text-sm text-[#17231B] leading-relaxed">
                {isTa && guidance.prevention_ta ? guidance.prevention_ta : guidance.prevention}
              </p>
            </div>

            {/* 5. When to contact agricultural expert */}
            <div className="bg-[#FEF2F2] rounded-3xl p-6 sm:p-8 border border-red-200 shadow-sm space-y-3">
              <h3 className="text-lg font-bold text-[#991B1B] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#DC2626]" />
                {t.whenContact}
              </h3>
              <p className="text-sm text-[#7F1D1D] leading-relaxed">
                {isTa && guidance.when_to_contact_expert_ta ? guidance.when_to_contact_expert_ta : guidance.when_to_contact_expert}
              </p>
            </div>

          </div>

          {/* Right Column: Symptoms, Causes, Alternatives & Verifications */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Symptoms & Possible Causes */}
            <div className="bg-white rounded-3xl p-6 border border-[#E2E8F0] shadow-sm space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#17231B] border-b border-[#F1F5F9] pb-3">
                Agronomic Context
              </h4>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-bold text-[#17231B] block mb-1">Observed Symptoms:</span>
                  <p className="text-[#6B7A6D] leading-relaxed">
                    {isTa && guidance.symptoms_ta ? guidance.symptoms_ta : guidance.symptoms}
                  </p>
                </div>
                {guidance.possible_causes && (
                  <div className="pt-2 border-t border-[#F1F5F9]">
                    <span className="font-bold text-[#17231B] block mb-1">Favorable Microclimate:</span>
                    <p className="text-[#6B7A6D] leading-relaxed">
                      {isTa && guidance.possible_causes_ta ? guidance.possible_causes_ta : guidance.possible_causes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Alternative Possibilities */}
            {alternative_possibilities && alternative_possibilities.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-[#E2E8F0] shadow-sm space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#17231B] border-b border-[#F1F5F9] pb-3">
                  {t.altPossibilities}
                </h4>
                <div className="space-y-2">
                  {alternative_possibilities.map((alt, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-[#17231B] font-medium">{alt.class_name}</span>
                      <span className="text-[#6B7A6D] font-mono">{(alt.confidence * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Research Source Attribution */}
            <div className="bg-[#F8FAFC] rounded-3xl p-6 border border-[#E2E8F0] shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#17231B] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#166534]" />
                {t.sourcesTitle}
              </h4>
              <p className="text-xs text-[#17231B] font-semibold">
                {guidance.source_name}
              </p>
              <div className="text-[11px] text-[#6B7A6D] space-y-1">
                <div>{t.verifiedDate}: <span className="font-medium text-[#17231B]">{guidance.verified_at}</span></div>
                <a
                  href={guidance.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#166534] hover:underline font-bold pt-1"
                >
                  <span>Official Research Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-white rounded-3xl p-8 border border-[#E2E8F0] shadow-sm text-center max-w-xl mx-auto space-y-4">
          <AlertTriangle className="w-10 h-10 text-[#F59E0B] mx-auto" />
          <h3 className="text-lg font-bold text-[#17231B]">Specialized Guidance Unavailable</h3>
          <p className="text-xs text-[#6B7A6D] leading-relaxed">
            The image was classified as inconclusive or outside the current verified crop pathology registry. 
            We recommend taking another photograph in natural sunlight or consulting your block agricultural officer.
          </p>
          <button
            onClick={() => navigate('/analyze')}
            className="px-6 py-2.5 rounded-xl bg-[#166534] text-white text-xs font-bold"
          >
            {t.btnAnalyzeAnother}
          </button>
        </div>
      )}

      {/* Conversational Assistant Modal */}
      <AgriAssistantModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        cropType={crop_type}
        predictedDisease={predicted_class}
      />

    </div>
  );
};
