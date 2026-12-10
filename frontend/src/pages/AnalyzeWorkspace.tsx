import React, { useState, useRef, useEffect } from 'react';
import { 
  UploadCloud, 
  Image as ImageIcon, 
  X, 
  RotateCcw, 
  AlertTriangle, 
  Info, 
  ArrowRight,
  ShieldAlert,
  Loader2,
  FileCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { apiService } from '../services/api';
import { AnalysisResponse } from '../types';

interface AnalyzeWorkspaceProps {
  onAnalysisComplete: (result: AnalysisResponse, imagePreview: string) => void;
}

export const AnalyzeWorkspace: React.FC<AnalyzeWorkspaceProps> = ({ onAnalysisComplete }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropType, setCropType] = useState<string>('Tomato');
  const [growthStage, setGrowthStage] = useState<string>('');
  const [symptoms, setSymptoms] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [supportedCropsList, setSupportedCropsList] = useState<string[]>(['Tomato', 'Rice', 'Chilli', 'Potato', 'Cotton']);
  
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiService.getCrops()
      .then((data) => {
        const crops = Object.keys(data.crops);
        if (crops.length > 0) {
          setSupportedCropsList(crops);
          setCropType((prev) => (crops.includes(prev) ? prev : crops[0]));
        }
      })
      .catch(() => {
        // Fallback to default
      });
  }, []);

  const handleFileSelect = (file: File) => {
    setErrorMessage(null);
    // Format validation
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Please upload a valid JPG, JPEG, PNG, or WebP plant image.');
      return;
    }
    // Size validation (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 10MB maximum limit. Please choose a smaller image.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Please select or upload a plant leaf image first.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('crop_type', cropType);
    if (growthStage) formData.append('growth_stage', growthStage);
    if (symptoms) formData.append('symptoms', symptoms);
    if (location) formData.append('location', location);

    try {
      const response = await apiService.analyzeCrop(formData);
      onAnalysisComplete(response, previewUrl || '');
      navigate('/results');
    } catch (err: any) {
      setErrorMessage(err.message || 'Analysis failed. Please check network connection and retry.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Page Heading */}
      <div className="mb-10 text-center sm:text-left space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17231B] tracking-tight">
          {t.workspaceTitle}
        </h1>
        <p className="text-base text-[#6B7A6D] max-w-2xl">
          {t.workspaceDesc}
        </p>
      </div>

      {/* Safety Notice Banner */}
      <div className="mb-8 p-4 bg-[#DCFCE7]/60 border border-[#22C55E]/40 rounded-2xl flex items-start gap-3.5">
        <ShieldAlert className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
        <p className="text-xs text-[#166534] leading-relaxed">
          {t.disclaimerBanner}
        </p>
      </div>

      {/* Error Message if present */}
      {errorMessage && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700 text-sm animate-shake">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{errorMessage}</div>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-800">
            ✕
          </button>
        </div>
      )}

      {/* Main 2-Column Layout */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Large Image Upload & Preview Panel */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-6">
          
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#17231B] flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#166534]" />
              Plant Leaf Photograph
            </h2>
            {selectedFile && (
              <span className="text-xs font-semibold text-[#166534] bg-[#DCFCE7] px-2.5 py-1 rounded-lg">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            )}
          </div>

          {/* Upload Drop Zone / Preview Container */}
          {!previewUrl ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center min-h-[360px] ${
                isDragging
                  ? 'border-[#22C55E] bg-[#DCFCE7]/30 scale-[1.01]'
                  : 'border-[#CBD5E1] bg-[#F7F9F4] hover:bg-[#F1F5F9] hover:border-[#166534]'
              }`}
            >
              <div className="w-20 h-20 rounded-3xl bg-[#DCFCE7] flex items-center justify-center text-[#166534] mb-4 shadow-sm group-hover:scale-105 transition-transform">
                <UploadCloud className="w-10 h-10" />
              </div>

              <h3 className="text-lg font-bold text-[#17231B] mb-1">
                {t.dropTitle}
              </h3>
              <p className="text-sm text-[#6B7A6D] mb-6">
                {t.dropSubtitle}
              </p>

              <button
                type="button"
                className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-[#166534] hover:bg-[#14532D] shadow-sm transition-all"
              >
                {t.chooseImage}
              </button>

              <p className="text-[11px] text-[#94A3B8] mt-4 font-medium">
                Supported formats: JPG, JPEG, PNG, WebP (Max 10MB)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-black/5 border border-[#E2E8F0] max-h-[420px] flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Plant Leaf Preview"
                  className="w-full h-auto max-h-[420px] object-contain rounded-2xl"
                />
                
                {/* Remove button */}
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-3 right-3 p-2 bg-black/70 hover:bg-black text-white rounded-full shadow-lg transition-colors cursor-pointer"
                  title={t.removeImage}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#17231B] hover:bg-[#F8FAFC] flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4 text-[#166534]" />
                  {t.replaceImage}
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="py-2.5 px-4 rounded-xl border border-red-200 text-xs font-semibold text-[#DC2626] hover:bg-red-50 flex items-center justify-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  {t.removeImage}
                </button>
              </div>
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
          />

          {/* Photo Tips Box */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-5 space-y-2.5">
            <h4 className="text-xs font-bold text-[#17231B] uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#166534]" />
              {t.photoTipsTitle}
            </h4>
            <ul className="text-xs text-[#6B7A6D] space-y-1.5 pl-5 list-disc">
              <li>{t.tip1}</li>
              <li>{t.tip2}</li>
              <li>{t.tip3}</li>
              <li>{t.tip4}</li>
            </ul>
          </div>

        </div>

        {/* RIGHT COLUMN: Crop Information Panel */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-6">
          
          <h2 className="text-lg font-bold text-[#17231B] flex items-center gap-2 border-b border-[#F1F5F9] pb-4">
            <FileCheck className="w-5 h-5 text-[#166534]" />
            Agronomic Parameters
          </h2>

          <div className="space-y-5">
            
            {/* Field: Crop Type Dropdown */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#17231B] mb-2">
                {t.fieldCrop} <span className="text-red-500">*</span>
              </label>
              <select
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 text-sm text-[#17231B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white transition-all cursor-pointer"
              >
                {supportedCropsList.map((crop) => (
                  <option key={crop} value={crop}>
                    {crop === 'Tomato' ? t.cropTomato :
                     crop === 'Rice' ? t.cropRice :
                     crop === 'Chilli' ? t.cropChilli :
                     crop === 'Potato' ? t.cropPotato :
                     crop === 'Cotton' ? t.cropCotton : crop}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#6B7A6D] mt-1.5">
                Model vision weights are currently configured for this selected crop.
              </p>
            </div>

            {/* Field: Growth Stage */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#17231B] mb-2">
                {t.fieldStage}
              </label>
              <select
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 text-sm text-[#17231B] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white transition-all cursor-pointer"
              >
                <option value="">Select growth phase (optional)</option>
                <option value="Seedling">{t.stageSeedling}</option>
                <option value="Vegetative">{t.stageVegetative}</option>
                <option value="Flowering">{t.stageFlowering}</option>
                <option value="Fruiting">{t.stageFruiting}</option>
                <option value="Maturity">{t.stageMaturity}</option>
              </select>
            </div>

            {/* Field: Visible Symptoms */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#17231B] mb-2">
                {t.fieldSymptoms}
              </label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder={t.symptomsPlaceholder}
                rows={3}
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-3.5 text-sm text-[#17231B] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white transition-all resize-none"
              />
            </div>

            {/* Field: Location / District */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#17231B] mb-2">
                {t.fieldLocation}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t.locationPlaceholder}
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 text-sm text-[#17231B] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white transition-all"
              />
            </div>

          </div>

          {/* Primary Action Button */}
          <div className="pt-4 border-t border-[#F1F5F9]">
            <button
              type="submit"
              disabled={isAnalyzing || !selectedFile}
              className="w-full py-4 px-6 rounded-2xl font-bold text-base text-white bg-[#166534] hover:bg-[#14532D] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#166534]/25 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#DCFCE7]" />
                  <span>{t.analyzing}</span>
                </>
              ) : (
                <>
                  <span>{t.btnAnalyze}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

        </div>

      </form>

    </div>
  );
};
