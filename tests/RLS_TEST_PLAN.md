# RLS test plan (run only on a disposable Supabase database)

Create two ordinary users (A/B) and two Admin users (Admin 1/Admin 2). Promote roles only from a trusted SQL session. Run the checks through authenticated browser clients, not the service-role key.

| Scenario | Expected result |
|---|---|
| User A reads own profile | Allowed |
| User A reads User B profile | Denied / no row |
| User A updates own display_name | Allowed |
| User A updates own role | Denied by column grant |
| User A inserts report with own user_id | Allowed |
| User A inserts report with User B user_id | Denied |
| User A reads User B report | Denied / no row |
| Admin 1 reads and updates any report | Allowed |
| Admin 2 reads and updates any report | Allowed |
| User A inserts own feedback | Allowed |
| User A reads User B feedback | Denied / no row |
| Both Admin accounts read/update feedback | Allowed |
| User A reads own report replies | Allowed |
| User A inserts an Admin reply | Denied |
| Admin replies to a report | Allowed |
| Admin creates notification for report owner | Allowed |
| User A reads / marks own notifications read | Allowed |
| User A reads or updates User B notifications | Denied |

Also verify that anonymous clients cannot read or write private tables. Record actual SQL/API results before calling the policy set production-ready.
