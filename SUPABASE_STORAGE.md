# Supabase: database + storage setup

## 1. API keys (fixes “Storage not configured” / mock client)

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project.
2. Go to **Settings → API**.
3. Copy **Project URL** and **anon public** key.
4. In this project root, copy `.env.example` to `.env`.
5. Set:
   - `VITE_SUPABASE_URL` = Project URL  
   - `VITE_SUPABASE_ANON_KEY` = anon public key  
6. Restart the dev server (`npm run dev`).

Without a valid `.env`, the app uses a mock client and uploads will fail.

---

## 2. Storage bucket (admin file uploads)

The uploader uses bucket name **`site-assets`** (see `FileUploader.tsx`).

1. In Supabase: **Storage → New bucket**.
2. **Name:** `site-assets`
3. Turn **Public bucket** **ON** if you use `getPublicUrl()` (this project does), so images/media URLs work in the browser.
4. Create the bucket.

### Storage policies (allow uploads with the anon key)

Your admin screen uses the **anon** key (no Supabase Auth login). The bucket needs policies so `anon` can **upload** and everyone can **read** public files.

In Supabase: **Storage → site-assets → Policies** (or **SQL Editor**) and add policies like:

```sql
-- Public read (required for public bucket URLs)
CREATE POLICY "Public read site-assets"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'site-assets');

-- Allow uploads from the website using the anon key
CREATE POLICY "Anon upload site-assets"
ON storage.objects FOR INSERT
TO anon
WITH CHECK (bucket_id = 'site-assets');
```

Optional: add `UPDATE` / `DELETE` for `anon` only if you need to replace or remove objects from the client.

---

## 3. Tables

Create the tables the app expects and allow the **anon** key to read/write (this project does not use Supabase Auth—only the public anon key).

1. Open **SQL Editor** in the Supabase dashboard.
2. Paste the full script from [`supabase/tables.sql`](./supabase/tables.sql) in this repo.
3. Click **Run**.

That script creates:

| Table | Purpose |
|--------|--------|
| `site_settings` | Keys: `hero_images`, `contact_info`, `bank_details`, `about_text` (JSON `value` + `updated_at`) |
| `ministries` | `id` (text), `name`, `description`, `image`, `icon_name`, optional `activities`, `color` |
| `leaders` | `id` (uuid), `name`, `role`, `image` |
| `events` | `id` (bigint identity), `title`, `date`, `time`, `location`, `description`, `category`, `type`, `featured` |
| `video_sermons` | `id`, `title`, `preacher`, `date`, `duration`, `topic`, `thumbnail`, `video_url`, `created_at` |
| `prayer_requests` | `name`, `email`, `request`, `is_anonymous`, `created_at` |
| `testimonies` | `name`, `email`, `testimony`, `is_approved`, `created_at` |

It also enables **RLS** on each table with permissive **`anon`** policies so the website and admin UI work with your `.env` anon key.

**Security note:** Those policies are wide open (anyone with your anon key can change data). For production, tighten policies or move admin writes to a **service role** on a backend, or use Supabase **Auth** for admins only.
