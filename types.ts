export type Relationship =
  | 'none'
  | 'self'
  | 'friend'
  | 'outgoing'
  | 'incoming';

export interface UserProfile {
  id: string; // Supabase UUID，占位演示数据先用 8 位账号 ID
  accountId: string; // 8 位数字账号 ID
  nickname: string;
  avatar: string; // 演示阶段用 emoji，接 Supabase 后换成头像 URL
  bio: string;
}

export interface FriendRecord {
  profile: UserProfile;
  becameFriendsAt: string;
}

export interface FriendRequest {
  id: string;
  from: UserProfile;
  message: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  fromMe: boolean;
  text: string;
  sentAt: string;
}
