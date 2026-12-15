import { useCallback, useEffect, useState } from 'react';
import { Fish, MessageCircle, Search, User, Users } from 'lucide-react';
import type { ChatMessage, FriendRecord, FriendRequest, UserProfile } from '@/types';
import {
  acceptRequest,
  fetchCurrentUser,
  fetchFriends,
  fetchIncomingRequests,
  fetchMessages,
  findProfileById,
  rejectRequest,
  sendMessage,
  updateCurrentUserProfile,
} from '@/data/friendsData';
import FriendsScreen from '@/screens/FriendsScreen';
import MessagesScreen from '@/screens/MessagesScreen';
import MeScreen from '@/screens/MeScreen';
import RequestsScreen from '@/screens/RequestsScreen';
import SearchScreen from '@/screens/SearchScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import ChatScreen from '@/screens/ChatScreen';
import AuthScreen from '@/screens/AuthScreen';
import { supabase, isSupabaseConfigured } from '@/data/supabase';

type Tab = 'messages' | 'friends' | 'me';
type Screen = Tab | 'requests' | 'search' | 'profile' | 'chat';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'messages', label: '消息', icon: <MessageCircle className="h-5 w-5" /> },
  { id: 'friends', label: '好友', icon: <Users className="h-5 w-5" /> },
  { id: 'me', label: '我的', icon: <User className="h-5 w-5" /> },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [screen, setScreen] = useState<Screen>('friends');
  const [tab, setTab] = useState<Tab>('friends');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<FriendRecord[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyRequestIds, setBusyRequestIds] = useState<string[]>([]);
  const [activeFriendId, setActiveFriendId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setLoading(false);
      return;
    }

    // 以 Supabase 发出的 INITIAL_SESSION 为准恢复本地持久化会话。
    // 避免 getSession() 与 onAuthStateChange() 同时初始化时出现状态覆盖/竞态。
    let alive = true;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      setAuthenticated(Boolean(session));
      setAuthReady(true);
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authenticated) { setCurrentUser(null); setFriends([]); setRequests([]); setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [me, friendList, requestList] = await Promise.all([fetchCurrentUser(), fetchFriends(), fetchIncomingRequests()]);
        if (cancelled) return;
        setCurrentUser(me); setFriends(friendList); setRequests(requestList);
      } catch (error) {
        console.error('加载小鱼通讯数据失败', error);
        if (!cancelled) showToast('数据加载失败，请检查 Supabase 表权限和配置');
      } finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [authenticated]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    if (!supabase || screen !== 'chat' || !activeFriendId || !currentUser) return;
    const channel = supabase.channel(`chat-${currentUser.id}-${activeFriendId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${currentUser.id}` }, (payload) => {
        const row = payload.new as { id: string; sender_id: string; content: string; created_at: string };
        if (row.sender_id !== activeFriendId) return;
        setMessages((prev) => prev.some((item) => item.id === row.id) ? prev : [...prev, {
          id: row.id, fromMe: false, text: row.content,
          sentAt: new Date(row.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        }]);
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [screen, activeFriendId, currentUser]);

  function switchTab(next: Tab) {
    setTab(next);
    setScreen(next);
  }

  const handleUpdateProfile = useCallback(
    async (changes: { nickname?: string; bio?: string; avatar?: string }) => {
      const updated = await updateCurrentUserProfile(changes);
      setCurrentUser({ ...updated });
    },
    [],
  );

  const openProfile = useCallback(
    (userId: string) => {
      setActiveFriendId(userId);
      setScreen('profile');
    },
    []
  );

  const openChat = useCallback(
    async (friendId: string) => {
      setActiveFriendId(friendId);
      setScreen('chat');
      setMessagesLoading(true);
      try {
        setMessages(await fetchMessages(friendId));
      } finally {
        setMessagesLoading(false);
      }
    },
    []
  );

  async function handleAccept(requestId: string) {
    setBusyRequestIds((prev) => [...prev, requestId]);
    try {
      await acceptRequest(requestId);
      const [friendList, requestList] = await Promise.all([
        fetchFriends(),
        fetchIncomingRequests(),
      ]);
      setFriends(friendList);
      setRequests(requestList);
      showToast('已同意，你们现在是好友啦 🎉');
    } catch {
      showToast('处理失败，请再试一次');
    } finally {
      setBusyRequestIds((prev) => prev.filter((id) => id !== requestId));
    }
  }

  async function handleReject(requestId: string) {
    setBusyRequestIds((prev) => [...prev, requestId]);
    try {
      await rejectRequest(requestId);
      setRequests(await fetchIncomingRequests());
      showToast('已拒绝该申请');
    } catch {
      showToast('处理失败，请再试一次');
    } finally {
      setBusyRequestIds((prev) => prev.filter((id) => id !== requestId));
    }
  }

  function handleSend(text: string) {
    if (!activeFriendId) return;
    const friendId = activeFriendId;
    (async () => {
      try {
        const message = await sendMessage(friendId, text);
        setMessages((prev) => [...prev, message]);
      } catch (error) {
        console.error('发送消息失败', error);
        showToast('发送失败，请检查网络或消息权限');
      }
    })();
  }

  if (!authReady) return <div className="flex min-h-screen items-center justify-center bg-sky-100 text-sm text-sky-600">小鱼正在游来…</div>;
  if (!isSupabaseConfigured || !authenticated) return <AuthScreen />;

  const activeFriend = activeFriendId ? findProfileById(activeFriendId) : undefined;
  const activeIsFriend = activeFriendId
    ? friends.some((f) => f.profile.id === activeFriendId)
    : false;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 via-cyan-100 to-sky-100 flex items-center justify-center p-0 sm:p-6">
      <div className="relative flex h-[100dvh] w-full max-w-md flex-col overflow-hidden bg-gradient-to-b from-sky-100/60 via-cyan-50 to-sky-50 shadow-2xl shadow-sky-900/20 sm:h-[860px] sm:rounded-[2rem] sm:border sm:border-white/60">
        {/* 顶部装饰气泡 */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute -left-6 top-24 h-16 w-16 rounded-full bg-white/25 blur-sm" />
          <div className="absolute right-4 top-48 h-10 w-10 rounded-full bg-white/20" />
          <div className="absolute left-10 top-1/2 h-8 w-8 rounded-full bg-white/15" />
        </div>

        {screen === 'friends' && (
          <Header
            title="小鱼通讯"
            subtitle={currentUser ? `UID ${currentUser.accountId}` : ''}
            icon={<Fish className="h-5 w-5 text-sky-600" />}
          />
        )}
        {screen === 'messages' && (
          <Header
            title="消息"
            subtitle={currentUser ? `${friends.length} 位好友` : ''}
            icon={<MessageCircle className="h-5 w-5 text-sky-600" />}
          />
        )}

        <main className="relative flex-1 overflow-y-auto">
          {screen === 'messages' && (
            <MessagesScreen
              friends={friends}
              loading={loading}
              onOpenChat={openChat}
            />
          )}

          {screen === 'friends' && (
            <>
              <nav className="flex gap-2 px-4 pt-4">
                <TabButton active label="好友" icon={<Users className="h-3.5 w-3.5" />} />
                <TabButton
                  label="搜索"
                  icon={<Search className="h-3.5 w-3.5" />}
                  onClick={() => setScreen('search')}
                />
              </nav>
              <FriendsScreen
                friends={friends}
                requests={requests}
                loading={loading}
                onOpenProfile={openProfile}
                onOpenRequests={() => setScreen('requests')}
              />
            </>
          )}

          {screen === 'me' && currentUser && (
            <MeScreen
              profile={currentUser}
              friendCount={friends.length}
              onUpdate={handleUpdateProfile}
              onShowToast={showToast}
              onLogout={async () => { await supabase?.auth.signOut(); }}
            />
          )}

          {screen === 'requests' && (
            <RequestsScreen
              requests={requests}
              loading={loading}
              busyIds={busyRequestIds}
              onAccept={handleAccept}
              onReject={handleReject}
              onBack={() => setScreen('friends')}
            />
          )}

          {screen === 'search' && <SearchScreen onOpenProfile={openProfile} />}
          {screen === 'profile' && activeFriend && (
            <ProfileScreen
              profile={activeFriend}
              isFriend={activeIsFriend}
              onStartChat={() => openChat(activeFriend.id)}
              onBack={() => setScreen(tab)}
            />
          )}

          {screen === 'chat' && activeFriend && (
            <ChatScreen
              friend={activeFriend}
              messages={messages}
              loading={messagesLoading}
              onSend={handleSend}
              onBack={() => setScreen(tab)}
            />
          )}
        </main>

        {screen !== 'chat' && (
          <nav className="relative z-30 flex shrink-0 items-stretch justify-around border-t border-sky-100/70 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5 backdrop-blur">
            {TABS.map(({ id, label, icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => switchTab(id)}
                  className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 transition active:scale-95 ${
                    active ? 'text-sky-600' : 'text-slate-400 hover:text-sky-500'
                  }`}
                >
                  <span className={`transition-transform ${active ? '-translate-y-0.5 scale-110' : ''}`}>
                    {icon}
                  </span>
                  <span className={`text-[11px] ${active ? 'font-semibold' : ''}`}>{label}</span>
                  <span
                    className={`h-1 w-6 rounded-full transition-all ${
                      active ? 'bg-sky-500' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        )}

        {toast && (
          <div className="pointer-events-none absolute bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-800/90 px-5 py-2.5 text-sm text-white shadow-lg">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

function Header({ title, subtitle, icon }: { title: string; subtitle: string; icon: React.ReactNode }) {
  return (
    <header className="flex items-center gap-3 px-5 pt-6">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 shadow-md shadow-sky-900/5">
        {icon}
      </span>
      <div>
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        {subtitle && <p className="text-[11px] tracking-wide text-sky-700/60">{subtitle}</p>}
      </div>
    </header>
  );
}

function TabButton({
  active,
  label,
  icon,
  onClick,
}: {
  active?: boolean;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={active}
      className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
          : 'bg-white/80 text-slate-500 hover:text-sky-600 active:scale-95'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
