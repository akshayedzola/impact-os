'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from "@/lib/supabase/client"
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BookOpen, Users, BarChart3, Clock, ArrowRight, Loader2 } from 'lucide-react'

interface Template {
  id: string
  name: string
  sector: string
  description: string
  preview_data: {
    entities?: number
    modules?: number
    dashboards?: number
    sprints?: number
    highlights?: string[]
  }
}

const SECTOR_COLORS: Record<string, string> = {
  livelihoods: 'bg-amber-100 text-amber-700',
  education: 'bg-blue-100 text-blue-700',
  fundraising: 'bg-purple-100 text-purple-700',
  health: 'bg-green-100 text-green-700',
}

const SECTOR_ICONS: Record<string, typeof BookOpen> = {
  livelihoods: Users,
  education: BookOpen,
  fundraising: BarChart3,
}

export default function TemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('templates')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setTemplates(data ?? [])
        setLoading(false)
      })
  }, [])

  async function useTemplate(template: Template) {
    setCreating(template.id)
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // Create project from template
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: `${template.name} — My Project`,
        description: template.description,
        sector: template.sector as any,
        status: 'draft',
        generation_status: 'idle',
      })
      .select()
      .single()

    if (error || !project) {
      alert('Failed to create project from template')
      setCreating(null)
      return
    }

    // Log template usage
    await supabase.from('exports').insert({
      project_id: project.id,
      user_id: user.id,
      format: 'template',
    })

    router.push(`/projects/${project.id}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
        <p className="text-gray-500 mt-1">
          Start with a pre-built MIS blueprint for your sector. Customise with AI after creation.
        </p>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No templates available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.map((template) => {
            const Icon = SECTOR_ICONS[template.sector] ?? BookOpen
            const preview = template.preview_data ?? {}

            return (
              <Card key={template.id} className="flex flex-col overflow-hidden border-gray-100 hover:shadow-md transition-shadow">
                {/* Top accent */}
                <div className="h-1 bg-brand-blue" />

                <div className="p-5 flex-1 flex flex-col">
                  {/* Icon + sector */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-brand-light rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-blue" />
                    </div>
                    <Badge className={SECTOR_COLORS[template.sector] ?? 'bg-gray-100 text-gray-600'}>
                      {template.sector}
                    </Badge>
                  </div>

                  <h2 className="font-semibold text-gray-900 mb-1">{template.name}</h2>
                  <p className="text-sm text-gray-500 mb-4 flex-1">{template.description}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {preview.entities != null && (
                      <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                        <p className="text-lg font-bold text-gray-800">{preview.entities}</p>
                        <p className="text-xs text-gray-500">Entities</p>
                      </div>
                    )}
                    {preview.modules != null && (
                      <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                        <p className="text-lg font-bold text-gray-800">{preview.modules}</p>
                        <p className="text-xs text-gray-500">Modules</p>
                      </div>
                    )}
                    {preview.dashboards != null && (
                      <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                        <p className="text-lg font-bold text-gray-800">{preview.dashboards}</p>
                        <p className="text-xs text-gray-500">Dashboards</p>
                      </div>
                    )}
                    {preview.sprints != null && (
                      <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                        <Clock className="w-3.5 h-3.5 text-gray-400 mx-auto mb-0.5" />
                        <p className="text-xs text-gray-500">{preview.sprints} sprints</p>
                      </div>
                    )}
                  </div>

                  {/* Highlights */}
                  {(preview.highlights?.length ?? 0) > 0 && (
                    <ul className="space-y-1 mb-4">
                      {(preview.highlights ?? []).map((h, i) => (
                        <li key={i} className="text-xs text-gray-600 flex gap-1.5">
                          <span className="text-brand-teal shrink-0">✓</span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}

                  <Button
                    onClick={() => useTemplate(template)}
                    disabled={creating === template.id}
                    className="w-full gap-2 mt-auto"
                  >
                    {creating === template.id ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Creating project…</>
                    ) : (
                      <>Use this template <ArrowRight className="w-4 h-4" /></>
                    )}
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <div className="mt-8 bg-brand-light rounded-xl p-5">
        <p className="text-sm font-medium text-brand-blue mb-1">Want a custom template?</p>
        <p className="text-sm text-gray-600">
          Create a project from scratch using our AI wizard, then use the Chat tab to refine it to your exact needs.
        </p>
      </div>
    </div>
  )
}
