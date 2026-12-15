import { useEffect, useState } from 'react';
import type { ChatMessage, FriendRecord } from '@/types';
import { fetchMessages } from '@/data/friendsData';

interface Props {
  friends: FriendRecord[];
  loading: boolean;
  onOpenChat: (friendId: string) => void;
}

interface Preview {
  last: ChatMessage | undefined;
  unread: number;
}

export default function MessagesScreen({ friends, loading, onOpenChat }: Props) {
  const [previews, setPreviews] = useState<Record<string, Preview>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        friends.map(async (f) => {
          const list = await fetchMessages(f.profile.id);
          return [f.profile.id, { last: list[list.length - 1], unread: (f.profile.id.charCodeAt(1) % 3) > 1 ? 1 : 0 }] as const;
        })
      );
      if (!cancelled) setPreviews(Object.fromEntries(entries));
    })();
    return () => {
      cancelled = true;
    };
  }, [friends]);

  return (
    <div className="px-4 pb-28">
      <h2 className="mb-3 px-1 text-xs font-semibold tracking-wide text-sky-700/70">消息</h2>
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/60" />
          ))}
        </div>
      ) : friends.length === 0 ? (
        <div className="rounded-2xl bg-white/80 py-12 text-center text-sm text-slate-400">
          还没有聊天，先去添加好友吧～
        </div>
      ) : (
        <ul className="space-y-3">
          {friends.map((friend) => {
            const preview = previews[friend.profile.id];
            return (
              <li key={friend.profile.id}>
                <button
                  onClick={() => onOpenChat(friend.profile.id)}
                  className="w-full flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 text-left shadow-md shadow-sky-900/5 transition hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 to-sky-100 text-xl">
                    {friend.profile.avatar}
                    {preview && preview.unread > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-slate-800">
                      {friend.profile.nickname}
                    </span>
                    <span className="block truncate text-xs text-slate-400">
                      {preview ? preview.last?.text ?? '暂无消息' : '…'}
                    </span>
                  </span>
                  {preview && preview.unread > 0 && (
                    <span className="shrink-0 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {preview.unread}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
