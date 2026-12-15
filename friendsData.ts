import type { ChatMessage, FriendRecord, FriendRequest, Relationship, UserProfile } from '@/types';
import { requireSupabase } from '@/data/supabase';
type ProfileRow = { id: string; account_id: number | string; display_name: string | null; avatar_url: string | null; bio: string | null };
const cache = new Map<string, UserProfile>();
function profile(row: ProfileRow): UserProfile {
  const p = { id: row.id, accountId: String(row.account_id), nickname: row.display_name || '小鱼用户', avatar: row.avatar_url || '🐬', bio: row.bio || '' };
  cache.set(p.id, p); return p;
}
export const AVATAR_CHOICES = ['🐬','🐠','🪼','⭐','🐙','🦦','🐢','🦐','🐳','🦈','🐡','🦀'];
export async function fetchCurrentUser(): Promise<UserProfile> {
  const db = requireSupabase(); const { data: { user }, error: authError } = await db.auth.getUser();
  if (authError) throw authError; if (!user) throw new Error('请先登录');
  const { data, error } = await db.from('profiles').select('id,account_id,display_name,avatar_url,bio').eq('id', user.id).single();
  if (error) throw error; return profile(data as ProfileRow);
}
export async function updateCurrentUserProfile(changes: { nickname?: string; bio?: string; avatar?: string }): Promise<UserProfile> {
  const db = requireSupabase(); const updates: Record<string,string> = {};
  if (changes.nickname !== undefined) updates.display_name = changes.nickname;
  if (changes.bio !== undefined) updates.bio = changes.bio;
  if (changes.avatar !== undefined) updates.avatar_url = changes.avatar;
  const { data, error } = await db.from('profiles').update(updates).select('id,account_id,display_name,avatar_url,bio').single();
  if (error) throw error; return profile(data as ProfileRow);
}
async function getProfiles(ids: string[]): Promise<UserProfile[]> {
  if (!ids.length) return []; const { data, error } = await requireSupabase().from('profiles').select('id,account_id,display_name,avatar_url,bio').in('id', ids);
  if (error) throw error; return ((data || []) as ProfileRow[]).map(profile);
}
export async function fetchFriends(): Promise<FriendRecord[]> {
  const { data, error } = await requireSupabase().from('friends').select('friend_id,created_at').order('created_at',{ascending:false});
  if (error) throw error; const rows = (data || []) as {friend_id:string;created_at:string}[]; const ps = await getProfiles(rows.map(r=>r.friend_id)); const map = new Map(ps.map(p=>[p.id,p]));
  return rows.flatMap(r => { const p=map.get(r.friend_id); return p ? [{profile:p,becameFriendsAt:r.created_at}] : []; });
}
export async function fetchIncomingRequests(): Promise<FriendRequest[]> {
  const { data,error } = await requireSupabase().from('friend_requests').select('id,sender_id,message,created_at').eq('status','pending').order('created_at',{ascending:false});
  if(error) throw error; const rows=(data||[]) as {id:number;sender_id:string;message:string|null;created_at:string}[]; const ps=await getProfiles(rows.map(r=>r.sender_id)); const map=new Map(ps.map(p=>[p.id,p]));
  return rows.flatMap(r=>{const p=map.get(r.sender_id);return p?[{id:String(r.id),from:p,message:r.message||'',createdAt:r.created_at}]:[];});
}
export async function acceptRequest(requestId:string):Promise<void> { const {error}=await requireSupabase().rpc('accept_friend_request',{request_id:Number(requestId)}); if(error) throw error; }
export async function rejectRequest(requestId:string):Promise<void> { const {error}=await requireSupabase().from('friend_requests').update({status:'rejected'}).eq('id',Number(requestId)); if(error) throw error; }
export async function searchProfiles(query:string):Promise<UserProfile[]> {
  const db=requireSupabase(); const q=query.trim(); if(!q)return[]; let req=db.from('profiles').select('id,account_id,display_name,avatar_url,bio').limit(30);
  req=/^\d+$/.test(q)?req.eq('account_id',Number(q)):req.ilike('display_name',`%${q}%`);
  const {data,error}=await req; if(error)throw error; const {data:{user}}=await db.auth.getUser(); return ((data||[]) as ProfileRow[]).filter(r=>r.id!==user?.id).map(profile);
}
export async function getRelationship(userId:string):Promise<Relationship> {
  const db=requireSupabase(); const {data:{user}}=await db.auth.getUser(); if(!user)return'none'; if(user.id===userId)return'self';
  const {data:friend}=await db.from('friends').select('id').eq('friend_id',userId).maybeSingle(); if(friend)return'friend';
  const {data:out}=await db.from('friend_requests').select('id').eq('sender_id',user.id).eq('receiver_id',userId).eq('status','pending').maybeSingle(); if(out)return'outgoing';
  const {data:inc}=await db.from('friend_requests').select('id').eq('sender_id',userId).eq('receiver_id',user.id).eq('status','pending').maybeSingle(); if(inc)return'incoming'; return'none';
}
export async function sendFriendRequest(userId:string,message:string):Promise<void> { const db=requireSupabase(); const {data:{user}}=await db.auth.getUser(); if(!user)throw new Error('请先登录'); const {error}=await db.from('friend_requests').insert({sender_id:user.id,receiver_id:userId,message,status:'pending'}); if(error)throw error; }
export async function fetchMessages(friendId:string):Promise<ChatMessage[]> {
  const db=requireSupabase(); const {data:{user}}=await db.auth.getUser(); if(!user)throw new Error('请先登录');
  const {data,error}=await db.from('messages').select('id,sender_id,content,created_at').or(`and(sender_id.eq.${user.id},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${user.id})`).order('created_at',{ascending:true}).limit(500);
  if(error)throw error; return (data||[]).map((r:{id:string;sender_id:string;content:string;created_at:string})=>({id:r.id,fromMe:r.sender_id===user.id,text:r.content,sentAt:new Date(r.created_at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})}));
}
export async function sendMessage(friendId:string,text:string):Promise<ChatMessage> { const db=requireSupabase(); const {data:{user}}=await db.auth.getUser(); if(!user)throw new Error('请先登录'); const {data,error}=await db.from('messages').insert({sender_id:user.id,receiver_id:friendId,content:text}).select('id,sender_id,content,created_at').single(); if(error)throw error; return{id:data.id,fromMe:true,text:data.content,sentAt:new Date(data.created_at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})}; }
export function findProfileById(id:string):UserProfile|undefined{return cache.get(id);}
