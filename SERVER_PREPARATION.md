# Server preparation (Machine B)

This folder prepares the JLPT N3 project for a future self-hosted Supabase deployment on Machine A.
It does not change, import, rename, or rewrite anything under `data/`.

## Included

- `supabase/migrations/202612010001_initial_platform_schema.sql`
  - `profiles`: user profile and role (`user`, `admin`, `owner`)
  - `user_progress`: per-user progress snapshots
  - `reports`: report context and immutable-at-submission question snapshot
  - `report_replies`: admin/user conversation on a report
  - `notifications`: in-app notifications
  - RLS policies and restricted column grants
  - automatic profile creation after Supabase Auth signup

## Important: not deployed yet

The migration is source code only. It has NOT been run against Machine A or any live database.
Do not expose the server publicly until the migration, authentication settings, RLS tests,
HTTPS, backups, and firewall have been checked.

## Apply later

1. Deploy Supabase Self-Hosted on Machine A.
2. Connect to its PostgreSQL database using a trusted local/admin connection.
3. Review the migration, then apply it once.
4. Create the first user through Supabase Auth.
5. Find that user's UUID in `auth.users`.
6. Promote that account manually using the database owner connection:

   ```sql
   update public.profiles
   set role = 'owner'
   where id = '<AUTH_USER_UUID>';
   ```

   Never expose the database owner password or `service_role` key in browser JavaScript.
   Do not let users select their own role during signup.

## Security model

- Anonymous users have no table access.
- Authenticated users can read/update only their own progress.
- Authenticated users can create reports for themselves and read their own reports.
- Admin/owner can inspect reports and update report status/admin notes.
- Report replies are visible to the report owner and admins; only admins can insert replies.
- Users can read their own notifications and update only read-state fields.
- Profile role cannot be changed through the normal browser client.
- `is_admin()` and `is_owner()` are `SECURITY DEFINER` helpers with an empty search path.

## Data handling

`content_snapshot` is JSONB. The frontend can later send a snapshot of the question object
(prompt, options, answer, explanation, translation, etc.) without modifying the source JSON.
For a general page report, `content_snapshot` can be null and `location`/`file_name` identify
the page context.

The database schema stores progress separately from the learning JSON files. The current
question/vocabulary JSON remains static and untouched.

## Before production

- Add automated RLS tests for user A, user B, admin, and owner.
- Confirm email verification and password-reset behavior.
- Configure SMTP only if email delivery is needed.
- Configure HTTPS and restrict Supabase Studio / database ports.
- Use a VPN or identity-aware access for SSH and private administration.
- Configure encrypted off-machine backups and test a restore.
- Set rate limits / abuse controls for report submission.
- Decide retention limits for reports and progress.
