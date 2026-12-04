# Practice-JLPT backend work — Machine B

## What this package adds

- Browser Supabase client using the public anon/publishable key only.
- Email/password sign-up, sign-in, sign-out and profile lookup.
- Report submission and user's report history.
- Feedback submission and user's feedback history.
- Progress save/load repository (not yet wired into the existing quiz state).
- Admin report/feedback dashboard, status updates, admin notes and report replies.
- Second SQL migration adding `feedbacks`.
- `portal.html` and `admin.html`, linked from the existing home page.

The existing vanilla HTML/CSS/JS learning app and all files under `data/` are preserved. No question JSON is imported into Supabase.

## Local setup on Machine B

1. Open the project folder in VS Code / PowerShell.
2. Edit `src/backend/config.js` and fill in:
   - `SUPABASE_URL`: the reachable Supabase API URL (Kong/API endpoint, not Studio URL).
   - `SUPABASE_ANON_KEY`: the public anon/publishable key.
3. Never put `service_role`, secret API keys, JWT signing secrets, database passwords or SSH keys in browser code.
4. Run a local static server from the project root:

   ```powershell
   python -m http.server 8000
   ```

5. Open `http://localhost:8000`.
6. Use **Tài khoản** for sign-up/sign-in, report and feedback. Use **Admin** with an account whose profile role is `admin` or `owner`.

The API endpoint must be reachable from the browser. The previous SSH tunnel `3001 -> Machine A 127.0.0.1:3000` exposes Studio only; it is NOT the Supabase API endpoint. Do not assume `localhost:3001` can be used in `SUPABASE_URL`.

## SQL migration order

1. `supabase/migrations/202612010001_initial_platform_schema.sql`
2. `supabase/migrations/202612040001_feedback_and_indexes.sql`

Both files are preparation only. They have NOT been applied to Machine A. Before applying either migration to the real database: inspect current schema, confirm the target database, take and verify a backup, then apply in a controlled session.

The initial migration supports multiple `admin` accounts and `owner` accounts. Browser users cannot promote themselves because profile updates are restricted to the `display_name` column. Role promotion must be done through a trusted database-owner session.

## Current boundaries / not yet complete

- Existing quiz progress is not yet connected to `user_progress`; the repository module is prepared but requires a product decision on which local quiz state to persist and when.
- Password reset, email verification UX, rate limiting / abuse protection, and SMTP are not configured.
- Admin user identities currently display a short UUID because the browser cannot safely query `auth.users` directly. Add a safe profile display-name join later if needed.
- The dashboard fetches at most 200 records per category; pagination/search can be added when volume requires it.
- Question content snapshots are supported by the report API but the current form does not yet automatically attach the active question object.
- Automated database/RLS integration tests require a disposable Supabase test database. Do not run destructive tests against Machine A.
- No public domain, HTTPS, firewall or external access configuration is included.

## Suggested next verification

- Confirm the local learning app still loads all JSON and quiz flows.
- With a disposable Supabase project, test sign-up, profile trigger, user A/B isolation, multiple Admin accounts, report/feedback insert, Admin updates and notifications.
- Only after those tests, plan Machine A deployment and real database migration.

## Báo lỗi ngay tại từng câu hỏi

- Trong màn hình luyện tập, nút nhỏ **⚑ Báo lỗi câu này** xuất hiện cạnh tiến độ câu hỏi.
- Khi gửi, frontend tự đính kèm `question_id`, `grammar_id`, `grammar_name`, tên file JSON nguồn, URL trang, vị trí trong phiên luyện tập và `content_snapshot` của câu hỏi/đoạn văn.
- Nội dung gửi được lưu vào bảng `reports` với `report_type = 'question'`.
- Admin Dashboard hiển thị mã câu, cấu trúc ngữ pháp, vị trí và snapshot câu hỏi để xác định chính xác dữ liệu cần sửa.
- Người dùng cần đăng nhập mới gửi được. Nếu chưa đăng nhập, biểu mẫu sẽ hướng dẫn sang `portal.html` để đăng nhập/tạo tài khoản.
- Nút báo lỗi không sửa trực tiếp bất kỳ file JSON nào.
