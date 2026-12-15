import { MessageCircle, Sparkles } from 'lucide-react';
import type { UserProfile } from '@/types';

interface Props {
  profile: UserProfile;
  isFriend: boolean;
  onStartChat: () => void;
  onBack: () => void;
}

export default function ProfileScreen({ profile, isFriend, onStartChat, onBack }: Props) {
  return (
    <div className="flex h-full flex-col px-4 pb-24 pt-4">
      <button
        onClick={onBack}
        className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow transition hover:text-sky-600 active:scale-95"
        aria-label="返回"
      >
        ‹
      </button>

      <div className="rounded-3xl bg-white/95 p-6 text-center shadow-lg shadow-sky-900/5">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 via-sky-100 to-cyan-200 text-5xl shadow-inner">
          {profile.avatar}
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-800">{profile.nickname}</h2>
        <p className="mt-1 text-xs tracking-wide text-slate-400">账号 ID: {profile.accountId}</p>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-1.5 text-sm text-slate-600">
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          {profile.bio}
        </div>

        {isFriend ? (
          <button
            onClick={onStartChat}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-105 active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" />
            发消息
          </button>
        ) : (
          <p className="mt-6 rounded-full bg-slate-100 py-3 text-sm text-slate-400">
            还不是好友，先通过搜索添加吧
          </p>
        )}
      </div>

      <div className="mt-4 rounded-2xl bg-white/80 p-4 text-xs leading-relaxed text-slate-400">
        🌊 在小鱼通讯里，每位居民都有自己的 8 位账号 ID，就像海洋里的专属气泡编号。
      </div>
    </div>
  );
}
