export type ProjectStatus = 'draft' | 'in_progress' | 'completed'
export type OrgType = 'nonprofit' | 'social_enterprise' | 'foundation' | 'ingo' | 'government'
export type Sector = 'livelihoods' | 'education' | 'health' | 'environment' | 'governance' | 'fundraising' | 'other'
export type TeamSize = 'small_1_10' | 'medium_11_50' | 'large_50_plus'
export type UserPlan = 'free' | 'starter' | 'pro' | 'enterprise'

export interface Project {
  id: string
  user_id: string
  name: string
  description: string | null
  organisation_type: OrgType | null
  sector: Sector | null
  country: string | null
  team_size: TeamSize | null
  status: ProjectStatus
  theory_of_change: TheoryOfChange | null
  data_model: DataModel | null
  module_specs: ModuleSpecs | null
  dashboard_plan: DashboardPlan | null
  sprint_plan: SprintPlan | null
  checklists: Checklists | null
  stakeholder_map: StakeholderMap | null
  generation_status: 'idle' | 'generating' | 'done' | 'error'
  generation_error: string | null
  created_at: string
  updated_at: string
}

// Theory of Change
export interface TheoryOfChange {
  activities: string[]
  outputs: string[]
  outcomes: string[]
  impact: string
  indicators: Indicator[]
}

export interface Indicator {
  level: 'output' | 'outcome' | 'impact'
  indicator: string
  data_points: string[]
  frequency: string
}

// Data Model
export interface DataModel {
  entities: Entity[]
  hierarchy: string
  notes: string[]
}

export interface Entity {
  name: string
  description: string
  phase: 1 | 2
  fields: Field[]
  relationships: Relationship[]
}

export interface Field {
  name: string
  type: 'Text' | 'Number' | 'Date' | 'Dropdown' | 'Email' | 'Phone' | 'Checkbox' | 'File' | 'Lookup' | 'Formula' | 'Auto-number'
  required: boolean
  validation: string | null
  related_entity: string | null
  relationship_type: 'One-to-Many' | 'Many-to-Many' | 'Lookup' | null
  description: string
  example: string
}

export interface Relationship {
  related_entity: string
  type: 'One-to-Many' | 'Many-to-Many' | 'Lookup'
  description: string
}

// Module Specs
export interface ModuleSpecs {
  modules: ModuleSpec[]
}

export interface ModuleSpec {
  name: string
  purpose: string
  primary_users: string[]
  phase: 1 | 2
  user_stories: string[]
  core_fields: string[]
  workflows: Workflow[]
  automations: Automation[]
  permissions: {
    view: string[]
    create: string[]
    edit: string[]
    delete: string[]
  }
  edge_cases: string[]
  dependencies: string[]
}

export interface Workflow {
  name: string
  trigger: string
  actions: string[]
  conditions: string | null
}

export interface Automation {
  name: string
  type: 'notification' | 'calculation' | 'status_update' | 'assignment'
  description: string
}

// Dashboard Plan
export interface DashboardPlan {
  dashboards: Dashboard[]
}

export interface Dashboard {
  name: string
  audience: string
  purpose: string
  key_questions: string[]
  layout: {
    row_1_kpi_cards: KPICard[]
    row_2_charts: Chart[]
    row_3_charts: Chart[]
    row_4_table: DataTable
  }
  filters: string[]
  refresh_frequency: 'real-time' | 'daily' | 'weekly'
  rag_indicators: RAGIndicator[]
}

export interface KPICard {
  label: string
  formula: string
  format: 'number' | 'percentage' | 'currency'
  comparison: 'vs_target' | 'vs_previous_period' | 'none'
}

export interface Chart {
  title: string
  chart_type: 'horizontal_bar' | 'vertical_bar' | 'line' | 'donut' | 'gauge' | 'funnel' | 'map' | 'stacked_bar'
  data_source: string
  dimensions?: string
  measures?: string
}

export interface DataTable {
  title: string
  columns: string[]
  default_sort: string
  row_limit: number
}

export interface RAGIndicator {
  metric: string
  green: string
  amber: string
  red: string
}

// Sprint Plan
export interface SprintPlan {
  sprints: Sprint[]
  total_duration_weeks: number
  team_requirements: TeamRequirement[]
  milestones: Milestone[]
}

export interface Sprint {
  number: number
  name: string
  duration_weeks: number
  goal: string
  modules: string[]
  tasks: SprintTask[]
  deliverables: string[]
  testing_criteria: string[]
  review_checkpoint: string
  dependencies: string[]
  risks: string[]
}

export interface SprintTask {
  task: string
  category: 'configuration' | 'development' | 'testing' | 'training' | 'migration'
  estimated_hours: number
  owner_role: string
}

export interface TeamRequirement {
  role: string
  allocation: string
  sprints: string
}

export interface Milestone {
  name: string
  sprint: number
  description: string
}

// Checklists
export interface Checklists {
  go_live: ChecklistItem[]
  requirements: ChecklistItem[]
  data_quality: ChecklistItem[]
}

export interface ChecklistItem {
  category: string
  item: string
  status: 'pending' | 'in_progress' | 'done'
  notes: string
}

// Stakeholder Map
export interface StakeholderMap {
  stakeholders: Stakeholder[]
}

export interface Stakeholder {
  role: string
  type: 'internal' | 'external'
  information_needs: string[]
  data_inputs: string[]
  system_access: string
}

// Wizard form data
export interface WizardFormData {
  // Step 1
  name: string
  description: string
  sector: Sector | ''
  country: string
  // Step 2
  organisation_type: OrgType | ''
  team_size: TeamSize | ''
  current_data_method: string
  funder_reporting: string
  // Step 3
  scope: ('data_model' | 'module_specs' | 'dashboard_plan' | 'sprint_plan')[]
  detail_level: 'quick' | 'detailed' | 'comprehensive'
}
