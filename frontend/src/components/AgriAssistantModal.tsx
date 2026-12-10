import React, { useState } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle } from 'lucide-react';
import { apiService } from '../services/api';
import { useLanguage } from '../hooks/useLanguage';
import { AssistantResponse } from '../types';

interface AgriAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  cropType?: string;
  predictedDisease?: string;
}

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  suggestedFollowups?: string[];
  sourceReference?: string;
}

export const AgriAssistantModal: React.FC<AgriAssistantModalProps> = ({
  isOpen,
  onClose,
  cropType,
  predictedDisease,
}) => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'assistant',
      text: language === 'ta'
        ? `வணக்கம்! ${predictedDisease ? `நீங்கள் ஆய்வு செய்த "${predictedDisease}" தொடர்பான` : 'உங்கள் பயிர் தொடர்பான'} சந்தேகங்களை கேட்கலாம். உடனடி நடவடிக்கை அல்லது தடுப்பு முறைகள் பற்றி அறிய விரும்புகிறீர்களா?`
        : `Hello! I am your Thulir (துளிர்) advisory assistant. Ask me questions about ${predictedDisease ? `managing "${predictedDisease}"` : 'your crop symptoms'}, immediate biological interventions, or prevention.`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (queryText?: string) => {
    const q = (queryText || input).trim();
    if (!q || loading) return;

    const userMsg: Message = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res: AssistantResponse = await apiService.askAssistant({
        question: q,
        crop_type: cropType,
        predicted_disease: predictedDisease,
        language: language,
      });

      const assistantMsg: Message = {
        sender: 'assistant',
        text: res.answer,
        suggestedFollowups: res.suggested_followups,
        sourceReference: res.source_reference,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: language === 'ta'
            ? 'மன்னிக்கவும், தகவல் பெறுவதில் சிக்கல் ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.'
            : 'Apologies, could not retrieve advisory at this moment. Please retry.',
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-[#CBD5E1] flex flex-col h-[650px] overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#166534] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#22C55E]/30 flex items-center justify-center text-white border border-[#22C55E]/40">
              <Bot className="w-6 h-6 text-[#DCFCE7]" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white leading-tight">
                {t.assistantTitle}
              </h3>
              <p className="text-xs text-[#DCFCE7]/80">
                {predictedDisease ? `${cropType} • ${predictedDisease}` : t.tagline}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-2xl font-bold p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Message Log */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#F7F9F4]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-[#166534] text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                  <Sparkles className="w-4 h-4 text-[#22C55E]" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  m.sender === 'user'
                    ? 'bg-[#166534] text-white rounded-tr-none'
                    : 'bg-white text-[#17231B] border border-[#E2E8F0] rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line">{m.text}</div>
                {m.sourceReference && (
                  <div className="mt-2 pt-2 border-t border-[#E2E8F0] text-[11px] text-[#6B7A6D] flex items-center gap-1">
                    <span>Source: {m.sourceReference}</span>
                  </div>
                )}
                {/* Suggested follow-up prompt chips */}
                {m.suggestedFollowups && m.suggestedFollowups.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-[#E2E8F0]/60 space-y-1.5">
                    <span className="text-[11px] font-semibold text-[#6B7A6D] block">
                      {t.suggestedQ}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {m.suggestedFollowups.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleSend(q)}
                          className="text-xs bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#166534] font-medium px-2.5 py-1 rounded-lg transition-colors text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-full bg-[#22C55E] text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start items-center">
              <div className="w-8 h-8 rounded-full bg-[#166534] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#22C55E]" />
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-2xl px-4 py-3 text-xs text-[#6B7A6D] flex items-center gap-2 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#166534] animate-ping"></span>
                <span>Consulting verified agricultural knowledge base...</span>
              </div>
            </div>
          )}
        </div>

        {/* Advisory safety note */}
        <div className="px-5 py-2 bg-[#F1F5F9] border-t border-[#E2E8F0] text-[11px] text-[#6B7A6D] flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
          <span>Responses are calibrated against official ICAR & TNAU extension guidelines.</span>
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-[#E2E8F0] flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t.assistantPlaceholder}
            className="flex-1 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 text-sm text-[#17231B] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white transition-all"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="bg-[#166534] hover:bg-[#14532D] disabled:opacity-50 text-white px-5 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-sm transition-all"
          >
            <span>{t.send}</span>
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
