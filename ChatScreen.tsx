import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import type { ChatMessage, UserProfile } from '@/types';

interface Props {
  friend: UserProfile;
  messages: ChatMessage[];
  loading: boolean;
  onSend: (text: string) => void;
  onBack: () => void;
}

export default function ChatScreen({ friend, messages, loading, onSend, onBack }: Props) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  function submit() {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-sky-100/60 bg-white/80 px-4 py-3 backdrop-blur">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-slate-500 transition hover:text-sky-600 active:scale-95"
          aria-label="返回"
        >
          ‹
        </button>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 to-sky-100 text-xl">
          {friend.avatar}
        </span>
        <div>
          <p className="text-[15px] font-semibold text-slate-800">{friend.nickname}</p>
          <p className="text-[11px] text-slate-400">ID: {friend.accountId}</p>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-10 w-2/3 animate-pulse rounded-2xl bg-white/60" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="mt-16 text-center text-sm text-slate-400">
            <div className="text-4xl">💬</div>
            <p className="mt-2">打个招呼吧～</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.fromMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                  message.fromMe
                    ? 'rounded-br-md bg-gradient-to-br from-sky-500 to-cyan-500 text-white'
                    : 'rounded-bl-md bg-white/95 text-slate-700'
                }`}
              >
                {message.text}
                <span
                  className={`mt-1 block text-right text-[10px] ${
                    message.fromMe ? 'text-sky-100/80' : 'text-slate-300'
                  }`}
                >
                  {message.sentAt}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 border-t border-sky-100/60 bg-white/90 px-4 py-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="说点什么…"
          className="w-full rounded-full bg-sky-50 px-4 py-2.5 text-sm text-slate-700 outline-none ring-1 ring-sky-100 transition focus:ring-2 focus:ring-sky-300"
        />
        <button
          onClick={submit}
          disabled={!draft.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow transition hover:brightness-105 active:scale-95 disabled:opacity-40"
          aria-label="发送"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
