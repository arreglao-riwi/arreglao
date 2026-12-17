# Supabase Storage Integration Contract & Setup — User Avatars

## 1. Canonical Database Field
* **Table & Column:** `users.avatar_url` (`TEXT`, nullable)
* **Single Source of Truth:** Both `CLIENT` and `PROFESSIONAL` accounts read and update their profile picture from `users.avatar_url` (`professional_profiles.avatar_url` was removed to avoid duplicate/inconsistent data).

## 2. Reproducible Bucket & RLS Setup (SQL)
Run the following setup in Supabase SQL Editor to provision the bucket and restrict write access:

```sql
-- Create public-read bucket (2 MB max, JPEG/PNG/WEBP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'user-avatars',
  'user-avatars',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Allow public read-only (SELECT) access for rendering avatars
DROP POLICY IF EXISTS "Public Read User Avatars" ON storage.objects;

CREATE POLICY "Public Read User Avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'user-avatars');
```

## 3. Object Key & Stable Public URL Format

* **Bucket Name:** `user-avatars`
* **Allowed MIME Types:** `image/jpeg`, `image/png`, `image/webp`
* **Max File Size:** 2 MB (`2097152` bytes)
* **Object Key Pattern:** `{user_id}/avatar.{ext}` (e.g., `550e8400-e29b-41d4-a716-446655440000/avatar.webp`)
  * Using a deterministic key per `user_id` with `upsert: true` prevents orphaned files when updating an avatar.
* **Public URL Format:**
  `https://<PROJECT_REF>.supabase.co/storage/v1/object/public/user-avatars/{user_id}/avatar.{ext}`

## 4. Allowed Operations & Ownership Enforcement

* **Supported Operations:** Upload/Overwrite (`POST` / `PUT` with `upsert: true`), Public Read (`GET`), and Delete (`DELETE`).
* **Security & Ownership:** Because Arreglao uses custom NestJS JWT authentication (independent from Supabase Auth), public write policies (`INSERT`, `UPDATE`, `DELETE`) are disabled on `user-avatars`. The NestJS backend validates JWT ownership (`req.user.id === targetUserId`) and performs uploads/deletions server-side using the Supabase `service_role` key.
