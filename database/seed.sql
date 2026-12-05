-- Optional demo seed. Keep real copyrighted content out unless licensed.
insert into comics (slug, title, synopsis, status)
values ('demo-title', 'Demo Title', 'Placeholder record for local development.', 'ongoing')
on conflict (slug) do nothing;
