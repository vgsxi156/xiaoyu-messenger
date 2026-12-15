import { useState } from 'react';
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  Copy,
  Info,
  LogOut,
  Lock,
  Pencil,
  ScanLine,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { AVATAR_CHOICES } from '@/data/friendsData';
import type { UserProfile } from '@/types';

interface Props {
  profile: UserProfile;
  friendCount: number;
  onUpdate: (changes: { nickname?: string; bio?: string; avatar?: string }) => Promise<void>;
  onShowToast: (text: string) => void;
  onLogout: () => Promise<void>;
}

type Sheet = 'none' | 'avatar' | 'nickname' | 'bio' | 'qr' | 'accountInfo' | 'privacy' | 'about';

export default function MeScreen({ profile, friendCount, onUpdate, onShowToast, onLogout }: Props) {
  const [sheet, setSheet] = useState<Sheet>('none');
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  function openNickname() {
    setNickname(profile.nickname);
    setSheet('nickname');
  }

  function openBio() {
    setBio(profile.bio);
    setSheet('bio');
  }

  async function save(changes: { nickname?: string; bio?: string; avatar?: string }) {
    setSaving(true);
    try {
      await onUpdate(changes);
      setSheet('none');
      onShowToast('资料已更新 🌊');
    } finally {
      setSaving(false);
    }
  }

  function copyId() {
    navigator.clipboard?.writeText(profile.accountId).catch(() => {});
    onShowToast('账号 ID 已复制');
  }

  return (
    <div className="px-4 pb-28">
      <h2 className="mb-3 px-1 text-xs font-semibold tracking-wide text-sky-700/70">我的</h2>

      {/* 顶部资料卡：头像、昵称、8 位账号 ID */}
      <div className="rounded-3xl bg-white/95 p-6 text-center shadow-lg shadow-sky-900/5">
        <button
          onClick={() => setSheet('avatar')}
          className="group relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 via-sky-100 to-cyan-200 text-5xl shadow-inner transition active:scale-95"
          aria-label="更换头像"
        >
          {profile.avatar}
          <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-white shadow-md ring-2 ring-white">
            <Pencil className="h-3.5 w-3.5" />
          </span>
        </button>

        <div className="mt-4 flex items-center justify-center gap-1.5">
          <h3 className="text-xl font-bold text-slate-800">{profile.nickname}</h3>
          <button
            onClick={openNickname}
            className="rounded-full p-1.5 text-slate-300 transition hover:text-sky-500 active:scale-90"
            aria-label="修改昵称"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          onClick={copyId}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-1.5 text-xs tracking-wide text-sky-700 transition hover:bg-sky-100 active:scale-95"
          title="点击复制（账号 ID 不可修改）"
        >
          <BadgeCheck className="h-3.5 w-3.5 text-sky-400" />
          专属账号 ID: {profile.accountId}
          <Copy className="h-3 w-3 text-sky-400" />
        </button>

        {/* 个性签名 */}
        <button
          onClick={openBio}
          className="mt-4 block w-full rounded-2xl bg-sky-50/80 px-4 py-3 text-sm leading-relaxed text-slate-600 transition hover:bg-sky-100/80 active:scale-[0.99]"
        >
          {profile.bio || '点击填写个性签名…'}
        </button>

        <div className="mt-4 flex justify-center gap-8 text-center">
          <div>
            <p className="text-lg font-bold text-slate-700">{friendCount}</p>
            <p className="text-[11px] text-slate-400">好友</p>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-700">1</p>
            <p className="text-[11px] text-slate-400">海洋</p>
          </div>
        </div>
      </div>

      {/* 我的二维码 + 账号信息 */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          onClick={() => setSheet('qr')}
          className="rounded-2xl bg-white/95 p-4 text-left shadow-md shadow-sky-900/5 transition hover:shadow-lg active:scale-[0.98]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-cyan-100">
            <ScanLine className="h-4.5 w-4.5 text-sky-600" />
          </span>
          <p className="mt-2.5 text-sm font-semibold text-slate-700">我的二维码</p>
          <p className="mt-0.5 text-[11px] text-slate-400">扫码加我为好友</p>
        </button>
        <button
          onClick={() => setSheet('accountInfo')}
          className="rounded-2xl bg-white/95 p-4 text-left shadow-md shadow-sky-900/5 transition hover:shadow-lg active:scale-[0.98]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-100 to-sky-100">
            <BadgeCheck className="h-4.5 w-4.5 text-cyan-600" />
          </span>
          <p className="mt-2.5 text-sm font-semibold text-slate-700">我的账号信息</p>
          <p className="mt-0.5 text-[11px] text-slate-400">ID 不可修改</p>
        </button>
      </div>

      {/* 菜单 */}
      <div className="mt-4 overflow-hidden rounded-2xl bg-white/95 shadow-md shadow-sky-900/5">
        <MenuItem
          icon={<UserCog className="h-4.5 w-4.5 text-sky-500" />}
          label="编辑资料"
          hint="头像、昵称、签名"
          onClick={openNickname}
        />
        <MenuItem
          icon={<ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />}
          label="账号与安全"
          hint="账号 ID 受保护"
          onClick={() => setSheet('accountInfo')}
        />
        <MenuItem
          icon={<Bell className="h-4.5 w-4.5 text-amber-500" />}
          label="消息通知"
          hint="即将开放"
          onClick={() => onShowToast('消息通知即将开放 🛠️')}
        />
        <MenuItem
          icon={<Lock className="h-4.5 w-4.5 text-indigo-400" />}
          label="隐私设置"
          hint="即将开放"
          onClick={() => setSheet('privacy')}
        />
        <MenuItem
          icon={<Info className="h-4.5 w-4.5 text-slate-400" />}
          label="关于小鱼通讯"
          hint="v0.1 演示版"
          onClick={() => setSheet('about')}
        />
      </div>

      {/* 退出登录 */}
      <button
        onClick={() => { if (window.confirm('确定退出小鱼通讯吗？')) void onLogout(); }}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-rose-100 bg-white/95 py-3 text-sm font-medium text-rose-500 shadow-md shadow-sky-900/5 transition hover:bg-rose-50 active:scale-[0.98]"
      >
        <LogOut className="h-4 w-4" />
        退出登录
      </button>

      {sheet !== 'none' && (
        <div className="absolute inset-0 z-40 flex items-end" role="dialog">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
            onClick={() => setSheet('none')}
          />
          <div className="relative z-10 max-h-[80%] w-full animate-[slideUp_0.2s_ease-out] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-2xl">
            {sheet === 'avatar' && (
              <>
                <h4 className="mb-4 text-center text-base font-semibold text-slate-800">
                  选择新头像
                </h4>
                <div className="grid grid-cols-6 gap-3">
                  {AVATAR_CHOICES.map((emoji) => (
                    <button
                      key={emoji}
                      disabled={saving}
                      onClick={() => save({ avatar: emoji })}
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl transition active:scale-90 disabled:opacity-50 ${
                        emoji === profile.avatar
                          ? 'bg-sky-100 ring-2 ring-sky-400'
                          : 'bg-sky-50 hover:bg-sky-100'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </>
            )}

            {sheet === 'nickname' && (
              <>
                <h4 className="mb-3 text-center text-base font-semibold text-slate-800">修改昵称</h4>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={12}
                  placeholder="输入新昵称"
                  className="w-full rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-slate-700 outline-none ring-1 ring-sky-100 transition focus:ring-2 focus:ring-sky-300"
                />
                <SheetActions
                  disabled={saving || !nickname.trim()}
                  saving={saving}
                  onCancel={() => setSheet('none')}
                  onConfirm={() => save({ nickname: nickname.trim() })}
                />
                <button
                  onClick={openBio}
                  className="mt-2 w-full rounded-full py-2.5 text-sm text-sky-600 transition hover:bg-sky-50 active:scale-[0.98]"
                >
                  继续修改个性签名 →
                </button>
              </>
            )}

            {sheet === 'bio' && (
              <>
                <h4 className="mb-3 text-center text-base font-semibold text-slate-800">
                  修改个性签名
                </h4>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={60}
                  rows={3}
                  placeholder="介绍一下海底的自己…"
                  className="w-full resize-none rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-slate-700 outline-none ring-1 ring-sky-100 transition focus:ring-2 focus:ring-sky-300"
                />
                <SheetActions
                  disabled={saving || !bio.trim()}
                  saving={saving}
                  onCancel={() => setSheet('none')}
                  onConfirm={() => save({ bio: bio.trim() })}
                />
              </>
            )}

            {sheet === 'qr' && (
              <>
                <h4 className="text-center text-base font-semibold text-slate-800">我的二维码</h4>
                <p className="mt-1 text-center text-xs text-slate-400">让朋友扫一扫，添加你为好友</p>
                <div className="mx-auto mt-4 w-fit rounded-3xl bg-gradient-to-br from-sky-50 to-cyan-50 p-5 ring-1 ring-sky-100">
                  <QrPattern accountId={profile.accountId} />
                </div>
                <p className="mt-3 text-center text-xs tracking-widest text-slate-400">
                  小鱼号 {profile.accountId}
                </p>
              </>
            )}

            {sheet === 'accountInfo' && (
              <>
                <h4 className="mb-4 text-center text-base font-semibold text-slate-800">
                  我的账号信息
                </h4>
                <div className="space-y-2 text-sm">
                  <InfoRow label="昵称" value={profile.nickname} />
                  <InfoRow label="专属账号 ID" value={profile.accountId} mono />
                  <InfoRow label="个性签名" value={profile.bio || '未设置'} />
                  <InfoRow label="注册日期" value="2026 年 11 月" />
                  <InfoRow label="账号 ID" value="仅可查看和复制，不可修改" muted />
                </div>
                <button
                  onClick={copyId}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-2.5 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-[0.98]"
                >
                  <Copy className="h-4 w-4" />
                  复制账号 ID
                </button>
              </>
            )}

            {sheet === 'privacy' && (
              <>
                <h4 className="mb-4 text-center text-base font-semibold text-slate-800">隐私设置</h4>
                <div className="space-y-1 text-sm text-slate-600">
                  <div className="flex items-center justify-between rounded-xl px-3 py-2.5">
                    <span>通过账号 ID 找到我</span>
                    <span className="text-xs font-medium text-emerald-500">已开启</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl px-3 py-2.5">
                    <span>通过昵称搜索到我</span>
                    <span className="text-xs font-medium text-emerald-500">已开启</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl px-3 py-2.5">
                    <span>展示在线状态</span>
                    <span className="text-xs text-slate-300">即将开放</span>
                  </div>
                </div>
              </>
            )}

            {sheet === 'about' && (
              <>
                <h4 className="text-center text-base font-semibold text-slate-800">
                  关于小鱼通讯
                </h4>
                <div className="my-4 text-center text-5xl">🐟</div>
                <div className="space-y-2 text-sm text-slate-600">
                  <InfoRow label="版本" value="v0.1 演示版" />
                  <InfoRow label="海洋" value="太平洋珊瑚礁海域" />
                  <InfoRow label="口号" value="在海里，慢慢聊～" />
                </div>
              </>
            )}

            <button
              onClick={() => setSheet('none')}
              className="mt-4 w-full rounded-full py-2.5 text-sm text-slate-400 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon,
  label,
  hint,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-sky-50/60"
    >
      {icon}
      <span className="flex-1 text-sm font-medium text-slate-700">{label}</span>
      {hint && <span className="text-[11px] text-slate-300">{hint}</span>}
      <ChevronRight className="h-4 w-4 text-slate-300" />
    </button>
  );
}

function InfoRow({ label, value, mono, muted }: { label: string; value: string; mono?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-sky-50/60 px-3 py-2.5">
      <span className="shrink-0 text-slate-500">{label}</span>
      <span
        className={`truncate text-right ${mono ? 'font-mono tracking-wide' : ''} ${
          muted ? 'text-xs text-slate-400' : 'font-medium text-slate-700'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/* 装饰性二维码：由账号 ID 决定格子明暗，视觉上像真实二维码，但不可扫描 */
function QrPattern({ accountId }: { accountId: string }) {
  const size = 21;
  const cells: boolean[] = [];
  for (let i = 0; i < size * size; i++) {
    const x = i % size;
    const y = Math.floor(i / size);
    const seed = accountId.charCodeAt((x + y) % accountId.length) + x * 7 + y * 13;
    cells.push(seed % 3 !== 0);
  }
  const isFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

  return (
    <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
      {cells.map((on, i) => {
        const x = i % size;
        const y = Math.floor(i / size);
        const finderOn =
          (x % 7 === 0 || x % 7 === 6 || y % 7 === 0 || y % 7 === 6) &&
          !(x % 7 === 3 || x % 7 === 4 || y % 7 === 3 || y % 7 === 4) ||
          (x % 7 >= 2 && x % 7 <= 4 && y % 7 >= 2 && y % 7 <= 4);
        const filled = isFinder(x, y) ? finderOn : on;
        return (
          <div
            key={i}
            className={`h-2 w-2 ${filled ? 'bg-slate-700' : 'bg-white'}`}
          />
        );
      })}
    </div>
  );
}

function SheetActions({
  disabled,
  saving,
  onCancel,
  onConfirm,
}: {
  disabled: boolean;
  saving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="mt-3 flex gap-3">
      <button
        onClick={onCancel}
        className="flex-1 rounded-full border border-slate-200 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-50 active:scale-95"
      >
        取消
      </button>
      <button
        onClick={onConfirm}
        disabled={disabled}
        className="flex-1 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-2 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-95 disabled:opacity-50"
      >
        {saving ? '保存中…' : '保存'}
      </button>
    </div>
  );
}
