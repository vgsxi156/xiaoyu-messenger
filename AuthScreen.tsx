import { useState } from 'react';
import { Fish, Loader2, Mail, Lock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/data/supabase';

type Mode = 'login' | 'signup' | 'forgot' | 'verify' | 'newPassword';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function changeMode(next: Mode) {
    setMode(next);
    setError('');
    setNotice('');
  }

  async function submit() {
    setError('');
    setNotice('');
    if (!supabase) return;

    if (!email.trim() || !password) {
      setError('请输入邮箱和密码');
      return;
    }
    if (password.length < 6) {
      setError('密码至少需要 6 位');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const { error: e } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (e) throw e;
      } else if (mode === 'signup') {
        const { data, error: e } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: nickname.trim() || '小鱼用户' },
          },
        });
        if (e) throw e;
        if (!data.session) {
          setNotice('注册成功！请先到邮箱点击验证链接，再回来登录。');
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '操作失败，请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  async function sendCode() {
    setError('');
    setNotice('');
    if (!supabase) return;
    if (!email.trim()) {
      setError('请先输入注册邮箱');
      return;
    }

    setBusy(true);
    try {
      const { error: e } = await supabase.auth.resetPasswordForEmail(
        email.trim()
      );
      if (e) throw e;
      changeMode('verify');
      setNotice('验证码已发送，请查看邮箱。');
    } catch (e) {
      setError(e instanceof Error ? e.message : '发送失败，请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    setError('');
    setNotice('');
    if (!supabase) return;
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('请输入6位数字验证码');
      return;
    }

    setBusy(true);
    try {
      const { error: e } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp.trim(),
        type: 'recovery',
      });
      if (e) throw e;
      changeMode('newPassword');
      setNotice('验证成功，请设置新密码。');
    } catch (e) {
      setError(e instanceof Error ? e.message : '验证码错误或已过期');
    } finally {
      setBusy(false);
    }
  }

  async function updatePassword() {
    setError('');
    setNotice('');
    if (!supabase) return;

    if (newPassword.length < 6) {
      setError('新密码至少需要6位');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('两次输入的新密码不一致');
      return;
    }

    setBusy(true);
    try {
      const { error: e } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (e) throw e;

      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setOtp('');
      changeMode('login');
      setNotice('密码修改成功！请使用新密码登录。');
    } catch (e) {
      setError(e instanceof Error ? e.message : '修改密码失败，请重试');
    } finally {
      setBusy(false);
    }
  }

  const isRecovery = ['forgot', 'verify', 'newPassword'].includes(mode);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-sky-200 via-cyan-100 to-sky-100 p-5">
      <div className="w-full max-w-sm rounded-[2rem] border border-white/70 bg-white/90 p-7 shadow-2xl shadow-sky-900/10">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-sky-100 text-sky-600">
          <Fish className="h-8 w-8" />
        </div>

        <h1 className="text-center text-2xl font-bold text-slate-800">
          小鱼通讯
        </h1>
        <p className="mt-1 text-center text-sm text-slate-400">
          和朋友在海里轻松聊天
        </p>

        {!isSupabaseConfigured ? (
          <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            项目尚未配置 Supabase。请先在根目录 .env 文件填写项目 URL 和 anon public key。
          </div>
        ) : (
          <>
            {mode === 'login' || mode === 'signup' ? (
              <>
                <div className="mt-7 grid grid-cols-2 rounded-full bg-sky-50 p-1">
                  <button
                    onClick={() => changeMode('login')}
                    className={`rounded-full py-2 text-sm font-semibold ${mode === 'login' ? 'bg-white text-sky-600 shadow' : 'text-slate-400'}`}
                  >
                    登录
                  </button>
                  <button
                    onClick={() => changeMode('signup')}
                    className={`rounded-full py-2 text-sm font-semibold ${mode === 'signup' ? 'bg-white text-sky-600 shadow' : 'text-slate-400'}`}
                  >
                    注册
                  </button>
                </div>

                {mode === 'signup' && (
                  <input
                    value={nickname}
                    onChange={e => setNickname(e.target.value)}
                    placeholder="昵称（可稍后修改）"
                    maxLength={12}
                    className="mt-4 w-full rounded-xl bg-sky-50 px-4 py-3 text-sm outline-none ring-1 ring-sky-100 focus:ring-2 focus:ring-sky-300"
                  />
                )}

                <label className="mt-4 flex items-center gap-2 rounded-xl bg-sky-50 px-4 ring-1 ring-sky-100">
                  <Mail className="h-4 w-4 text-sky-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="邮箱地址"
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                </label>

                <label className="mt-3 flex items-center gap-2 rounded-xl bg-sky-50 px-4 ring-1 ring-sky-100">
                  <Lock className="h-4 w-4 text-sky-400" />
                  <input
                    type="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && submit()}
                    placeholder="密码（至少 6 位）"
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                </label>

                {mode === 'login' && (
                  <button
                    onClick={() => changeMode('forgot')}
                    className="mt-3 w-full text-right text-xs text-sky-600"
                  >
                    忘记密码？
                  </button>
                )}

                <button
                  onClick={submit}
                  disabled={busy}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 disabled:opacity-50"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {busy ? '请稍候…' : mode === 'login' ? '登录小鱼通讯' : '创建账号'}
                </button>
              </>
            ) : (
              <>
                <h2 className="mt-7 text-center text-lg font-bold text-slate-700">
                  {mode === 'forgot' && '找回密码'}
                  {mode === 'verify' && '输入邮箱验证码'}
                  {mode === 'newPassword' && '设置新密码'}
                </h2>

                {mode === 'forgot' && (
                  <>
                    <p className="mt-3 text-center text-sm text-slate-500">
                      输入注册邮箱，我们会发送6位数字验证码。
                    </p>
                    <label className="mt-5 flex items-center gap-2 rounded-xl bg-sky-50 px-4 ring-1 ring-sky-100">
                      <Mail className="h-4 w-4 text-sky-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="注册邮箱地址"
                        className="w-full bg-transparent py-3 text-sm outline-none"
                      />
                    </label>
                    <button
                      onClick={sendCode}
                      disabled={busy}
                      className="mt-6 w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-3 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busy ? '正在发送…' : '发送验证码'}
                    </button>
                  </>
                )}

                {mode === 'verify' && (
                  <>
                    <p className="mt-3 text-center text-sm text-slate-500">
                      验证码已发送到 {email}
                    </p>
                    <input
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="请输入6位数字验证码"
                      className="mt-5 w-full rounded-xl bg-sky-50 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none ring-1 ring-sky-100"
                    />
                    <button
                      onClick={verifyCode}
                      disabled={busy}
                      className="mt-6 w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-3 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busy ? '正在验证…' : '验证验证码'}
                    </button>
                    <button
                      onClick={sendCode}
                      disabled={busy}
                      className="mt-3 w-full text-sm text-sky-600"
                    >
                      重新发送验证码
                    </button>
                  </>
                )}

                {mode === 'newPassword' && (
                  <>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="输入新密码（至少6位）"
                      className="mt-5 w-full rounded-xl bg-sky-50 px-4 py-3 text-sm outline-none ring-1 ring-sky-100"
                    />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="再次输入新密码"
                      className="mt-3 w-full rounded-xl bg-sky-50 px-4 py-3 text-sm outline-none ring-1 ring-sky-100"
                    />
                    <button
                      onClick={updatePassword}
                      disabled={busy}
                      className="mt-6 w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 py-3 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busy ? '正在修改…' : '确认修改密码'}
                    </button>
                  </>
                )}

                <button
                  onClick={() => changeMode('login')}
                  className="mt-4 w-full text-sm text-slate-500"
                >
                  返回登录
                </button>
              </>
            )}

            {error && (
              <p className="mt-3 break-words text-xs text-rose-500">{error}</p>
            )}
            {notice && (
              <p className="mt-3 text-xs leading-5 text-emerald-600">{notice}</p>
            )}

            <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
              账号密码由 Supabase Auth 管理，登录状态会保存在本设备。
            </p>
          </>
        )}
      </div>
    </div>
  );
}
