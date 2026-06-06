'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession }                  from 'next-auth/react';
import { MessageCircle, X, Send, Loader2, Bot, User, Minimize2 } from 'lucide-react';
import { clsx } from 'clsx';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTED = [
  'How do I upload a Figma file?',
  'How do I push code to GitHub?',
  'What file types are supported?',
  'Why is my upload failing?',
];

export default function AIBot() {
  const { data: session, status } = useSession();
  const [open, setOpen]           = useState(false);
  const [messages, setMessages]   = useState<Message[]>([]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const bottomRef                 = useRef<HTMLDivElement>(null);
  const inputRef                  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: "Hi! I'm the CodeCraftr AI assistant. I can help you upload design files, understand the generated code, troubleshoot issues, or answer any questions about the app. What would you like to know?",
      }]);
    }
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text: string) => {
    const userMsg = text.trim();
    if (!userMsg || loading) return;

    const next: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res  = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      setMessages(m => [...m, {
        role:    'assistant',
        content: data.reply ?? data.error ?? 'Something went wrong.',
      }]);
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: 'Network error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  if (status === 'loading' || !session) return null;

  return (
    <>
      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[380px] flex flex-col rounded-2xl border border-zinc-700/80 bg-zinc-950 shadow-2xl shadow-black/60 animate-slide-up overflow-hidden"
          style={{ maxHeight: 'min(560px, calc(100vh - 120px))' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/80 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
                <Bot size={15} className="text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">CodeCraftr AI</div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-zinc-400">Online</span>
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors" aria-label="Close">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
            {messages.map((m, i) => (
              <div key={i} className={clsx('flex gap-2.5', m.role === 'user' && 'flex-row-reverse')}>
                <div className={clsx(
                  'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                  m.role === 'assistant' ? 'bg-violet-600' : 'bg-zinc-700'
                )}>
                  {m.role === 'assistant'
                    ? <Bot  size={13} className="text-white" />
                    : <User size={13} className="text-zinc-300" />}
                </div>
                <div className={clsx(
                  'max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed',
                  m.role === 'assistant'
                    ? 'bg-zinc-800/80 text-zinc-200 rounded-tl-sm'
                    : 'bg-violet-600 text-white rounded-tr-sm'
                )}>
                  {m.content.split('\n').map((line, j) => (
                    <span key={j}>{line}{j < m.content.split('\n').length - 1 && <br />}</span>
                  ))}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
                  <Bot size={13} className="text-white" />
                </div>
                <div className="bg-zinc-800/80 rounded-xl rounded-tl-sm px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            {/* Suggested questions (only at start) */}
            {messages.length === 1 && !loading && (
              <div className="pt-1">
                <p className="text-xs text-zinc-500 mb-2">Suggested questions:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED.map(q => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition-colors text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-zinc-800 p-3 flex-shrink-0">
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-violet-500 focus-within:border-transparent transition-all">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask me anything…"
                disabled={loading}
                className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none disabled:opacity-50"
              />
              <button
                onClick={() => send(input)}
                disabled={loading || !input.trim()}
                className="w-7 h-7 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors flex-shrink-0"
                aria-label="Send"
              >
                {loading
                  ? <Loader2 size={13} className="text-white animate-spin" />
                  : <Send     size={13} className="text-white" />}
              </button>
            </div>
            <p className="text-xs text-zinc-600 text-center mt-2">Powered by GPT-4o via OpenRouter</p>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={clsx(
          'fixed bottom-4 right-4 sm:right-6 z-50 w-13 h-13 rounded-2xl shadow-xl transition-all duration-200',
          'flex items-center justify-center gap-2',
          open
            ? 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3.5 py-2.5'
            : 'bg-violet-600 hover:bg-violet-500 px-3.5 py-2.5'
        )}
        aria-label={open ? 'Close assistant' : 'Open AI assistant'}
      >
        {open
          ? <><Minimize2 size={16} className="text-zinc-300" /><span className="text-xs text-zinc-300 font-medium">Close</span></>
          : <><Bot size={18} className="text-white" /><span className="text-xs text-white font-medium">AI Help</span></>}
      </button>
    </>
  );
}
