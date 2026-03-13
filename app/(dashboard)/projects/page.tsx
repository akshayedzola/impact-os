import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/project/ProjectCard'
import { Project } from '@/types/project'
import { Plus, FolderOpen } from 'lucide-react'

export default async function ProjectsPage() {
  const isDev = process.env.NODE_ENV === 'development' &&
    (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project'))

  let projects: Project[] = []

  if (!isDev) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
      projects = data ?? []
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-500 mt-1">All your MIS blueprints</p>
        </div>
        <Link href="/projects/new">
          <Button variant="brand" className="gap-2">
            <Plus className="w-4 h-4" /> New Project
          </Button>
        </Link>
      </div>

      {projects.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-brand-light rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-8 h-8 text-brand-blue" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No projects yet</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
            Start by creating a new MIS blueprint for your programme.
          </p>
          <Link href="/projects/new">
            <Button variant="brand" className="gap-2">
              <Plus className="w-4 h-4" /> Create first project
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
