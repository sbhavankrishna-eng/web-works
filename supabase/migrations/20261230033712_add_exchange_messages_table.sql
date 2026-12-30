/*
# Add exchange messages table

1. Overview
   SkillSwap users can now chat with each other inside an exchange
   request. After someone clicks "Send Exchange Request", both
   participants can exchange messages tied to that request from their
   dashboard.

2. New Tables
   - `exchange_messages`
     - `id` (uuid, primary key)
     - `request_id` (uuid, references exchange_requests, cascade delete) —
       the conversation this message belongs to
     - `sender_id` (uuid, references profiles, cascade delete) — author
     - `body` (text) — message text
     - `created_at` (timestamptz)

3. Security
   - RLS enabled on `exchange_messages`.
   - Only authenticated users who are a participant of the parent request
     (sender or recipient) can read its messages.
   - Only a participant can send a message, and only as themselves.
   - Grants limited to SELECT + INSERT for authenticated; no anon access.
     (The parent exchange_requests policies already use the same
     participant pattern via profiles.auth_id.)

4. Notes
   - Deleting a request removes its conversation (cascade), so no orphan
     messages are kept.
   - No schema changes to existing tables.
*/

CREATE TABLE IF NOT EXISTS exchange_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES exchange_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE exchange_messages ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS exchange_messages_request_idx
ON exchange_messages (request_id, created_at);

DROP POLICY IF EXISTS "Participants can read messages" ON exchange_messages;
CREATE POLICY "Participants can read messages"
ON exchange_messages FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM exchange_requests r
    JOIN profiles p ON p.auth_id = auth.uid()
    WHERE r.id = request_id
      AND (r.from_user = p.id OR r.to_user = p.id)
  )
);

DROP POLICY IF EXISTS "Participants can send messages" ON exchange_messages;
CREATE POLICY "Participants can send messages"
ON exchange_messages FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = (SELECT id FROM profiles WHERE auth_id = auth.uid())
  AND EXISTS (
    SELECT 1 FROM exchange_requests r
    WHERE r.id = request_id
      AND (r.from_user = (SELECT id FROM profiles WHERE auth_id = auth.uid())
        OR r.to_user = (SELECT id FROM profiles WHERE auth_id = auth.uid()))
  )
);

GRANT SELECT, INSERT ON exchange_messages TO authenticated;
