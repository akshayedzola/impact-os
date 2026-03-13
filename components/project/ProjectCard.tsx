'use client'

import Link from 'next/link'
import { Project } from '@/types/project'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatRelativeTime, SECTORS, STATUS_COLORS } from '@/lib/utils'
import { Database, FileText, BarChart3, Zap, ArrowRight, Loader2 } from 'lucide-react'

interface ProjectCardProps {
  project: Project
}

const sectorLabel = (sector: string | null) =>
  SECTORS.find((s) => s.value === sector)?.label ?? sector ?? 'Unknown sector'

const completionItems = [
  { key: 'theory_of_change', label: 'Theory of Change', icon: FileText },
  { key: 'data_model', label: 'Data Model', icon: Database },
  { key: 'module_specs', label: 'Module Specs', icon: FileText },
  { key: 'dashboard_plan', label: 'Dashboards', icon: BarChart3 },
  { key: 'sprint_plan', label: 'Sprint Plan', icon: Zap },
] as const

export function ProjectCard({ project }: ProjectCardProps) {
  const completed = completionItems.filter((item) => project[item.key] !== null).length
  const total = completionItems.length
  const pct = Math.round((completed / total) * 100)

  const isGenerating = project.generation_status === 'generating'

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{project.name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{sectorLabel(project.sector)}</p>
          </div>
          <Badge
            className={STATUS_COLORS[project.status] ?? 'bg-gray-100 text-gray-700'}
          >
            {isGenerating ? (
              <span className="flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> Generating...
              </span>
            ) : (
              project.status.replace('_', ' ')
            )}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {project.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">{project.description}</p>
        )}

        {/* Completion indicator */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Blueprint completion</span>
            <span>{pct}% ({completed}/{total})</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-brand-teal h-1.5 rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex gap-1.5 flex-wrap mt-2">
            {completionItems.map((item) => (
              <div
                key={item.key}
                className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                  project[item.key]
                    ? 'bg-green-50 text-green-700'
                    : 'bg-gray-50 text-gray-400'
                }`}
              >
                <item.icon className="w-3 h-3" />
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-3 border-t border-gray-50 flex justify-between items-center">
        <span className="text-xs text-gray-400">
          Updated {formatRelativeTime(project.updated_at)}
        </span>
        <Link href={`/dashboard/projects/${project.id}`}>
          <Button size="sm" variant="ghost" className="gap-1 text-brand-blue hover:text-brand-blue hover:bg-brand-light">
            Open <ArrowRight className="w-3 h-3" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
