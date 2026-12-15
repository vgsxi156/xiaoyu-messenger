-- 小鱼通讯 Supabase 补充配置：在 Supabase -> SQL Editor 中完整执行一次。
-- 字段对应已确认的 profiles / friends / friend_requests / messages 表。
create sequence if not exists public.account_id_seq start 10000000;
select setval('public.account_id_seq', greatest(coalesce((select max(account_id) from public.profiles), 9999999), 9999999) + 1, false);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, account_id, display_name, avatar_url, bio)
  values (new.id, nextval('public.account_id_seq'), coalesce(new.raw_user_meta_data ->> 'display_name', '小鱼用户'), '🐬', '')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_xiaoyu on auth.users;
create trigger on_auth_user_created_xiaoyu after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create unique index if not exists profiles_account_id_unique on public.profiles(account_id);
create unique index if not exists friends_user_friend_unique on public.friends(user_id, friend_id);

create or replace function public.accept_friend_request(request_id integer)
returns void language plpgsql security definer set search_path = public as $$
declare
  request_row public.friend_requests%rowtype;
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then raise exception 'Not authenticated'; end if;
  select * into request_row from public.friend_requests
  where id = request_id and receiver_id = current_user_id and status = 'pending' for update;
  if not found then raise exception 'Friend request not found or already handled'; end if;
  update public.friend_requests set status = 'accepted' where id = request_id;
  insert into public.friends(user_id, friend_id)
  values (current_user_id, request_row.sender_id), (request_row.sender_id, current_user_id)
  on conflict (user_id, friend_id) do nothing;
end;
$$;
grant execute on function public.accept_friend_request(integer) to authenticated;

drop policy if exists "messages_select_conversation" on public.messages;
create policy "messages_select_conversation" on public.messages for select to authenticated
using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists "messages_insert_sender" on public.messages;
create policy "messages_insert_sender" on public.messages for insert to authenticated
with check (auth.uid() = sender_id);
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles for select to authenticated using (true);

-- 将消息表加入 Supabase Realtime（已加入时跳过）。
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
