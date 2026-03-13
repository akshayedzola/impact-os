'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from "@/lib/supabase/client"
import { FileText, Sheet, Download, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface ExportSection {
  key: string
  label: string
  description: string
  available: boolean
}

export default function ExportPage() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState<'docx' | 'xlsx' | null>(null)
  const [lastExport, setLastExport] = useState<{ format: string; timestamp: string } | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('projects')
      .select('id, name, theory_of_change, data_model, module_specs, dashboard_plan, sprint_plan, generation_status')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setProject(data)
        setLoading(false)
      })
  }, [id])

  const sections: ExportSection[] = [
    {
      key: 'theory_of_change',
      label: 'Theory of Change',
      description: 'Activities, outputs, outcomes, impact, indicators',
      available: !!project?.theory_of_change,
    },
    {
      key: 'data_model',
      label: 'Data Model',
      description: `${project?.data_model?.entities?.length ?? 0} entities with fields and relationships`,
      available: !!project?.data_model,
    },
    {
      key: 'module_specs',
      label: 'Module Specifications',
      description: `${project?.module_specs?.modules?.length ?? 0} modules with workflows and automations`,
      available: !!project?.module_specs,
    },
    {
      key: 'dashboard_plan',
      label: 'Dashboard Plan',
      description: `${project?.dashboard_plan?.dashboards?.length ?? 0} dashboards with KPIs and charts`,
      available: !!project?.dashboard_plan,
    },
    {
      key: 'sprint_plan',
      label: 'Sprint Plan',
      description: `${project?.sprint_plan?.sprints?.length ?? 0} sprints with tasks and milestones`,
      available: !!project?.sprint_plan,
    },
  ]

  const availableCount = sections.filter((s) => s.available).length

  async function handleExport(format: 'docx' | 'xlsx') {
    setExporting(format)
    try {
      const res = await fetch(`/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: id }),
      })

      if (!res.ok) {
        const err = await res.json()
        alert(err.error ?? 'Export failed')
        return
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${project.name.replace(/[^a-zA-Z0-9]/g, '_')}_MIS_Blueprint.${format}`
      a.click()
      URL.revokeObjectURL(url)

      setLastExport({ format, timestamp: new Date().toLocaleTimeString() })
    } catch {
      alert('Export failed. Please try again.')
    } finally {
      setExporting(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  const isGenerating = project?.generation_status === 'generating'

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-semibold text-gray-900 text-lg">Export Blueprint</h2>
        <p className="text-sm text-gray-500 mt-1">
          Download your MIS design blueprint as a professional document.
        </p>
      </div>

      {isGenerating && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          Blueprint is still generating — please wait before exporting.
        </div>
      )}

      {/* Content summary */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-gray-900">Content included</h3>
          <Badge variant={availableCount === sections.length ? 'success' : 'secondary'}>
            {availableCount}/{sections.length} sections
          </Badge>
        </div>
        <div className="space-y-2">
          {sections.map((section) => (
            <div key={section.key} className="flex items-start gap-3">
              {section.available ? (
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-gray-300 shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-sm font-medium ${section.available ? 'text-gray-900' : 'text-gray-400'}`}>
                  {section.label}
                </p>
                <p className="text-xs text-gray-500">{section.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* DOCX */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Word Document</p>
              <p className="text-xs text-gray-500">.docx format</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 flex-1">
            Professional report with cover page, all sections formatted with branded headings and tables.
            Ideal for stakeholder presentations and board reports.
          </p>
          <Button
            onClick={() => handleExport('docx')}
            disabled={!!exporting || isGenerating || availableCount === 0}
            className="w-full gap-2"
          >
            {exporting === 'docx' ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
            ) : (
              <><Download className="w-4 h-4" /> Download DOCX</>
            )}
          </Button>
        </div>

        {/* XLSX */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <Sheet className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Excel Workbook</p>
              <p className="text-xs text-gray-500">.xlsx format</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 flex-1">
            6-sheet workbook covering Theory of Change, Data Model, Module Specs, Dashboard KPIs,
            Sprint Plan, and Go-Live Checklists.
          </p>
          <Button
            variant="outline"
            onClick={() => handleExport('xlsx')}
            disabled={!!exporting || isGenerating || availableCount === 0}
            className="w-full gap-2"
          >
            {exporting === 'xlsx' ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
            ) : (
              <><Download className="w-4 h-4" /> Download XLSX</>
            )}
          </Button>
        </div>
      </div>

      {lastExport && (
        <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
          <CheckCircle className="w-4 h-4" />
          {lastExport.format.toUpperCase()} exported at {lastExport.timestamp}
        </div>
      )}

      <div className="text-xs text-gray-400 bg-gray-50 rounded-xl p-4">
        <p className="font-medium text-gray-500 mb-1">Export includes go-live checklists</p>
        <p>Even if checklists haven't been AI-generated, standard go-live checklist items are included in every export.</p>
      </div>
    </div>
  )
}
