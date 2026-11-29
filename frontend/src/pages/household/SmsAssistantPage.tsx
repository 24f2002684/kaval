import React, { useEffect, useState } from 'react';
import { Send, Smartphone, Radio } from 'lucide-react';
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

  const loadHistory = () => {
    api.get<{ messages: SmsMessage[] }>('/sms/history').then((r) => setMessages(r.messages)).catch(() => {});
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const sendSms = async (text: string) => {
    if (!text.trim() || sending) return;
    setSending(true);
    setInput('');
    try {
      const res = await api.post<{ userMessage: SmsMessage; systemMessage: SmsMessage }>('/sms/send', { text });
      setMessages((prev) => [...prev, res.userMessage, res.systemMessage]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-navy-900 font-bold">
            <Radio className="w-5 h-5 text-teal-deep" />
            <span>Independent SMS Channel (Simulated)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            This interface demonstrates KAVAL&apos;s basic text-message assistant for residents who do not have mobile internet access during a storm. Cellular SMS requires active cellular tower coverage and does not work if cellular service itself is down.
          </p>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>Registered Mobile: <strong className="text-navy-900">{household?.mobile || '+919840112233'}</strong></div>
            <div className="text-slate-500 mt-0.5">Shortcode: 56070-KAVAL (Prototype Demo)</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Tap a Sample SMS Query</div>
          <div className="space-y-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendSms(q)}
                disabled={sending}
                className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-teal-deep hover:bg-teal-light/30 text-xs font-medium text-navy-900 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phone SMS Simulator */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[580px] overflow-hidden">
        <div className="bg-slate-100 border-b border-slate-200 text-navy-900 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-teal-deep" />
            <div>
              <div className="text-sm font-bold">KAVAL SMS Gateway (56070)</div>
              <div className="text-[11px] text-slate-500">Plain-text cellular messaging simulation</div>
            </div>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
            SMS Active
          </span>
        </div>

        <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-slate-50">
          {messages.map((m) => (
            <div key={m._id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-teal-deep text-white rounded-br-sm shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-xs'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1">
                  {m.sender === 'user' ? 'Resident SMS' : 'KAVAL System'}
                </div>
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendSms(input);
          }}
          className="p-4 border-t border-slate-200 bg-white flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type an SMS question..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-5 py-2.5 rounded-xl bg-teal-deep hover:bg-navy-900 text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
