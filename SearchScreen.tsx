import { useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { getRelationship, searchProfiles, sendFriendRequest } from '@/data/friendsData';
import type { Relationship, UserProfile } from '@/types';

interface Props {
  onOpenProfile: (userId: string) => void;
}

type Phase = 'idle' | 'searching' | 'done' | 'error';

export default function SearchScreen({ onOpenProfile }: Props) {
  const [query, setQuery] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [results, setResults] = useState<UserProfile[]>([]);
  const [relations, setRelations] = useState<Record<string, Relationship>>({});
  const [messageOpenFor, setMessageOpenFor] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState('');
  const [sendingTo, setSendingTo] = useState<string | null>(null);

  async function runSearch() {
    const q = query.trim();
    if (!q) return;
    setPhase('searching');
    try {
      const found = await searchProfiles(q);
      const rels: Record<string, Relationship> = {};
      await Promise.all(
        found.map(async (p) => {
          rels[p.id] = await getRelationship(p.id);
        })
      );
      setResults(found);
      setRelations(rels);
      setPhase('done');
    } catch {
      setPhase('error');
    }
  }

  async function sendRequest(user: UserProfile) {
    setSendingTo(user.id);
    try {
      await sendFriendRequest(user.id, verifyMessage.trim() || '你好，我是海里的新朋友～');
      setRelations((prev) => ({ ...prev, [user.id]: 'outgoing' }));
      setMessageOpenFor(null);
      setVerifyMessage('');
    } finally {
      setSendingTo(null);
    }
  }

  return (
    <div className="px-4 pb-24">
      <div className="flex items-center gap-2 rounded-full bg-white/95 px-4 py-2.5 shadow-md shadow-sky-900/5">
        <Search className="h-4 w-4 shrink-0 text-sky-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && runSearch()}
          placeholder="搜索昵称或 8 位账号 ID"
          className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-300"
        />
        <button
          onClick={runSearch}
          disabled={!query.trim() || phase === 'searching'}
          className="shrink-0 rounded-full bg-sky-500 px-4 py-1.5 text-xs font-semibold text-white transition hover:brightness-105 active:scale-95 disabled:opacity-40"
        >
          {phase === 'searching' ? '搜索中' : '搜索'}
        </button>
      </div>
      <p className="mt-2 px-2 text-[11px] text-sky-700/60">
        支持完整昵称、昵称关键词或 8 位数字账号 ID
      </p>

      {phase === 'error' && (
        <p className="mt-6 text-center text-sm text-rose-400">搜索出了点问题，请再试一次</p>
      )}

      {phase === 'done' && results.length === 0 && (
        <div className="mt-10 rounded-2xl bg-white/80 py-10 text-center">
          <div className="text-4xl">🫧</div>
          <p className="mt-2 text-sm text-slate-400">没有找到「{query.trim()}」相关的用户</p>
        </div>
      )}

      <ul className="mt-4 space-y-3">
        {results.map((user) => {
          const rel = relations[user.id];
          const isOpen = messageOpenFor === user.id;
          return (
            <li key={user.id} className="rounded-2xl bg-white/95 p-4 shadow-md shadow-sky-900/5">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => rel === 'friend' && onOpenProfile(user.id)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 to-sky-100 text-2xl"
                >
                  {user.avatar}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-slate-800">
                    {user.nickname}
                  </p>
                  <p className="text-xs text-slate-400">ID: {user.accountId}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{user.bio}</p>
                </div>
                {rel === 'friend' ? (
                  <button
                    onClick={() => onOpenProfile(user.id)}
                    className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-600"
                  >
                    <Check className="h-3.5 w-3.5" />
                    已是好友
                  </button>
                ) : (
                  <button
                    onClick={() => setMessageOpenFor(isOpen ? null : user.id)}
                    className="shrink-0 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-1.5 text-xs font-semibold text-white shadow transition hover:brightness-105 active:scale-95"
                  >
                    {isOpen ? '收起' : '+ 添加好友'}
                  </button>
                )}
              </div>

              {isOpen && rel !== 'friend' && (
                <div className="mt-3">
                  <textarea
                    value={verifyMessage}
                    onChange={(e) => setVerifyMessage(e.target.value)}
                    maxLength={50}
                    rows={2}
                    placeholder="填写验证消息（选填，最多 50 字）"
                    className="w-full resize-none rounded-xl bg-sky-50 px-3 py-2 text-sm text-slate-600 outline-none ring-1 ring-sky-100 transition focus:ring-2 focus:ring-sky-300 placeholder:text-slate-300"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setMessageOpenFor(null);
                        setVerifyMessage('');
                      }}
                      className="flex items-center gap-1 rounded-full border border-slate-200 px-4 py-1.5 text-xs text-slate-500 transition hover:bg-slate-50 active:scale-95"
                    >
                      <X className="h-3.5 w-3.5" />
                      取消
                    </button>
                    <button
                      onClick={() => sendRequest(user)}
                      disabled={sendingTo === user.id}
                      className="rounded-full bg-sky-500 px-4 py-1.5 text-xs font-semibold text-white transition hover:brightness-105 active:scale-95 disabled:opacity-50"
                    >
                      {sendingTo === user.id ? '发送中…' : '发送申请'}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
