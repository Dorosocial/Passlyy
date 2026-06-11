-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Profiles ───────────────────────────────────────────────────────────────
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  email TEXT,
  university TEXT,
  faculty TEXT,
  subscription_tier TEXT DEFAULT 'free'
    CHECK (subscription_tier IN ('free', 'pro', 'premium')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── Study Sets ──────────────────────────────────────────────────────────────
CREATE TABLE study_sets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  source_type TEXT CHECK (source_type IN ('text', 'file', 'camera', 'topic')),
  raw_content TEXT,
  status TEXT DEFAULT 'processing'
    CHECK (status IN ('processing', 'ready', 'error')),
  is_public BOOLEAN DEFAULT FALSE,
  university TEXT,
  faculty TEXT,
  course TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Study Breakdowns (AI-generated) ────────────────────────────────────────
CREATE TABLE study_breakdowns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE NOT NULL UNIQUE,
  summary TEXT,
  key_points JSONB DEFAULT '[]',
  must_remember JSONB DEFAULT '[]',
  concepts JSONB DEFAULT '[]',
  key_terms JSONB DEFAULT '[]',
  topic_map JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Questions ───────────────────────────────────────────────────────────────
CREATE TABLE questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE NOT NULL,
  question_type TEXT CHECK (question_type IN ('mcq', 'true_false', 'short_answer', 'essay')),
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  difficulty INT DEFAULT 2 CHECK (difficulty BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Quiz Sessions ───────────────────────────────────────────────────────────
CREATE TABLE quiz_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE NOT NULL,
  question_count INT NOT NULL,
  quiz_style TEXT CHECK (quiz_style IN ('objective', 'written', 'mixed')),
  score INT DEFAULT 0,
  total_answered INT DEFAULT 0,
  max_streak INT DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Question Attempts (spaced repetition) ───────────────────────────────────
CREATE TABLE question_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
  quiz_session_id UUID REFERENCES quiz_sessions(id) ON DELETE SET NULL,
  is_correct BOOLEAN NOT NULL,
  time_taken_ms INT,
  next_review_at TIMESTAMPTZ,
  interval_days INT DEFAULT 1,
  ease_factor NUMERIC(4,2) DEFAULT 2.5,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Study Rooms ─────────────────────────────────────────────────────────────
CREATE TABLE study_rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'waiting'
    CHECK (status IN ('waiting', 'active', 'finished')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE study_room_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES study_rooms(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  score INT DEFAULT 0,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (room_id, user_id)
);

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_breakdowns ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_room_members ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Study sets
CREATE POLICY "Users can CRUD own study sets" ON study_sets
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Anyone can read public study sets" ON study_sets
  FOR SELECT USING (is_public = TRUE);

-- Study breakdowns
CREATE POLICY "Users can read breakdowns of own sets" ON study_breakdowns
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM study_sets WHERE id = study_set_id AND user_id = auth.uid())
  );
CREATE POLICY "Service role can write breakdowns" ON study_breakdowns
  FOR ALL USING (TRUE);

-- Questions
CREATE POLICY "Users can read questions of own sets" ON questions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM study_sets WHERE id = study_set_id AND user_id = auth.uid())
  );
CREATE POLICY "Service role can write questions" ON questions
  FOR ALL USING (TRUE);

-- Quiz sessions
CREATE POLICY "Users can CRUD own sessions" ON quiz_sessions
  FOR ALL USING (auth.uid() = user_id);

-- Question attempts
CREATE POLICY "Users can CRUD own attempts" ON question_attempts
  FOR ALL USING (auth.uid() = user_id);

-- Study rooms
CREATE POLICY "Anyone can read rooms" ON study_rooms
  FOR SELECT USING (TRUE);
CREATE POLICY "Hosts can manage their rooms" ON study_rooms
  FOR ALL USING (auth.uid() = host_id);

-- Room members
CREATE POLICY "Anyone can read room members" ON study_room_members
  FOR SELECT USING (TRUE);
CREATE POLICY "Users can manage own membership" ON study_room_members
  FOR ALL USING (auth.uid() = user_id);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX idx_study_sets_user_id ON study_sets(user_id);
CREATE INDEX idx_study_sets_created_at ON study_sets(created_at DESC);
CREATE INDEX idx_quiz_sessions_user_id ON quiz_sessions(user_id);
CREATE INDEX idx_quiz_sessions_completed_at ON quiz_sessions(completed_at DESC);
CREATE INDEX idx_question_attempts_user_id ON question_attempts(user_id);
CREATE INDEX idx_question_attempts_next_review ON question_attempts(next_review_at);
CREATE INDEX idx_questions_study_set_id ON questions(study_set_id);
CREATE INDEX idx_study_rooms_code ON study_rooms(code);
