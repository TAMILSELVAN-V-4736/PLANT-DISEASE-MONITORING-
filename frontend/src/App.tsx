import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { AnalyzeWorkspace } from './pages/AnalyzeWorkspace';
import { ResultsPage } from './pages/ResultsPage';
import { AuthPage } from './pages/AuthPage';
import { HistoryPage } from './pages/HistoryPage';
import { LanguageProvider } from './components/LanguageProvider';
import { AuthProvider } from './components/AuthProvider';
import { AnalysisResponse } from './types';

export function App() {
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResponse | null>(null);
  const [currentImagePreview, setCurrentImagePreview] = useState<string | null>(null);

  const handleAnalysisComplete = (result: AnalysisResponse, imagePreview: string) => {
    setCurrentAnalysis(result);
    setCurrentImagePreview(imagePreview);
  };

  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#F7F9F4] text-[#17231B] selection:bg-[#DCFCE7] selection:text-[#166534]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route
                  path="/analyze"
                  element={<AnalyzeWorkspace onAnalysisComplete={handleAnalysisComplete} />}
                />
                <Route
                  path="/results"
                  element={
                    <ResultsPage
                      analysisResult={currentAnalysis}
                      imagePreviewUrl={currentImagePreview}
                    />
                  }
                />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/history" element={<HistoryPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
