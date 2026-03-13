'use client'

import { useState } from 'react'
import { ModuleSpec } from '@/types/project'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronRight, Users, GitBranch, Bell } from 'lucide-react'

export function ModuleSpecCard({ module: mod }: { module: ModuleSpec }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 text-sm">{mod.name}</h3>
              <Badge variant={mod.phase === 1 ? 'success' : 'secondary'} className="text-xs">
                Phase {mod.phase}
              </Badge>
            </div>
            <p className="text-xs text-gray-500">{mod.purpose}</p>
          </div>
          {expanded ? <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />}
        </div>

        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {mod.primary_users?.map((u) => (
            <span key={u} className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
              <Users className="w-3 h-3" />{u}
            </span>
          ))}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 divide-y divide-gray-50">
          {/* User Stories */}
          {mod.user_stories?.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium text-gray-500 mb-2">User Stories</p>
              <ul className="space-y-1.5">
                {mod.user_stories.map((story, i) => (
                  <li key={i} className="text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                    {story}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Core Fields */}
          {mod.core_fields?.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium text-gray-500 mb-2">Core Fields</p>
              <div className="flex flex-wrap gap-1.5">
                {mod.core_fields.map((f) => (
                  <span key={f} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{f}</span>
                ))}
              </div>
            </div>
          )}

          {/* Workflows */}
          {mod.workflows?.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
                <GitBranch className="w-3 h-3" /> Workflows
              </p>
              <div className="space-y-2">
                {mod.workflows.map((wf, i) => (
                  <div key={i} className="text-xs bg-gray-50 rounded-lg p-3">
                    <p className="font-medium text-gray-700">{wf.name}</p>
                    <p className="text-gray-500">Trigger: {wf.trigger}</p>
                    {wf.actions?.map((a, j) => (
                      <p key={j} className="text-gray-500 pl-2">→ {a}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Automations */}
          {mod.automations?.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
                <Bell className="w-3 h-3" /> Automations
              </p>
              <div className="space-y-1.5">
                {mod.automations.map((auto, i) => (
                  <div key={i} className="text-xs flex gap-2">
                    <span className="bg-purple-100 text-purple-700 px-1.5 rounded capitalize shrink-0">{auto.type}</span>
                    <span className="text-gray-600">{auto.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Permissions */}
          {mod.permissions && (
            <div className="p-4">
              <p className="text-xs font-medium text-gray-500 mb-2">Permissions</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(mod.permissions).map(([action, roles]) => (
                  <div key={action}>
                    <span className="text-gray-400 capitalize">{action}: </span>
                    <span className="text-gray-700">{(roles as string[]).join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Edge Cases */}
          {mod.edge_cases?.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium text-gray-500 mb-2">Edge Cases</p>
              <ul className="space-y-1">
                {mod.edge_cases.map((ec, i) => (
                  <li key={i} className="text-xs text-amber-700 flex gap-1.5">
                    <span className="shrink-0">⚠</span>{ec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
