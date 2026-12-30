/*
# Create profiles and exchange_requests tables for SkillSwap

1. Overview
   SkillSwap is a peer-to-peer skill exchange app. Users create a profile
   listing the skills they can teach and the skills they want to learn, and
   send each other exchange requests. A set of realistic sample members is
   seeded so matching and discovery work from the first visit.

2. New Tables
   - `profiles`
     - `id` (uuid, primary key)
     - `auth_id` (uuid, nullable, unique) — links to auth.users for real
       accounts; NULL for the seeded sample members
     - `display_name` (text) — shown on cards and profiles
     - `email` (text) — contact email
     - `location` (text) — e.g. "Madrid, Spain"
     - `bio` (text) — short introduction
     - `teaches` (jsonb array of strings) — skills this person can teach
     - `learns` (jsonb array of strings) — skills this person wants to learn
     - `is_sample` (boolean) — true for seeded sample members
     - `created_at` (timestamptz)
   - `exchange_requests`
     - `id` (uuid, primary key)
     - `from_user` (uuid, references profiles) — requester
     - `to_user` (uuid, references profiles) — recipient
     - `teach_skill` (text) — skill the requester will teach
     - `learn_skill` (text) — skill the requester wants to learn
     - `message` (text) — optional note
     - `status` (text) — pending | accepted | declined
     - `created_at` (timestamptz)

3. Security
   - RLS enabled on both tables.
   - Profiles are publicly readable so logged-out visitors can browse
     discovery; matching requires seeing other members' teaching and
     learning lists.
   - Only signed-in users can create or edit their own profile, and only
     participants of an exchange request can see or change that request.
   - Grants limited to the operations the app uses.

4. Notes
   - The seed uses fixed UUIDs so the frontend sample list and the database
     stay in sync. ON CONFLICT clauses make this seed idempotent.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  display_name text NOT NULL,
  email text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  teaches jsonb NOT NULL DEFAULT '[]'::jsonb,
  learns jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS exchange_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  to_user uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  teach_skill text NOT NULL,
  learn_skill text NOT NULL,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can browse profiles" ON profiles;
CREATE POLICY "Anyone can browse profiles"
ON profiles FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Members can create own profile" ON profiles;
CREATE POLICY "Members can create own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth_id = auth.uid() AND is_sample = false);

DROP POLICY IF EXISTS "Members can update own profile" ON profiles;
CREATE POLICY "Members can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth_id = auth.uid())
WITH CHECK (auth_id = auth.uid());

DROP POLICY IF EXISTS "Members can delete own profile" ON profiles;
CREATE POLICY "Members can delete own profile"
ON profiles FOR DELETE
TO authenticated
USING (auth_id = auth.uid());

DROP POLICY IF EXISTS "Participants can view requests" ON exchange_requests;
CREATE POLICY "Participants can view requests"
ON exchange_requests FOR SELECT
TO authenticated
USING (from_user = (SELECT id FROM profiles WHERE auth_id = auth.uid())
   OR to_user = (SELECT id FROM profiles WHERE auth_id = auth.uid()));

DROP POLICY IF EXISTS "Members can send requests" ON exchange_requests;
CREATE POLICY "Members can send requests"
ON exchange_requests FOR INSERT
TO authenticated
WITH CHECK (from_user = (SELECT id FROM profiles WHERE auth_id = auth.uid()));

DROP POLICY IF EXISTS "Recipients can update requests" ON exchange_requests;
CREATE POLICY "Recipients can update requests"
ON exchange_requests FOR UPDATE
TO authenticated
USING (to_user = (SELECT id FROM profiles WHERE auth_id = auth.uid())
   OR from_user = (SELECT id FROM profiles WHERE auth_id = auth.uid()))
WITH CHECK (to_user = (SELECT id FROM profiles WHERE auth_id = auth.uid())
   OR from_user = (SELECT id FROM profiles WHERE auth_id = auth.uid()));

GRANT SELECT ON profiles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON exchange_requests TO authenticated;

-- Seed sample members (idempotent; fixed ids keep frontend lists in sync)
INSERT INTO profiles (id, display_name, email, location, bio, teaches, learns, is_sample) VALUES
('11111111-1111-4111-8111-000000000001','Maria Gonzalez','maria@skillswap.demo','Madrid, Spain','Language teacher by day, salsa dancer by night. I love helping people find their voice in a new language.','["Spanish","Salsa Dancing","Indian Cooking"]','["React","Public Speaking"]',true),
('11111111-1111-4111-8111-000000000002','James Chen','james@skillswap.demo','San Francisco, USA','Frontend engineer who believes everyone should learn to build for the web. Happy to pair-program over coffee.','["React","TypeScript","UI Design"]','["Spanish","Guitar"]',true),
('11111111-1111-4111-8111-000000000003','Aisha Patel','aisha@skillswap.demo','London, UK','Product manager and toastmasters addict. I coach people to speak with confidence — no slides needed.','["Public Speaking","Hindi","Yoga"]','["Photography","TypeScript"]',true),
('11111111-1111-4111-8111-000000000004','Tom Becker','tom@skillswap.demo','Berlin, Germany','Session guitarist with a home studio. Bring zero knowledge, leave with a chord progression you recorded.','["Guitar","Music Production"]','["React","Salsa Dancing"]',true),
('11111111-1111-4111-8111-000000000005','Sofia Rossi','sofia@skillswap.demo','Rome, Italy','Nonna-approved pasta maker and weekend watercolorist. The kitchen is my classroom.','["Italian","Pasta Making","Watercolor Painting"]','["Yoga","Photography"]',true),
('11111111-1111-4111-8111-000000000006','Daniel Kim','daniel@skillswap.demo','Seoul, South Korea','Street photographer and taekwondo instructor. I will get you off auto mode on your camera.','["Korean","Taekwondo","Photography"]','["Guitar","Spanish"]',true),
('11111111-1111-4111-8111-000000000007','Emma Wilson','emma@skillswap.demo','Sydney, Australia','Surf lifesaver and nutrition coach. Sunshine, salt water and small wins every day.','["Surfing","Swimming","Nutrition"]','["Italian","Watercolor Painting"]',true),
('11111111-1111-4111-8111-000000000008','Lucas Silva','lucas@skillswap.demo','Sao Paulo, Brazil','Backend dev teaching himself design, one swap at a time. Ask me about samba and slow-cooked barbecue.','["Portuguese","Barbecue"]','["React","UI Design"]',true),
('11111111-1111-4111-8111-000000000009','Priya Sharma','priya@skillswap.demo','Mumbai, India','Choreographer and home chef. My spice tins are labeled, my playlists are longer than your commute.','["Bollywood Dance","Indian Cooking","Meditation"]','["Public Speaking","Korean"]',true),
('11111111-1111-4111-8111-000000000010','Noah Muller','noah@skillswap.demo','Munich, Germany','Chess club captain and amateur brewer. I teach patience — the board and the fermenting bucket both demand it.','["German","Chess","Home Brewing"]','["Spanish","Photography"]',true),
('11111111-1111-4111-8111-000000000011','Chloe Dubois','chloe@skillswap.demo','Paris, France','Pastry chef at a small Marais bakery. Croissants are a science; I teach the recipe and the reasoning.','["French","Patisserie","Wine Tasting"]','["Yoga","React"]',true),
('11111111-1111-4111-8111-000000000012','Omar Hassan','omar@skillswap.demo','Cairo, Egypt','Calligrapher blending Arabic script with modern design. Every letter has a story — come hear a few.','["Arabic","Calligraphy","Chess"]','["Pasta Making","Swimming"]',true)
ON CONFLICT (id) DO NOTHING;
