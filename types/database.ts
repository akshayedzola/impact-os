import { UserPlan } from './project'

export interface Profile {
  id: string
  full_name: string | null
  organisation_name: string | null
  role: string | null
  country: string | null
  plan: UserPlan
  projects_used: number
  created_at: string
  updated_at: string
}

export interface TokenUsage {
  id: string
  user_id: string
  date: string
  tokens_used: number
}

export interface Template {
  id: string
  name: string
  description: string | null
  sector: string | null
  category: string
  content: Record<string, unknown>
  is_public: boolean
  created_by: string | null
  usage_count: number
  created_at: string
}

export interface Export {
  id: string
  project_id: string
  format: 'docx' | 'xlsx' | 'pdf'
  file_url: string | null
  created_at: string
}
