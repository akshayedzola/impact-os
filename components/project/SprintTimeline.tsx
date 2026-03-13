import { SprintPlan, Sprint } from '@/types/project'
import { Badge } from '@/components/ui/badge'
import { Clock, CheckSquare, AlertTriangle, Target } from 'lucide-react'

const CATEGORY_COLORS: Record<string, string> = {
  configuration: 'bg-blue-100 text-blue-700',
  development: 'bg-purple-100 text-purple-700',
  testing: 'bg-green-100 text-green-700',
  training: 'bg-amber-100 text-amber-700',
  migration: 'bg-orange-100 text-orange-700',
}

function SprintCard({ sprint, isLast }: { sprint: Sprint; isLast: boolean }) {
  const totalHours = sprint.tasks?.reduce((sum, t) => sum + (t.estimated_hours ?? 0), 0) ?? 0
  const tasksByCategory = sprint.tasks?.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1
    return acc
  }, {} as Record<string, number>) ?? {}

  return (
    <div className="flex gap-4">
      {/* Timeline */}
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-brand-blue text-white text-sm font-bold flex items-center justify-center shrink-0">
          {sprint.number}
        </div>
        {!isLast && <div className="w-px flex-1 bg-gray-200 mt-2 mb-2 min-h-[40px]" />}
      </div>

      {/* Card */}
      <div className="flex-1 bg-white border border-gray-100 rounded-xl p-5 mb-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h3 className="font-semibold text-gray-900">{sprint.name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{sprint.goal}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="info" className="gap-1">
              <Clock className="w-3 h-3" /> {sprint.duration_weeks}w
            </Badge>
            {totalHours > 0 && (
              <Badge variant="secondary">{totalHours}h</Badge>
            )}
          </div>
        </div>

        {/* Modules */}
        {sprint.modules?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {sprint.modules.map((m) => (
              <span key={m} className="text-xs bg-brand-light text-brand-blue px-2 py-0.5 rounded-full">{m}</span>
            ))}
          </div>
        )}

        {/* Task categories */}
        {Object.keys(tasksByCategory).length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {Object.entries(tasksByCategory).map(([cat, count]) => (
              <span key={cat} className={`text-xs px-2 py-0.5 rounded-full capitalize ${CATEGORY_COLORS[cat] ?? 'bg-gray-100 text-gray-600'}`}>
                {count}× {cat}
              </span>
            ))}
          </div>
        )}

        {/* Tasks */}
        {sprint.tasks?.length > 0 && (
          <div className="space-y-1.5 mb-3">
            {sprint.tasks.map((task, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                <CheckSquare className="w-3.5 h-3.5 text-gray-300 shrink-0 mt-0.5" />
                <span className="flex-1">{task.task}</span>
                <span className="text-gray-400 shrink-0">{task.owner_role}</span>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 text-xs border-t border-gray-100 pt-3">
          {/* Review checkpoint */}
          {sprint.review_checkpoint && (
            <div className="flex items-start gap-1.5">
              <Target className="w-3.5 h-3.5 text-brand-teal shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-500">Checkpoint</p>
                <p className="text-gray-600">{sprint.review_checkpoint}</p>
              </div>
            </div>
          )}

          {/* Risks */}
          {sprint.risks?.length > 0 && (
            <div className="flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-500">Risks</p>
                {sprint.risks.map((r, i) => (
                  <p key={i} className="text-gray-600">{r}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function SprintTimeline({ sprintPlan }: { sprintPlan: unknown }) {
  const plan = sprintPlan as SprintPlan

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-gray-900">Sprint Plan</h2>
        <div className="flex gap-3 text-sm text-gray-500">
          <span>{plan.sprints?.length ?? 0} sprints</span>
          <span>·</span>
          <span>{plan.total_duration_weeks ?? '—'} weeks total</span>
        </div>
      </div>

      {/* Milestones */}
      {plan.milestones?.length > 0 && (
        <div className="bg-brand-light rounded-xl p-4 mb-6">
          <p className="text-xs font-medium text-brand-blue mb-2">Key Milestones</p>
          <div className="flex flex-wrap gap-3">
            {plan.milestones.map((m, i) => (
              <div key={i} className="text-xs bg-white rounded-lg px-3 py-1.5 border border-blue-100">
                <span className="font-medium text-brand-blue">Sprint {m.sprint}:</span>
                <span className="text-gray-600 ml-1">{m.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sprint cards */}
      <div>
        {plan.sprints?.map((sprint, i) => (
          <SprintCard
            key={sprint.number ?? i}
            sprint={sprint}
            isLast={i === plan.sprints.length - 1}
          />
        ))}
      </div>

      {/* Team requirements */}
      {plan.team_requirements?.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-xl p-5 mt-2">
          <h3 className="text-sm font-medium text-gray-500 mb-3">Team Requirements</h3>
          <div className="space-y-2">
            {plan.team_requirements.map((req, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{req.role}</span>
                <div className="flex gap-3 text-gray-500 text-xs">
                  <span>{req.allocation}</span>
                  <span>Sprints: {req.sprints}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
