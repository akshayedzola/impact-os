'use client'

import { useState } from 'react'
import { DataModel, Entity } from '@/types/project'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronRight, Database, Link2 } from 'lucide-react'

const FIELD_TYPE_COLORS: Record<string, string> = {
  'Text': 'bg-gray-100 text-gray-600',
  'Number': 'bg-blue-100 text-blue-700',
  'Date': 'bg-purple-100 text-purple-700',
  'Dropdown': 'bg-amber-100 text-amber-700',
  'Email': 'bg-green-100 text-green-700',
  'Phone': 'bg-green-100 text-green-700',
  'Checkbox': 'bg-orange-100 text-orange-700',
  'File': 'bg-pink-100 text-pink-700',
  'Lookup': 'bg-teal-100 text-teal-700',
  'Formula': 'bg-indigo-100 text-indigo-700',
  'Auto-number': 'bg-slate-100 text-slate-700',
}

function EntityCard({ entity }: { entity: Entity }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-light rounded-lg flex items-center justify-center">
            <Database className="w-4 h-4 text-brand-blue" />
          </div>
          <div className="text-left">
            <p className="font-semibold text-gray-900">{entity.name}</p>
            <p className="text-xs text-gray-500">{entity.fields?.length ?? 0} fields · Phase {entity.phase}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {entity.relationships?.length > 0 && (
            <Badge variant="info" className="text-xs gap-1">
              <Link2 className="w-3 h-3" />{entity.relationships.length} relations
            </Badge>
          )}
          <Badge variant={entity.phase === 1 ? 'success' : 'secondary'}>
            Phase {entity.phase}
          </Badge>
          {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100">
          {entity.description && (
            <p className="text-sm text-gray-600 px-4 pt-3 pb-0">{entity.description}</p>
          )}

          {/* Fields table */}
          {entity.fields?.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs mt-3">
                <thead>
                  <tr className="bg-gray-50 text-gray-500">
                    <th className="text-left px-4 py-2 font-medium">Field</th>
                    <th className="text-left px-4 py-2 font-medium">Type</th>
                    <th className="text-left px-4 py-2 font-medium">Required</th>
                    <th className="text-left px-4 py-2 font-medium">Example</th>
                    <th className="text-left px-4 py-2 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {entity.fields.map((field, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-2 font-medium text-gray-900">{field.name}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${FIELD_TYPE_COLORS[field.type] ?? 'bg-gray-100 text-gray-600'}`}>
                          {field.type}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        {field.required ? (
                          <span className="text-green-600">Yes</span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-gray-500 font-mono">{field.example ?? '—'}</td>
                      <td className="px-4 py-2 text-gray-500 max-w-xs truncate">{field.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Relationships */}
          {entity.relationships?.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-500 mb-2">Relationships</p>
              <div className="space-y-1">
                {entity.relationships.map((rel, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                    <Link2 className="w-3 h-3 text-brand-teal" />
                    <span className="font-medium">{rel.type}</span>
                    <span className="text-brand-blue">→ {rel.related_entity}</span>
                    <span className="text-gray-400">— {rel.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function DataModelViewer({ dataModel }: { dataModel: unknown }) {
  const dm = dataModel as DataModel

  const phase1 = dm.entities?.filter((e) => e.phase === 1) ?? []
  const phase2 = dm.entities?.filter((e) => e.phase === 2) ?? []

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-gray-900">Data Model</h2>
        <div className="flex gap-2">
          <Badge variant="success">Phase 1: {phase1.length} entities</Badge>
          {phase2.length > 0 && <Badge variant="secondary">Phase 2: {phase2.length} entities</Badge>}
        </div>
      </div>

      {dm.hierarchy && (
        <div className="bg-brand-light rounded-xl p-4 mb-6 text-sm text-brand-blue">
          <p className="font-medium mb-1">Entity Hierarchy</p>
          <p>{dm.hierarchy}</p>
        </div>
      )}

      {/* Phase 1 entities */}
      {phase1.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-500 mb-3">Phase 1 — Core Entities</h3>
          <div className="space-y-3">
            {phase1.map((entity, i) => <EntityCard key={i} entity={entity} />)}
          </div>
        </div>
      )}

      {/* Phase 2 entities */}
      {phase2.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Phase 2 — Extended Entities</h3>
          <div className="space-y-3">
            {phase2.map((entity, i) => <EntityCard key={i} entity={entity} />)}
          </div>
        </div>
      )}

      {/* Notes */}
      {dm.notes?.length > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm font-medium text-amber-800 mb-2">Implementation Notes</p>
          <ul className="space-y-1">
            {dm.notes.map((note, i) => (
              <li key={i} className="text-xs text-amber-700 flex gap-2">
                <span>•</span>{note}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
