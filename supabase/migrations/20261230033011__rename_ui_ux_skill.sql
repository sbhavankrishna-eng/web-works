/*
# Rename "UI Design" skill to "UI/UX Design"

1. Overview
   The skill catalog is being updated to use the more complete name
   "UI/UX Design". This migration updates the seeded sample profiles so
   the stored skills match the frontend catalog exactly (matching compares
   skill names as strings).

2. Modified Tables
   - `profiles`: array elements equal to 'UI Design' in `teaches` or
     `learns` become 'UI/UX Design'.

3. Security
   - No policy or grant changes.

4. Notes
   - Idempotent: after this runs, no 'UI Design' elements remain, so
     re-applying changes nothing. Only seeded sample rows are affected
     in practice; user profiles with that exact skill get the same rename.
*/

UPDATE profiles
SET teaches = (SELECT jsonb_agg(replace(s, 'UI Design', 'UI/UX Design'))
               FROM jsonb_array_elements_text(teaches) AS s)
WHERE teaches::text LIKE '%"UI Design"%';

UPDATE profiles
SET learns = (SELECT jsonb_agg(replace(s, 'UI Design', 'UI/UX Design'))
              FROM jsonb_array_elements_text(learns) AS s)
WHERE learns::text LIKE '%"UI Design"%';
