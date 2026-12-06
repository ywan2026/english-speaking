-- ═══════════════════════════════════════════════════════════════
--  말하기 수업·평가 강의 웹앱 — Supabase 스키마
--  Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여넣고 Run
--  ⚠️ 맨 아래 '관리자 암호 설정'의 CHANGE_ME 를 꼭 바꾸세요.
-- ═══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto with schema extensions;

-- ───────── 테이블 ─────────
create table if not exists public.app_state (
  id           int primary key default 1 check (id = 1),
  slide        int not null default 0,
  pinned       text,
  board        boolean not null default false,   -- 채팅 크게 보기
  distributed  boolean not null default false,   -- 플랭스쿨 계정 배포 여부
  dist_jarana  boolean not null default false,   -- 자라나톡 계정 배포 여부
  timer_end    timestamptz,                      -- 실습 타이머 종료 시각
  updated_at   timestamptz not null default now()
);
insert into public.app_state (id) values (1) on conflict do nothing;

create table if not exists public.participants (
  id         uuid primary key,
  name       text not null check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id             bigint generated always as identity primary key,
  participant_id uuid,
  name           text not null check (char_length(name) between 1 and 30),
  body           text not null check (char_length(body) between 1 and 4000),
  is_host        boolean not null default false,
  created_at     timestamptz not null default now()
);

create table if not exists public.reactions (
  message_id     bigint not null references public.messages(id) on delete cascade,
  participant_id uuid   not null,
  created_at     timestamptz not null default now(),
  primary key (message_id, participant_id)
);


-- 계정과 관리자 암호는 anon 이 직접 읽을 수 없음 (RLS 정책 없음 = 접근 불가)

create table if not exists public.plang_accounts (
  id          bigint generated always as identity primary key,
  service     text not null default 'plang' check (service in ('plang', 'jarana')),
  login_id    text not null,
  login_pw    text not null,
  assigned_to uuid,
  assigned_at timestamptz,
  unique (service, assigned_to)
);

create table if not exists public.admin_secret (
  id      int primary key default 1 check (id = 1),
  pw_hash text not null
);

-- ───────── RLS ─────────
alter table public.app_state      enable row level security;
alter table public.participants   enable row level security;
alter table public.messages       enable row level security;
alter table public.reactions      enable row level security;
alter table public.plang_accounts enable row level security;
alter table public.admin_secret   enable row level security;

drop policy if exists "state read"        on public.app_state;
drop policy if exists "participants read" on public.participants;
drop policy if exists "participants add"  on public.participants;
drop policy if exists "messages read"     on public.messages;
drop policy if exists "messages add"      on public.messages;
drop policy if exists "reactions read"    on public.reactions;

create policy "state read"        on public.app_state    for select using (true);
create policy "participants read" on public.participants for select using (true);
create policy "participants add"  on public.participants for insert with check (true);
create policy "messages read"     on public.messages     for select using (true);
create policy "messages add"      on public.messages     for insert with check (is_host = false);
create policy "reactions read"    on public.reactions    for select using (true);

-- ───────── 함수 ─────────
create or replace function public._is_admin(p_pw text) returns boolean
language sql security definer set search_path = public, extensions stable as $$
  select exists (select 1 from admin_secret where pw_hash = extensions.crypt(p_pw, pw_hash));
$$;

create or replace function public.admin_check(p_pw text) returns boolean
language sql security definer set search_path = public, extensions stable as $$
  select public._is_admin(p_pw);
$$;

create or replace function public.admin_set_state(
  p_pw text, p_slide int default null, p_pinned text default null, p_clear_pin boolean default false,
  p_board boolean default null, p_timer_minutes int default null, p_clear_timer boolean default false
) returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  update app_state set
    slide     = coalesce(p_slide, slide),
    pinned    = case when p_clear_pin then null else coalesce(p_pinned, pinned) end,
    board     = coalesce(p_board, board),
    timer_end = case when p_clear_timer then null
                     when p_timer_minutes is not null then now() + make_interval(mins => p_timer_minutes)
                     else timer_end end,
    updated_at = now()
  where id = 1;
end $$;

create or replace function public.admin_post(p_pw text, p_name text, p_body text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  insert into messages (participant_id, name, body, is_host) values (null, p_name, p_body, true);
end $$;

create or replace function public.admin_delete_message(p_pw text, p_id bigint) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  delete from messages where id = p_id;
end $$;

create or replace function public.admin_clear_chat(p_pw text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  delete from messages where true;
end $$;


-- 공감 토글 (누가 눌렀는지는 participant_id 로 구분)
create or replace function public.toggle_reaction(p_message bigint, p_participant uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from reactions where message_id = p_message and participant_id = p_participant) then
    delete from reactions where message_id = p_message and participant_id = p_participant;
  else
    insert into reactions (message_id, participant_id) values (p_message, p_participant)
    on conflict do nothing;
  end if;
end $$;

-- 실습 계정(플랭스쿨 plang / 자라나톡 jarana)
create or replace function public._dist_on(p_service text) returns boolean
language sql security definer set search_path = public stable as $$
  select case when p_service = 'jarana' then s.dist_jarana else s.distributed end from app_state s where s.id = 1;
$$;

-- 업로드: 한 줄에 "아이디,비밀번호" 또는 엑셀에서 복사한 줄("이름<탭>아이디<탭>비밀번호<탭>능숙도")
create or replace function public.admin_upload_accounts(p_pw text, p_lines text, p_replace boolean default true, p_service text default 'plang')
returns int language plpgsql security definer set search_path = public, extensions as $$
declare n int := 0; line text; parts text[]; lid text; lpw text;
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  if p_replace then
    delete from plang_accounts where service = p_service;
    if p_service = 'jarana' then update app_state set dist_jarana = false, updated_at = now() where id = 1;
    else update app_state set distributed = false, updated_at = now() where id = 1; end if;
  end if;
  foreach line in array regexp_split_to_array(coalesce(p_lines, ''), E'\\r?\\n') loop
    line := btrim(line);
    continue when line = '' or line like '%아이디%';
    parts := regexp_split_to_array(line, E'\\s*[,\\t]\\s*');
    continue when array_length(parts, 1) < 2;
    if array_length(parts, 1) >= 3 then lid := btrim(parts[2]); lpw := btrim(parts[3]);
    else lid := btrim(parts[1]); lpw := btrim(parts[2]); end if;
    continue when lid = '' or lpw = '';
    insert into plang_accounts (service, login_id, login_pw) values (p_service, lid, lpw);
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.admin_account_stats(p_pw text, p_service text default 'plang')
returns table (total int, assigned int, distributed boolean)
language plpgsql security definer set search_path = public, extensions as $$
#variable_conflict use_column
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  return query select
    (select count(*)::int from plang_accounts a where a.service = p_service),
    (select count(*)::int from plang_accounts a where a.service = p_service and a.assigned_to is not null),
    public._dist_on(p_service);
end $$;

create or replace function public.admin_account_list(p_pw text, p_service text default 'plang')
returns table (login_id text, name text)
language plpgsql security definer set search_path = public, extensions as $$
#variable_conflict use_column
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  return query select a.login_id, p.name from plang_accounts a
    left join participants p on p.id = a.assigned_to where a.service = p_service order by a.id;
end $$;

create or replace function public.admin_distribute(p_pw text, p_on boolean default true, p_service text default 'plang') returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._is_admin(p_pw) then raise exception 'not admin'; end if;
  if not p_on then
    update plang_accounts set assigned_to = null, assigned_at = null where service = p_service;
  end if;
  if p_service = 'jarana' then update app_state set dist_jarana = p_on, updated_at = now() where id = 1;
  else update app_state set distributed = p_on, updated_at = now() where id = 1; end if;
end $$;

-- 참가자: 내 계정 받기 (배포 중이면 비어 있는 계정 하나를 무작위로 배정, 중복 없음)
create or replace function public.claim_account(p_participant uuid, p_service text default 'plang')
returns table (status text, login_id text, login_pw text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare acc plang_accounts%rowtype;
begin
  if not exists (select 1 from participants where id = p_participant) then
    return query select 'unknown'::text, null::text, null::text; return;
  end if;
  select * into acc from plang_accounts a where a.service = p_service and a.assigned_to = p_participant;
  if found then
    return query select 'ok'::text, acc.login_id, acc.login_pw; return;
  end if;
  if not public._dist_on(p_service) then
    return query select 'waiting'::text, null::text, null::text; return;
  end if;
  select * into acc from plang_accounts a where a.service = p_service and a.assigned_to is null
    order by random() limit 1 for update skip locked;
  if not found then
    return query select 'empty'::text, null::text, null::text; return;
  end if;
  update plang_accounts set assigned_to = p_participant, assigned_at = now() where id = acc.id;
  return query select 'ok'::text, acc.login_id, acc.login_pw;
end $$;

-- 권한: 함수는 anon 이 호출 가능, 내부 헬퍼는 막음
revoke all on function public._is_admin(text) from public, anon, authenticated;
grant execute on function public.admin_check(text)                                         to anon, authenticated;
grant execute on function public.admin_set_state(text,int,text,boolean,boolean,int,boolean) to anon, authenticated;
grant execute on function public.admin_post(text,text,text)                                to anon, authenticated;
grant execute on function public.admin_delete_message(text,bigint)                         to anon, authenticated;
grant execute on function public.admin_clear_chat(text)                                    to anon, authenticated;
grant execute on function public.toggle_reaction(bigint,uuid)                              to anon, authenticated;
revoke all on function public._dist_on(text) from public, anon, authenticated;
grant execute on function public.admin_upload_accounts(text,text,boolean,text)             to anon, authenticated;
grant execute on function public.admin_account_stats(text,text)                            to anon, authenticated;
grant execute on function public.admin_account_list(text,text)                             to anon, authenticated;
grant execute on function public.admin_distribute(text,boolean,text)                       to anon, authenticated;
grant execute on function public.claim_account(uuid,text)                                  to anon, authenticated;

-- ───────── 실시간(Realtime) 구독 대상 ─────────
do $$ begin
  begin alter publication supabase_realtime add table public.app_state;   exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.messages;    exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.reactions;   exception when duplicate_object then null; end;
end $$;
alter table public.reactions replica identity full;   -- 공감 취소(삭제) 이벤트에 message_id 포함

-- ───────── 관리자 암호 설정 ─────────
-- 'CHANGE_ME' 를 원하는 암호로 바꾼 뒤 실행하세요. 나중에 이 줄만 다시 실행해도 암호가 바뀝니다.
insert into public.admin_secret (id, pw_hash)
values (1, extensions.crypt('CHANGE_ME', extensions.gen_salt('bf')))
on conflict (id) do update set pw_hash = excluded.pw_hash;
