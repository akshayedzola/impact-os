-- ============================================================
-- ImpactOS Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  organisation_name TEXT,
  role TEXT, -- 'programme_manager', 'm_and_e_officer', 'tech_lead', 'executive', 'consultant'
  country TEXT,
  plan TEXT DEFAULT 'free', -- 'free', 'starter', 'pro', 'enterprise'
  projects_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  organisation_type TEXT, -- 'nonprofit', 'social_enterprise', 'foundation', 'ingo', 'government'
  sector TEXT, -- 'livelihoods', 'education', 'health', 'environment', 'governance', 'fundraising', 'other'
  country TEXT,
  team_size TEXT, -- 'small_1_10', 'medium_11_50', 'large_50_plus'
  current_data_method TEXT,
  funder_reporting TEXT,
  status TEXT DEFAULT 'draft', -- 'draft', 'in_progress', 'completed'

  -- Generated MIS blueprint (stored as JSONB)
  theory_of_change JSONB,
  data_model JSONB,
  module_specs JSONB,
  dashboard_plan JSONB,
  sprint_plan JSONB,
  checklists JSONB,
  stakeholder_map JSONB,

  -- Generation metadata
  generation_status TEXT DEFAULT 'idle', -- 'idle', 'generating', 'done', 'error'
  generation_error TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CHAT MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL, -- 'user', 'assistant', 'system'
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TEMPLATES LIBRARY
-- ============================================================
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  sector TEXT,
  category TEXT, -- 'data_model', 'module', 'dashboard', 'sprint', 'checklist', 'full_blueprint'
  content JSONB NOT NULL,
  is_public BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EXPORTS LOG
-- ============================================================
CREATE TABLE IF NOT EXISTS exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  format TEXT NOT NULL, -- 'docx', 'xlsx', 'pdf'
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TOKEN USAGE TRACKING
-- ============================================================
CREATE TABLE IF NOT EXISTS token_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  tokens_used INTEGER DEFAULT 0,
  UNIQUE(user_id, date)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_usage ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can CRUD own projects" ON projects FOR ALL USING (auth.uid() = user_id);

-- Chat messages policies
CREATE POLICY "Users can CRUD own chat messages" ON chat_messages FOR ALL
  USING (project_id IN (SELECT id FROM projects WHERE user_id = auth.uid()));

-- Exports policies
CREATE POLICY "Users can view own exports" ON exports FOR ALL
  USING (project_id IN (SELECT id FROM projects WHERE user_id = auth.uid()));

-- Token usage policies
CREATE POLICY "Users can view own token usage" ON token_usage FOR ALL USING (auth.uid() = user_id);

-- Templates policies (anyone can view public, only owner can manage)
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view public templates" ON templates FOR SELECT USING (is_public = true);
CREATE POLICY "Users can manage own templates" ON templates FOR ALL USING (auth.uid() = created_by);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Increment token usage (upsert with increment)
CREATE OR REPLACE FUNCTION public.increment_token_usage(
  p_user_id UUID,
  p_date DATE,
  p_tokens INTEGER
) RETURNS void AS $$
BEGIN
  INSERT INTO token_usage (user_id, date, tokens_used)
  VALUES (p_user_id, p_date, p_tokens)
  ON CONFLICT (user_id, date)
  DO UPDATE SET tokens_used = token_usage.tokens_used + p_tokens;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update project updated_at on change
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

CREATE OR REPLACE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();

-- ============================================================
-- SEED: TEMPLATE DATA
-- ============================================================

INSERT INTO templates (name, description, sector, category, content, is_public) VALUES
(
  'Youth Livelihoods MIS',
  'Complete blueprint for a skilling/livelihoods programme. Includes beneficiary tracking, batch management, training sessions, placement, and employer follow-up.',
  'livelihoods',
  'full_blueprint',
  '{"entities": [{"name": "Organisation", "description": "Partner NGOs implementing the livelihoods programme", "phase": 1, "fields": [{"name": "Organisation ID", "type": "Auto-number", "required": true, "validation": "Format: ORG-0001", "description": "Unique identifier", "example": "ORG-0001"}, {"name": "Organisation Name", "type": "Text", "required": true, "description": "Legal name of the organisation", "example": "Skill India Foundation"}, {"name": "State", "type": "Dropdown", "required": true, "description": "State of operation", "example": "Maharashtra"}, {"name": "Contact Person", "type": "Text", "required": true, "description": "Primary contact name", "example": "Priya Sharma"}, {"name": "Email", "type": "Email", "required": true, "description": "Primary contact email"}, {"name": "Status", "type": "Dropdown", "required": true, "description": "Organisation status", "example": "Active"}], "relationships": [{"related_entity": "Engagement", "type": "One-to-Many", "description": "One organisation can have multiple engagements"}]}, {"name": "Beneficiary", "description": "Youth participants in the livelihoods programme", "phase": 1, "fields": [{"name": "Beneficiary ID", "type": "Auto-number", "required": true, "description": "Unique identifier", "example": "BEN-0001"}, {"name": "Full Name", "type": "Text", "required": true, "description": "Participant full name"}, {"name": "Age", "type": "Number", "required": true, "description": "Age in years", "example": "22"}, {"name": "Gender", "type": "Dropdown", "required": true, "description": "Gender identity"}, {"name": "Phone", "type": "Phone", "required": true, "description": "Mobile number"}, {"name": "Education Level", "type": "Dropdown", "required": true, "description": "Highest qualification"}, {"name": "Status", "type": "Dropdown", "required": true, "description": "Training status", "example": "Enrolled"}], "relationships": [{"related_entity": "Batch", "type": "Many-to-Many", "description": "Beneficiaries can be in multiple batches"}]}]}',
  true
),
(
  'Education Programme MIS',
  'School-based programme tracking. Covers school profiles, student enrolment, teacher management, attendance, assessments, and learning outcomes.',
  'education',
  'full_blueprint',
  '{"entities": [{"name": "School", "description": "Schools participating in the education programme", "phase": 1, "fields": [{"name": "School ID", "type": "Auto-number", "required": true, "description": "Unique identifier", "example": "SCH-0001"}, {"name": "School Name", "type": "Text", "required": true, "description": "Official school name"}, {"name": "Type", "type": "Dropdown", "required": true, "description": "Government, Private, Aided"}, {"name": "District", "type": "Text", "required": true, "description": "District location"}, {"name": "Principal Name", "type": "Text", "required": false, "description": "School principal"}, {"name": "Status", "type": "Dropdown", "required": true, "description": "Active or Inactive"}], "relationships": [{"related_entity": "Student", "type": "One-to-Many", "description": "School has many students"}, {"related_entity": "Teacher", "type": "One-to-Many", "description": "School has many teachers"}]}, {"name": "Student", "description": "Students enrolled in the programme", "phase": 1, "fields": [{"name": "Student ID", "type": "Auto-number", "required": true, "description": "Unique identifier", "example": "STU-0001"}, {"name": "Full Name", "type": "Text", "required": true, "description": "Student full name"}, {"name": "Grade", "type": "Dropdown", "required": true, "description": "Current grade/class"}, {"name": "Age", "type": "Number", "required": false, "description": "Age in years"}, {"name": "Gender", "type": "Dropdown", "required": true, "description": "Gender"}, {"name": "Status", "type": "Dropdown", "required": true, "description": "Enrolled, Dropped, Completed"}], "relationships": [{"related_entity": "School", "type": "Many-to-One", "description": "Student belongs to one school"}]}]}',
  true
),
(
  'Grant Management MIS',
  'End-to-end grant lifecycle management. Track donors, proposals, budgets, milestones, compliance checkpoints, and reporting deadlines.',
  'fundraising',
  'full_blueprint',
  '{"entities": [{"name": "Donor", "description": "Funding organisations and individual donors", "phase": 1, "fields": [{"name": "Donor ID", "type": "Auto-number", "required": true, "description": "Unique identifier", "example": "DON-0001"}, {"name": "Donor Name", "type": "Text", "required": true, "description": "Donor organisation or person name"}, {"name": "Type", "type": "Dropdown", "required": true, "description": "Foundation, Corporate, Government, Individual"}, {"name": "Country", "type": "Text", "required": false, "description": "Country of origin"}, {"name": "Contact Person", "type": "Text", "required": false, "description": "Relationship manager"}, {"name": "Status", "type": "Dropdown", "required": true, "description": "Active, Inactive, Prospect"}], "relationships": [{"related_entity": "Grant", "type": "One-to-Many", "description": "Donor can fund multiple grants"}]}, {"name": "Grant", "description": "Individual grants received or in pipeline", "phase": 1, "fields": [{"name": "Grant ID", "type": "Auto-number", "required": true, "description": "Unique identifier", "example": "GRT-0001"}, {"name": "Grant Name", "type": "Text", "required": true, "description": "Name of the grant"}, {"name": "Amount", "type": "Number", "required": true, "description": "Total grant amount in USD"}, {"name": "Start Date", "type": "Date", "required": true, "description": "Grant period start"}, {"name": "End Date", "type": "Date", "required": true, "description": "Grant period end"}, {"name": "Status", "type": "Dropdown", "required": true, "description": "Prospect, Applied, Active, Closed, Rejected"}], "relationships": [{"related_entity": "Donor", "type": "Many-to-One", "description": "Grant belongs to one donor"}, {"related_entity": "Milestone", "type": "One-to-Many", "description": "Grant has multiple milestones"}]}]}',
  true
);
