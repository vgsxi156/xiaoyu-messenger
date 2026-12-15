import type { FriendRequest } from '@/types';

interface Props {
  requests: FriendRequest[];
  loading: boolean;
  busyIds: string[];
  onAccept: (requestId: string) => void;
  onReject: (requestId: string) => void;
  onBack: () => void;
}

export default function RequestsScreen({
  requests,
  loading,
  busyIds,
  onAccept,
  onReject,
  onBack,
}: Props) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 px-4 pb-3 pt-4">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow transition hover:text-sky-600 active:scale-95"
          aria-label="返回"
        >
          ‹
        </button>
        <h1 className="text-lg font-bold text-slate-800">好友申请</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-white/60" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="mt-16 rounded-2xl bg-white/80 py-12 text-center">
            <div className="text-4xl">🐚</div>
            <p className="mt-3 text-sm text-slate-400">暂时没有好友申请</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {requests.map((request) => {
              const busy = busyIds.includes(request.id);
              return (
                <li
                  key={request.id}
                  className="rounded-2xl bg-white/95 p-4 shadow-md shadow-sky-900/5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 to-sky-100 text-2xl">
                      {request.from.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-slate-800">
                        {request.from.nickname}
                      </p>
                      <p className="text-xs text-slate-400">ID: {request.from.accountId}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-300">
                      {request.createdAt}
                    </span>
                  </div>

                  <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-sm leading-relaxed text-slate-600">
                    {request.message}
                  </p>

                  <div className="mt-3 flex gap-3">
                    <button
                      disabled={busy}
                      onClick={() => onReject(request.id)}
                      className="flex-1 rounded-full border border-slate-200 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-50 active:scale-95 disabled:opacity-50"
                    >
                      拒绝
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => onAccept(request.id)}
                      className="flex-1 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-2 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-95 disabled:opacity-50"
                    >
                      {busy ? '处理中…' : '同意'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
