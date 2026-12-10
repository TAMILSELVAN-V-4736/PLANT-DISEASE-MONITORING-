import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Trash2, Calendar, Sprout, AlertCircle } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import { DiagnosisHistoryItem } from '../types';

export const HistoryPage: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<DiagnosisHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    let cancelled = false;
    const loadHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiService.getDiagnoses();
        if (!cancelled) {
          setItems(data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load diagnosis history');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, navigate]);

  const handleDelete = async (id: number) => {
    if (!window.confirm(t.confirmDelete)) return;
    try {
      await apiService.deleteDiagnosis(id);
      setItems(items.filter((item) => item.id !== id));
    } catch {
      alert('Failed to delete diagnosis record');
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#17231B] flex items-center gap-2.5">
            <History className="w-8 h-8 text-[#166534]" />
            {t.historyTitle}
          </h1>
          <p className="text-sm text-[#6B7A6D] mt-1">
            {t.historyDesc}
          </p>
        </div>
        <button
          onClick={() => navigate('/analyze')}
          className="px-5 py-2.5 rounded-xl bg-[#166534] text-white text-xs font-bold flex items-center gap-2 shadow-sm"
        >
          <Sprout className="w-4 h-4" />
          <span>{t.btnAnalyzeAnother}</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-xs text-[#6B7A6D]">
          Loading field diagnosis history...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E2E8F0] space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#166534] mx-auto flex items-center justify-center">
            <Sprout className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#17231B]">{t.emptyHistory}</h3>
          <button
            onClick={() => navigate('/analyze')}
            className="px-6 py-3 rounded-xl bg-[#166534] text-white font-bold text-xs"
          >
            {t.heroCtaAnalyze}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-6 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#166534] bg-[#DCFCE7] px-2.5 py-1 rounded-full">
                    {item.crop_type}
                  </span>
                  <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#17231B]">
                    {item.predicted_class}
                  </h3>
                  <div className="text-xs text-[#6B7A6D] mt-0.5">
                    Pattern Match: <span className="font-semibold text-[#17231B]">{(item.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#6B7A6D] space-y-1 bg-[#F8FAFC] p-3 rounded-xl border border-[#F1F5F9]">
                  <div>Status: <span className="font-medium text-[#17231B]">{item.status}</span></div>
                  {item.growth_stage && <div>Stage: <span className="font-medium text-[#17231B]">{item.growth_stage}</span></div>}
                  {item.location && <div>District: <span className="font-medium text-[#17231B]">{item.location}</span></div>}
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] flex justify-end">
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 text-[#94A3B8] hover:text-[#DC2626] rounded-lg hover:bg-red-50 transition-colors"
                  title={t.btnDelete}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
