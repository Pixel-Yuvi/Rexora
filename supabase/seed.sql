-- ==============================================================================
-- REXORA DETERMINISTIC SEED DATA
-- File: supabase/seed.sql
-- Description: Deterministic initial seed data for local development & testing.
-- ==============================================================================

-- 1. SEED PROFILES (Users matching demo accounts)
INSERT INTO public.profiles (id, email, full_name, avatar_url, timezone, preferred_theme)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'yuvraj@rexora.io', 'Yuvraj Verma', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80', 'Asia/Kolkata', 'dark'),
  ('22222222-2222-2222-2222-222222222222', 'elena@rexora.io', 'Elena Rostova', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80', 'Europe/London', 'dark'),
  ('33333333-3333-3333-3333-333333333333', 'marcus@rexora.io', 'Marcus Vance', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80', 'America/New_York', 'dark'),
  ('44444444-4444-4444-4444-444444444444', 'priya@rexora.io', 'Priya Patel', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80', 'Asia/Kolkata', 'light')
ON CONFLICT (id) DO NOTHING;

-- 2. SEED WORKSPACES
INSERT INTO public.workspaces (id, name, slug, owner_id, plan, max_accounts, max_members)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Acuity Media Agency', 'acuity-media', '11111111-1111-1111-1111-111111111111', 'agency', 25, 20),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Lumina Brand Studio', 'lumina-brand', '22222222-2222-2222-2222-222222222222', 'pro', 10, 5)
ON CONFLICT (id) DO NOTHING;

-- 3. SEED WORKSPACE SETTINGS
INSERT INTO public.workspace_settings (workspace_id, timezone, approval_workflow_enabled, notification_preferences)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Asia/Kolkata', TRUE, '{"email": true, "in_app": true, "push": false, "approval_alerts": true}'::jsonb),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'America/New_York', TRUE, '{"email": true, "in_app": true, "push": true, "approval_alerts": true}'::jsonb)
ON CONFLICT (workspace_id) DO NOTHING;

-- 4. SEED WORKSPACE MEMBERS (Roles: owner, admin, editor, analyst, viewer)
INSERT INTO public.workspace_members (workspace_id, user_id, role)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'admin'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'editor'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 'viewer'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner')
ON CONFLICT (workspace_id, user_id) DO NOTHING;

-- 5. SEED SOCIAL ACCOUNTS
INSERT INTO public.social_accounts (id, workspace_id, platform, account_name, platform_account_id, avatar_url, account_type, status)
VALUES 
  ('sa111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'youtube', 'Rexora Official YT', 'UC_rexora_yt_01', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80', 'channel', 'active'),
  ('sa222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'instagram', '@rexora.hq', 'IG_rexora_hq_02', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80', 'business', 'active'),
  ('sa333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'facebook', 'Rexora Platform', 'FB_rexora_page_03', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80', 'page', 'active')
ON CONFLICT (id) DO NOTHING;

-- 6. SEED POSTS
INSERT INTO public.posts (id, workspace_id, author_id, title, content, status, scheduled_at, target_platforms)
VALUES 
  ('p1111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Q4 Product Launch Announcement', 'Introducing Rexora v2.0: The sovereign social command deck built for high-tempo agencies. Full cross-platform analytics and approval workflows.', 'PUBLISHED', now() - interval '2 days', ARRAY['youtube', 'instagram']),
  ('p2222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'Weekly Engineering Digest #42', 'Zero-latency UI and Emil Kowalski motion curves in React 19. Dive into how we achieved 60fps animations across all viewports.', 'SCHEDULED', now() + interval '1 day', ARRAY['youtube']),
  ('p3333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'Holiday Campaign Teaser Reel', 'Behind the scenes at Lumina Studio. Production is in full swing for the Winter Drop.', 'PENDING_APPROVAL', NULL, ARRAY['instagram', 'facebook']),
  ('p4444444-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Draft Campaign Concept', 'Exploring raw video storytelling formats for Creator Tier accounts.', 'DRAFT', NULL, ARRAY['youtube'])
ON CONFLICT (id) DO NOTHING;

-- 7. SEED POST TARGETS
INSERT INTO public.post_targets (post_id, social_account_id, platform, status)
VALUES 
  ('p1111111-1111-1111-1111-111111111111', 'sa111111-1111-1111-1111-111111111111', 'youtube', 'PUBLISHED'),
  ('p1111111-1111-1111-1111-111111111111', 'sa222222-2222-2222-2222-222222222222', 'instagram', 'PUBLISHED'),
  ('p2222222-2222-2222-2222-222222222222', 'sa111111-1111-1111-1111-111111111111', 'youtube', 'PENDING')
ON CONFLICT (post_id, social_account_id) DO NOTHING;

-- 8. SEED ANALYTICS SNAPSHOTS
INSERT INTO public.analytics_snapshots (workspace_id, period_type, period_start, period_end, total_reach, total_impressions, total_engagements, avg_engagement_rate, audience_growth, platform_breakdown)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'daily', now() - interval '1 day', now(), 84300, 142500, 12800, 4.90, 480, '{"youtube": {"views": 42000, "subs": 220}, "instagram": {"reach": 31000, "likes": 7800}, "facebook": {"reach": 11300, "shares": 650}}'::jsonb)
ON CONFLICT (workspace_id, period_type, period_start) DO NOTHING;
