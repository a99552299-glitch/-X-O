/*
# Create game_results table for the Tic Tac Toe scoreboard

1. New Tables
- `game_results`: one row per finished game.
  - `id` (uuid, primary key, auto-generated)
  - `mode` (text: 'pvp' for two players, 'ai' for playing against the computer)
  - `difficulty` (text: 'easy' | 'medium' | 'impossible', null for two-player mode)
  - `winner` (text: 'X' | 'O' | 'draw')
  - `created_at` (timestamp, defaults to now)
2. Security
- Enable RLS on `game_results`.
- Grant SELECT, INSERT, DELETE to `anon` + `authenticated` (the app has no sign-in,
  so the browser always talks to the database as `anon`).
- Policies allow read/insert/delete for `anon, authenticated` because this is a
  single-tenant, intentionally shared local scoreboard with no user accounts.
3. Notes
- The scoreboard totals are computed by counting rows, so no counter columns
  that could drift out of sync.
*/

CREATE TABLE IF NOT EXISTS game_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mode text NOT NULL CHECK (mode IN ('pvp', 'ai')),
  difficulty text CHECK (difficulty IN ('easy', 'medium', 'impossible')),
  winner text NOT NULL CHECK (winner IN ('X', 'O', 'draw')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_results ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON game_results TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read game results" ON game_results;
CREATE POLICY "Public can read game results"
ON game_results FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can insert game results" ON game_results;
CREATE POLICY "Public can insert game results"
ON game_results FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete game results" ON game_results;
CREATE POLICY "Public can delete game results"
ON game_results FOR DELETE
TO anon, authenticated
USING (true);
