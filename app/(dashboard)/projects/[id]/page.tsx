'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Project } from '@/types/project'
import { DEMO_PROJECT } from '@/lib/demo-project'
import { DEMO_TRRAIN } from '@/lib/demo-trrain'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { DataModelViewer } from '@/components/project/DataModelViewer'
import { ModuleSpecCard } from '@/components/project/ModuleSpecCard'
import { DashboardWireframe } from '@/components/project/DashboardWireframe'
import { SprintTimeline } from '@/components/project/SprintTimeline'
import {
  ChevronRight, Database, FileText, BarChart3, Zap,
  MessageSquare, Download, RefreshCw, Loader2, CheckCircle2,
} from 'lucide-react'
import { STATUS_COLORS, SECTORS } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [regenerating, setRegenerating] = useState<string | null>(null)

  const loadProject = useCallback(async () => {
    if (id === 'demo') {
      setProject(DEMO_PROJECT)
      setLoading(false)
      return
    }
    if (id === 'trrain') {
      setProject(DEMO_TRRAIN)
      setLoading(false)
      return
    }
    const supabase = createClient()
    const { data } = await supabase.from('projects').select('*').eq('id', id).single()
    if (data) setProject(data)
    setLoading(false)
  }, [id])

  useEffect(() => {
    loadProject()
  }, [loadProject])

  // Poll while generating
  useEffect(() => {
    if (project?.generation_status !== 'generating') return
    const interval = setInterval(loadProject, 3000)
    return () => clearInterval(interval)
  }, [project?.generation_status, loadProject])

  async function regenerateSection(section: string) {
    if (!project) return
    setRegenerating(section)
    try {
      const res = await fetch(`/api/generate/${section}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error)
      }
      toast.success('Section regenerated!')
      await loadProject()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to regenerate')
    } finally {
      setRegenerating(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin text-brand-blue" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Project not found.</p>
        <Link href="/dashboard/projects" className="text-brand-blue hover:underline mt-2 block">
          Back to projects
        </Link>
      </div>
    )
  }

  const isGenerating = project.generation_status === 'generating'
  const sectorLabel = SECTORS.find((s) => s.value === project.sector)?.label ?? project.sector

  const sections = [
    { key: 'data_model', label: 'Data Model', apiPath: 'data-model', icon: Database },
    { key: 'module_specs', label: 'Module Specs', apiPath: 'modules', icon: FileText },
    { key: 'dashboard_plan', label: 'Dashboards', apiPath: 'dashboards', icon: BarChart3 },
    { key: 'sprint_plan', label: 'Sprint Plan', apiPath: 'sprint-plan', icon: Zap },
  ] as const

  return (
    <div className="flex flex-col h-full">
      {/* Project header */}
      <div className="bg-white border-b border-gray-100 px-8 py-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <Link href="/dashboard/projects" className="hover:text-gray-900">Projects</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-900 font-medium">{project.name}</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900">{project.name}</h1>
              <Badge className={STATUS_COLORS[project.status]}>
                {isGenerating ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Generating...
                  </span>
                ) : project.status.replace('_', ' ')}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {sectorLabel} · {project.country ?? 'No country set'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={`/dashboard/projects/${id}/export`}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Download className="w-3.5 h-3.5" /> Export
              </Button>
            </Link>
          </div>
        </div>

        {/* Generation progress */}
        {isGenerating && (
          <div className="mt-3 bg-blue-50 rounded-lg px-4 py-2.5 flex items-center gap-3 text-sm text-blue-700">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>Generating your MIS blueprint... This takes 4-8 minutes. You can leave this page and come back.</span>
          </div>
        )}

        {project.generation_status === 'error' && (
          <div className="mt-3 bg-red-50 rounded-lg px-4 py-2.5 text-sm text-red-700">
            Generation failed: {project.generation_error ?? 'Unknown error'}. Try regenerating individual sections below.
          </div>
        )}

        {/* Section status pills */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          {sections.map(({ key, label, icon: Icon }) => {
            const done = project[key] !== null
            return (
              <div key={key} className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
                done ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400'
              }`}>
                {done ? <CheckCircle2 className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                {label}
              </div>
            )
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="overview" className="h-full flex flex-col">
          <div className="bg-white border-b border-gray-100 px-8">
            <TabsList className="h-auto bg-transparent p-0 gap-1">
              {[
                { value: 'overview', label: 'Overview' },
                { value: 'chat', label: 'Chat', icon: MessageSquare },
                { value: 'data-model', label: 'Data Model', icon: Database },
                { value: 'modules', label: 'Modules', icon: FileText },
                { value: 'dashboards', label: 'Dashboards', icon: BarChart3 },
                { value: 'sprints', label: 'Sprint Plan', icon: Zap },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-brand-blue data-[state=active]:text-brand-blue data-[state=active]:shadow-none rounded-none px-4 py-3 text-sm font-medium text-gray-500 hover:text-gray-700"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="flex-1 overflow-auto">
            {/* Overview Tab */}
            <TabsContent value="overview" className="p-8 m-0">
              <div className="max-w-4xl">
                <h2 className="font-semibold text-gray-900 mb-4">Project Overview</h2>

                {project.description && (
                  <div className="bg-white border border-gray-100 rounded-xl p-5 mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Programme Description</h3>
                    <p className="text-gray-700 text-sm">{project.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: 'Entities', value: (project.data_model as {entities?: unknown[]})?.entities?.length ?? '—', icon: Database },
                    { label: 'Modules', value: (project.module_specs as {modules?: unknown[]})?.modules?.length ?? '—', icon: FileText },
                    { label: 'Dashboards', value: (project.dashboard_plan as {dashboards?: unknown[]})?.dashboards?.length ?? '—', icon: BarChart3 },
                    { label: 'Sprints', value: (project.sprint_plan as {sprints?: unknown[]})?.sprints?.length ?? '—', icon: Zap },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                        <stat.icon className="w-3.5 h-3.5" />
                        {stat.label}
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* ToC summary */}
                {project.theory_of_change && (
                  <div className="bg-white border border-gray-100 rounded-xl p-5 mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-3">Theory of Change</h3>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      {(['activities', 'outputs', 'outcomes', 'impact'] as const).map((level) => {
                        const toc = project.theory_of_change as unknown as Record<string, unknown>
                        const val = toc?.[level]
                        return (
                          <div key={level}>
                            <p className="font-medium text-gray-700 capitalize mb-2">{level}</p>
                            {Array.isArray(val) ? (
                              <ul className="space-y-1">
                                {(val as string[]).slice(0, 3).map((item, i) => (
                                  <li key={i} className="text-xs text-gray-500 flex gap-1.5">
                                    <span className="text-brand-teal mt-0.5">•</span>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-gray-500">{String(val)}</p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Regenerate sections */}
                <div className="bg-white border border-gray-100 rounded-xl p-5">
                  <h3 className="text-sm font-medium text-gray-500 mb-3">Regenerate sections</h3>
                  <div className="flex flex-wrap gap-2">
                    {sections.map(({ key, label, apiPath, icon: Icon }) => (
                      <Button
                        key={key}
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={!!regenerating || isGenerating}
                        onClick={() => regenerateSection(apiPath)}
                      >
                        {regenerating === apiPath ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                        <Icon className="w-3.5 h-3.5" />
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Chat Tab */}
            <TabsContent value="chat" className="h-full m-0">
              <div className="h-[calc(100vh-220px)]">
                <ChatWindow projectId={id} />
              </div>
            </TabsContent>

            {/* Data Model Tab */}
            <TabsContent value="data-model" className="p-8 m-0">
              {project.data_model ? (
                <DataModelViewer dataModel={project.data_model} />
              ) : (
                <EmptySection label="Data Model" isGenerating={isGenerating} />
              )}
            </TabsContent>

            {/* Modules Tab */}
            <TabsContent value="modules" className="p-8 m-0">
              {project.module_specs ? (
                <div className="max-w-5xl">
                  <h2 className="font-semibold text-gray-900 mb-4">Module Specifications</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {(project.module_specs as {modules?: unknown[]}).modules?.map((mod, i) => (
                      <ModuleSpecCard key={i} module={mod as Parameters<typeof ModuleSpecCard>[0]['module']} />
                    ))}
                  </div>
                </div>
              ) : (
                <EmptySection label="Module Specs" isGenerating={isGenerating} />
              )}
            </TabsContent>

            {/* Dashboards Tab */}
            <TabsContent value="dashboards" className="p-8 m-0">
              {project.dashboard_plan ? (
                <div className="max-w-5xl">
                  <h2 className="font-semibold text-gray-900 mb-4">Dashboard Plan</h2>
                  <div className="space-y-6">
                    {(project.dashboard_plan as {dashboards?: unknown[]}).dashboards?.map((dash, i) => (
                      <DashboardWireframe key={i} dashboard={dash as Parameters<typeof DashboardWireframe>[0]['dashboard']} />
                    ))}
                  </div>
                </div>
              ) : (
                <EmptySection label="Dashboard Plan" isGenerating={isGenerating} />
              )}
            </TabsContent>

            {/* Sprint Plan Tab */}
            <TabsContent value="sprints" className="p-8 m-0">
              {project.sprint_plan ? (
                <SprintTimeline sprintPlan={project.sprint_plan} />
              ) : (
                <EmptySection label="Sprint Plan" isGenerating={isGenerating} />
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}

function EmptySection({ label, isGenerating }: { label: string; isGenerating: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {isGenerating ? (
        <>
          <Loader2 className="w-8 h-8 text-brand-blue animate-spin mb-3" />
          <p className="text-gray-500">Generating {label}...</p>
        </>
      ) : (
        <>
          <p className="text-gray-400 mb-2">{label} not generated yet.</p>
          <p className="text-sm text-gray-400">Use the regenerate button on the Overview tab.</p>
        </>
      )}
    </div>
  )
}
