-- A story can link to its video on Facebook (reels with licensed music can't be embedded,
-- so the site shows a "Watch the video on Facebook" link instead of hosting the file).
alter table public.albums
  add column if not exists video_url text not null default ''
  check (video_url = '' or video_url ~ '^https://((www|m|web)\.)?facebook\.com/[^\s]+$' or video_url ~ '^https://fb\.watch/[^\s]+$');
