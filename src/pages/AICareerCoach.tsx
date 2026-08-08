import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, User, Copy, RotateCcw, Plus, Trash2, Check } from 'lucide-react';
import { apiFetch } from '../services/api';

export const AICareerCoach: React.FC = () => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    'How can I become a Data Scientist?',
    'Why is my resume ATS score low?',
    'What skills should I learn next?',
    'Create a 3-month learning plan for PyTorch.',
    'Improve my resume summary for ML Engineer roles.'
  ];

  const fetchConversations = async () => {
    try {
      const data = await apiFetch('/coach/conversations');
      setConversations(data || []);
      if (data && data.length > 0 && !activeConvId) {
        setActiveConvId(data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMessages = async (convId: number) => {
    try {
      const data = await apiFetch(`/coach/conversations/${convId}`);
      setMessages(data.messages || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConvId) {
      fetchMessages(activeConvId);
    }
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = textToSend || inputPrompt;
    if (!prompt.trim() || !activeConvId || sending) return;

    const userMessageObj = { id: Date.now(), sender: 'user', content: prompt };
    setMessages(prev => [...prev, userMessageObj]);
    if (!textToSend) setInputPrompt('');
    setSending(true);

    try {
      const res = await apiFetch('/coach/messages', {
        method: 'POST',
        body: JSON.stringify({ conversation_id: activeConvId, content: prompt }),
      });
      setMessages(prev => [...prev, res]);
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  const handleCreateNewConv = async () => {
    try {
      const res = await apiFetch('/coach/conversations', {
        method: 'POST',
        body: JSON.stringify({ title: 'New Career Strategy Session' }),
      });
      await fetchConversations();
      setActiveConvId(res.id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteConv = async (convId: number) => {
    try {
      await apiFetch(`/coach/conversations/${convId}`, { method: 'DELETE' });
      const updated = conversations.filter(c => c.id !== convId);
      setConversations(updated);
      if (updated.length > 0) setActiveConvId(updated[0].id);
      else setActiveConvId(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopy = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-6">
      {/* Conversations Sidebar */}
      <div className="w-64 hidden sm:flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-sm shrink-0">
        <button
          onClick={handleCreateNewConv}
          className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Conversation
        </button>

        <div className="flex-1 overflow-y-auto space-y-1">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => setActiveConvId(c.id)}
              className={`p-3 rounded-xl cursor-pointer text-xs font-medium flex items-center justify-between transition-colors group ${
                activeConvId === c.id
                  ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-bold border border-brand-200 dark:border-brand-800'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{c.title}</span>
              <button
                onClick={(e) => { e.stopPropagation(); handleDeleteConv(c.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Panel */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-w-0">
        {/* Chat Topbar Header */}
        <div className="p-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">AI Career Coach Assistant</h3>
              <p className="text-[11px] text-slate-400">Context-Aware Candidate Guidance</p>
            </div>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                  m.sender === 'user'
                    ? 'bg-brand-600 text-white'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-4 rounded-2xl max-w-[80%] space-y-2 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-brand-600 text-white rounded-tr-none'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>

                {m.sender === 'assistant' && (
                  <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400 border-t border-slate-200/40 dark:border-slate-700/40">
                    <button onClick={() => handleCopy(m.id, m.content)} className="hover:text-slate-600 flex items-center gap-1">
                      {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      {copiedId === m.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span>AI Coach is evaluating your career profile...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Prompts */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Suggested:</span>
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:border-brand-500 whitespace-nowrap transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              placeholder="Ask AI Coach anything about your resume, skills, or career path..."
              className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || sending}
              className="p-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold disabled:opacity-50 shadow-md transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
