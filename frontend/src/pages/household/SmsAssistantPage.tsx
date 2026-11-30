import React, { useEffect, useRef, useState } from 'react';
import { Send, Smartphone, Radio, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { SmsMessage } from '../../types';

const QUICK_QUESTIONS = [
  'What should I carry during evacuation?',
  'Is my house currently at risk?',
  'Where is my nearest suitable shelter?',
  'Should I evacuate now?',
  'What is happening in my locality?',
];

export const SmsAssistantPage: React.FC = () => {
  const { household } = useAuth();
  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [waitPhase, setWaitPhase] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadHistory = () => {
    api.get<{ messages: SmsMessage[] }>('/sms/history').then((r) => setMessages(r.messages)).catch(() => {});
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    if (!sending) {
      setWaitPhase(0);
      return;
    }
    const timer = window.setTimeout(() => setWaitPhase(1), 1100);
    return () => window.clearTimeout(timer);
  }, [sending]);

  const sendSms = async (text: string) => {
    const cleanText = text.trim();
    if (!cleanText || sending) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticUserMsg: SmsMessage = {
      _id: tempId,
      mobile: household?.mobile || '+919840112233',
      sender: 'user',
      text: cleanText,
      isSimulated: false,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setSending(true);
    setInput('');

    try {
      const res = await api.post<{ userMessage: SmsMessage; systemMessage: SmsMessage }>('/sms/send', { text: cleanText });
      setMessages((prev) => [
        ...prev.filter((m) => m._id !== tempId),
        res.userMessage,
        res.systemMessage,
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          _id: `err-${Date.now()}`,
          mobile: household?.mobile || '+919840112233',
          sender: 'system',
          text: 'Network delay reaching OCTUS SMS Gateway. Please try again.',
          isSimulated: false,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 animate-page-switch">
      <div className="lg:col-span-5 space-y-4">
        {/* Info card */}
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-3">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
          <div className="flex items-center gap-2 text-white font-bold">
            <Radio className="w-5 h-5 text-[#00E5D4]" />
            <span>Independent SMS Channel</span>
          </div>
          <p className="text-xs font-mono text-slate-300 leading-relaxed">
            This interface demonstrates OCTUS&apos;s basic text-message assistant for residents without mobile data access. Groq reasons over live weather, river discharge, and IDRN surroundings.
          </p>
          <div className="p-3.5 rounded-xl bg-[#060E1C] border border-sky-400/20 text-xs font-mono">
            <div>Registered Mobile: <strong className="text-white">{household?.mobile || '+919840112233'}</strong></div>
            <div className="text-sky-300 mt-1">Shortcode: 56070-OCTUS (Live AI Gateway)</div>
          </div>
        </div>

        {/* Quick Questions */}
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-3">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Tap a Sample SMS Query
          </div>
          <div className="space-y-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendSms(q)}
                disabled={sending}
                className="btn-telemetry w-full text-left px-3.5 py-2.5 rounded-xl border border-sky-400/15 bg-[#060E1C] hover:border-sky-400/40 hover:bg-[#0c1a2e] text-xs font-mono text-white transition-all cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phone SMS Simulator */}
      <div className="lg:col-span-7 telemetry-card rounded-2xl shadow-glass-md flex flex-col h-[600px] overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF]/80 to-transparent" />
        <div className="bg-[#091526] border-b border-sky-400/15 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-sm font-bold font-mono">OCTUS SMS Gateway (56070)</div>
              <div className="text-[11px] font-mono text-slate-400">
                {sending ? 'Waiting for OCTUS AI response...' : 'Plain-text cellular messaging stream'}
              </div>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${sending ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 animate-pulse'}`} />
            <span>{sending ? 'Processing...' : 'SMS Online'}</span>
          </span>
        </div>

        <div className="flex-1 p-5 overflow-y-auto space-y-3.5 bg-[#060E1C]/90">
          {messages.map((m) => (
            <div key={m._id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#0070FF] text-white rounded-br-sm shadow-[0_0_16px_rgba(0,112,255,0.35)]'
                    : 'telemetry-card border border-sky-400/20 text-slate-100 rounded-bl-sm shadow-glass-sm'
                }`}
              >
                <div className="text-[10px] font-mono uppercase tracking-wider opacity-60 mb-1">
                  {m.sender === 'user' ? 'Resident SMS' : 'OCTUS SMS Engine'}
                </div>
                <p>{m.text}</p>
              </div>
            </div>
          ))}

          {/* Waiting for response / Typing indicator */}
          {sending && (
            <div className="flex justify-start animate-fade-slide">
              <div className="max-w-[82%] rounded-2xl rounded-bl-sm px-4 py-3 telemetry-card border border-[#00E5D4]/30 bg-[#0A182E]/90 text-slate-200 shadow-glass-sm space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#00E5D4] flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>OCTUS SMS Engine &bull; Waiting for response</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                  <span>
                    {waitPhase === 0
                      ? 'Gathering surrounding weather, river & IDRN data...'
                      : 'Reasoning over your household profile...'}
                  </span>
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendSms(input);
          }}
          className="p-4 border-t border-sky-400/15 bg-[#091526] flex gap-2.5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
            placeholder={sending ? 'Waiting for OCTUS response...' : 'Type an SMS question or keyword...'}
            className="flex-1 px-4 py-2.5 rounded-xl border border-sky-400/20 text-sm font-mono focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="btn-telemetry px-5 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_14px_rgba(0,112,255,0.4)] disabled:opacity-50 cursor-pointer"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{sending ? 'Waiting...' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
