/*
# Add skill preferences to profiles

1. Overview
   SkillSwap profiles gain three preference fields used by the matching
   engine and profile form: a skill proficiency level for the skills the
   member teaches, their preferred learning mode, and their weekly
   availability. The seeded sample members get realistic values.

2. Modified Tables
   - `profiles`
     - `proficiency` (text, default 'Intermediate') — self-assessed level
       for the skills they teach: Beginner | Intermediate | Advanced | Expert
     - `learning_mode` (text, default 'Both') — Online | Offline | Both
     - `availability` (text, default '') — free-text, e.g. "Weekday evenings"

3. Security
   - No policy or grant changes: the existing RLS policies and grants cover
     whole rows, so the new columns inherit the same access rules.

4. Notes
   - Additive change only; no existing data is modified or removed.
   - Sample members are updated idempotently by fixed id, matching the ids
     in src/lib/sampleData.js.
*/

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS proficiency text NOT NULL DEFAULT 'Intermediate';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS learning_mode text NOT NULL DEFAULT 'Both';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS availability text NOT NULL DEFAULT '';

UPDATE profiles SET
  proficiency = v.proficiency,
  learning_mode = v.learning_mode,
  availability = v.availability
FROM (VALUES
  ('11111111-1111-4111-8111-000000000001'::uuid,'Expert','Both','Weekday evenings'),
  ('11111111-1111-4111-8111-000000000002'::uuid,'Advanced','Online','Weeknights after 7pm'),
  ('11111111-1111-4111-8111-000000000003'::uuid,'Expert','Both','Weekend mornings'),
  ('11111111-1111-4111-8111-000000000004'::uuid,'Advanced','Offline','Weekday evenings'),
  ('11111111-1111-4111-8111-000000000005'::uuid,'Expert','Offline','Weekends'),
  ('11111111-1111-4111-8111-000000000006'::uuid,'Advanced','Both','Saturday afternoons'),
  ('11111111-1111-4111-8111-000000000007'::uuid,'Intermediate','Both','Early mornings'),
  ('11111111-1111-4111-8111-000000000008'::uuid,'Intermediate','Online','Weekday lunches'),
  ('11111111-1111-4111-8111-000000000009'::uuid,'Expert','Both','Weekday evenings'),
  ('11111111-1111-4111-8111-000000000010'::uuid,'Advanced','Both','Sunday afternoons'),
  ('11111111-1111-4111-8111-000000000011'::uuid,'Expert','Offline','Weekday mornings'),
  ('11111111-1111-4111-8111-000000000012'::uuid,'Advanced','Online','Weeknights after 8pm')
) AS v(id, proficiency, learning_mode, availability)
WHERE profiles.id = v.id;
