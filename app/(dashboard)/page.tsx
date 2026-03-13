import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/project/ProjectCard'
import { Project } from '@/types/project'
import { Plus, Sparkles, Database, BarChart3, FileText } from 'lucide-react'

export default async function DashboardHome() {
  const isDev = process.env.NODE_ENV === 'development' &&
    (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project'))

  let projects: Project[] = []
  let tokensUsed = 0

  if (!isDev) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(6)
      projects = data ?? []

      const { data: tokenUsage } = await supabase
        .from('token_usage')
        .select('tokens_used')
        .eq('user_id', user.id)
        .eq('date', new Date().toISOString().split('T')[0])
        .single()
      tokensUsed = tokenUsage?.tokens_used ?? 0
    }
  }

  const tokenLimit = 100000
  const tokenPct = Math.round((tokensUsed / tokenLimit) * 100)

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Welcome header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Design and manage your MIS blueprints</p>
        </div>
        <Link href="/projects/new">
          <Button variant="brand" className="gap-2">
            <Plus className="w-4 h-4" /> New Project
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <FileText className="w-4 h-4" /> Projects
          </div>
          <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <Database className="w-4 h-4" /> Completed
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {projects.filter((p) => p.status === 'completed').length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 col-span-2">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-2 text-gray-500">
              <Sparkles className="w-4 h-4" /> AI tokens today
            </div>
            <span className="text-gray-500">{tokensUsed.toLocaleString()} / {tokenLimit.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                tokenPct > 80 ? 'bg-red-400' : tokenPct > 60 ? 'bg-amber-400' : 'bg-brand-teal'
              }`}
              style={{ width: `${Math.min(tokenPct, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">Resets at midnight UTC</p>
        </div>
      </div>

      {/* Recent Projects */}
      {projects.length > 0 ? (
        <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent projects</h2>
            <Link href="/projects" className="text-sm text-brand-blue hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-brand-light rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-brand-blue" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Create your first MIS blueprint</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
            Describe your programme and get a complete MIS design — data model, dashboards, and sprint plan — in 30 minutes.
          </p>
          <Link href="/projects/new">
            <Button variant="brand" className="gap-2">
              <Plus className="w-4 h-4" /> Start new project
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
