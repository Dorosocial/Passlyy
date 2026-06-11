-- ─── Subscriptions ───────────────────────────────────────────────────────────
CREATE TABLE subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('pro', 'premium')),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'expired', 'cancelled')),
  paystack_reference TEXT UNIQUE NOT NULL,
  amount_pesewas INT NOT NULL,
  currency TEXT DEFAULT 'GHS',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_expires_at ON subscriptions(expires_at);

-- ─── Billing Events (idempotency log) ────────────────────────────────────────
CREATE TABLE billing_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  paystack_reference TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_billing_events_reference ON billing_events(paystack_reference);

-- ─── RLS ─────────────────────────────────────────────────────────────────────
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own subscriptions" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- billing_events: server-only, no user-facing reads needed
CREATE POLICY "No user access to billing events" ON billing_events
  FOR ALL USING (FALSE);

-- ─── Auto-expire subscriptions (run nightly via cron or Supabase scheduled fn) ─
CREATE OR REPLACE FUNCTION expire_subscriptions()
RETURNS void AS $$
BEGIN
  -- Expire subscriptions past their end date
  UPDATE subscriptions
    SET status = 'expired'
  WHERE status = 'active' AND expires_at < NOW();

  -- Downgrade profiles whose only active subscription is now expired
  UPDATE profiles p
    SET subscription_tier = 'free'
  WHERE subscription_tier IN ('pro', 'premium')
    AND NOT EXISTS (
      SELECT 1 FROM subscriptions s
      WHERE s.user_id = p.id
        AND s.status = 'active'
        AND s.expires_at > NOW()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
