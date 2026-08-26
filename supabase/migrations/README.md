# Migrations

Apply in filename order — each one depends on the tables/functions created
by the ones before it (this was verified locally; see `docs/DATABASE.md`).

## Recommended: Supabase CLI

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

## Alternative: SQL editor

If you don't want the CLI, open the Supabase dashboard → SQL Editor and
run each file in this folder in order, `0001_...` through `0013_...`,
pasting one at a time and confirming no errors before the next.

## After running the migrations

1. **Promote your own account to owner** — sign up once through the app
   (or Supabase Auth dashboard), then in the SQL editor:
   ```sql
   update public.profiles set role = 'owner' where id = '<your-auth-user-id>';
   ```
   There is deliberately no self-serve way to become an owner.
2. Add any additional owner accounts the same way.
3. Set `NEXT_PUBLIC_UPI_ID` in your environment — `accept_order()` expects
   the caller (the admin dashboard's server action) to pass it in.
4. Confirm the two `product-images` / `payment-proofs` Storage buckets
   exist under Storage in the dashboard (created by `0010_seed_and_storage.sql`).
