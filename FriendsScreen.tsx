import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import type { FriendRecord, FriendRequest } from '@/types';

interface Props {
  friends: FriendRecord[];
  requests: FriendRequest[];
  loading: boolean;
  onOpenProfile: (friendId: string) => void;
  onOpenRequests: () => void;
}

export default function FriendsScreen({
  friends,
  requests,
  loading,
  onOpenProfile,
  onOpenRequests,
}: Props) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (requests.length === 0) return;
    const timer = setInterval(() => setPulse((v) => !v), 900);
    return () => clearInterval(timer);
  }, [requests.length]);

  return (
    <div className="px-4 pb-24">
      <button
        onClick={onOpenRequests}
        className="w-full mb-4 flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-4 shadow-md shadow-sky-900/5 transition hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.99]"
      >
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-cyan-100">
          <Users className="h-5 w-5 text-sky-600" />
          {requests.length > 0 && (
            <span
              className={`absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white transition-transform ${
                pulse ? 'scale-125' : 'scale-100'
              }`}
            >
              {requests.length}
            </span>
          )}
        </span>
        <span className="flex-1 text-left">
          <span className="block text-[15px] font-semibold text-slate-800">好友申请</span>
          <span className="block text-xs text-slate-400">
            {requests.length > 0 ? `${requests.length} 条申请等你处理` : '暂无新的申请'}
          </span>
        </span>
        <span className="text-slate-300">›</span>
      </button>

      <h2 className="mb-2 px-1 text-xs font-semibold tracking-wide text-sky-700/70">
        我的好友 · {friends.length}
      </h2>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/60" />
          ))}
        </div>
      ) : friends.length === 0 ? (
        <div className="rounded-2xl bg-white/80 py-10 text-center text-sm text-slate-400">
          还没有好友，快去搜索添加吧～
        </div>
      ) : (
        <ul className="space-y-3">
          {friends.map((friend) => (
            <li key={friend.profile.id}>
              <button
                onClick={() => onOpenProfile(friend.profile.id)}
                className="w-full flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 text-left shadow-md shadow-sky-900/5 transition hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.99]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 to-sky-100 text-xl">
                  {friend.profile.avatar}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-slate-800">
                    {friend.profile.nickname}
                  </span>
                  <span className="block truncate text-xs text-slate-400">
                    ID: {friend.profile.accountId}
                  </span>
                </span>
                <span className="text-slate-300">›</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
