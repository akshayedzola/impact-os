import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateXlsx } from '@/lib/export/export-xlsx'
import { Project } from '@/types/project'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { projectId } = await req.json()
    if (!projectId) return Response.json({ error: 'projectId required' }, { status: 400 })

    const { data: project, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single()

    if (error || !project) return Response.json({ error: 'Project not found' }, { status: 404 })

    const xlsxBuffer = await generateXlsx(project as Project)
    const fileName = `${project.name.replace(/[^a-zA-Z0-9]/g, '_')}_MIS_Blueprint.xlsx`

    // Log export (non-blocking)
    supabase.from('exports').insert({ project_id: projectId, user_id: user.id, format: 'xlsx' }).then()

    return new Response(xlsxBuffer.buffer as ArrayBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': String(xlsxBuffer.byteLength),
      },
    })
  } catch (err) {
    console.error('XLSX export error:', err)
    return Response.json({ error: 'Export failed' }, { status: 500 })
  }
}
