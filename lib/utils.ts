import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(dateString)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export const SECTORS = [
  { value: 'livelihoods', label: 'Livelihoods / Skilling' },
  { value: 'education', label: 'Education' },
  { value: 'health', label: 'Health' },
  { value: 'environment', label: 'Environment / Conservation' },
  { value: 'governance', label: 'Governance' },
  { value: 'fundraising', label: 'Fundraising / Grant Management' },
  { value: 'other', label: 'Other' },
] as const

export const ORG_TYPES = [
  { value: 'nonprofit', label: 'Nonprofit / NGO' },
  { value: 'social_enterprise', label: 'Social Enterprise' },
  { value: 'foundation', label: 'Foundation' },
  { value: 'ingo', label: 'International NGO (INGO)' },
  { value: 'government', label: 'Government Agency' },
] as const

export const TEAM_SIZES = [
  { value: 'small_1_10', label: '1–10 people' },
  { value: 'medium_11_50', label: '11–50 people' },
  { value: 'large_50_plus', label: '50+ people' },
] as const

export const COUNTRIES = [
  'India', 'Kenya', 'Nigeria', 'South Africa', 'Uganda', 'Tanzania', 'Ethiopia',
  'Ghana', 'Bangladesh', 'Pakistan', 'Nepal', 'Sri Lanka', 'Philippines',
  'Indonesia', 'Cambodia', 'Myanmar', 'Malawi', 'Zambia', 'Zimbabwe',
  'United Kingdom', 'United States', 'Canada', 'Australia', 'Other',
]

export const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
}

export function detectOutputType(parsed: Record<string, unknown>): string | null {
  if (parsed.entities) return 'data_model'
  if (parsed.modules) return 'module_specs'
  if (parsed.dashboards) return 'dashboard_plan'
  if (parsed.sprints) return 'sprint_plan'
  if (parsed.stakeholders) return 'stakeholder_map'
  if (parsed.activities && parsed.outputs) return 'theory_of_change'
  return null
}
