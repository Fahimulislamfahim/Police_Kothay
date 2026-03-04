-- Police Kothay Database Schema
-- Run this in your Supabase SQL Editor

-- ─── Reports Table ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('police', 'accident', 'roadblock', 'traffic')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_confirmed_at TIMESTAMPTZ DEFAULT NOW(),
  confirm_count INTEGER DEFAULT 0,
  dispute_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired')),
  user_id UUID REFERENCES auth.users(id)
);

-- ─── Confirmations Table ─────────────────────────────────
CREATE TABLE IF NOT EXISTS confirmations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL CHECK (action IN ('confirm', 'dispute')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Indexes ─────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(type);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_last_confirmed ON reports(last_confirmed_at);
CREATE INDEX IF NOT EXISTS idx_confirmations_report ON confirmations(report_id);
CREATE INDEX IF NOT EXISTS idx_confirmations_user ON confirmations(user_id);

-- ─── Row Level Security ──────────────────────────────────
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE confirmations ENABLE ROW LEVEL SECURITY;

-- Anyone can read active reports
CREATE POLICY "Anyone can read reports"
  ON reports FOR SELECT
  USING (true);

-- Authenticated users can create reports
CREATE POLICY "Authenticated users can create reports"
  ON reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Authenticated users can update reports (for confirm/dispute counts)
CREATE POLICY "Authenticated users can update reports"
  ON reports FOR UPDATE
  TO authenticated
  USING (true);

-- Anyone can read confirmations
CREATE POLICY "Anyone can read confirmations"
  ON confirmations FOR SELECT
  USING (true);

-- Authenticated users can create confirmations
CREATE POLICY "Authenticated users can create confirmations"
  ON confirmations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ─── Helper RPC (optional, for atomic confirm) ───────────
CREATE OR REPLACE FUNCTION increment_confirm(rid UUID)
RETURNS void AS $$
BEGIN
  UPDATE reports
  SET confirm_count = confirm_count + 1,
      last_confirmed_at = NOW()
  WHERE id = rid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
