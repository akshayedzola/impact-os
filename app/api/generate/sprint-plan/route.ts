import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai, AI_MODEL } from '@/lib/openai/client'
import { SYSTEM_PROMPT } from '@/lib/openai/system-prompt'
import { checkTokenBudget, recordTokenUsage } from '@/lib/openai/token-guard'

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { projectId } = await req.json()
  const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).eq('user_id', user.id).single()
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await checkTokenBudget(user.id, 3000)

  const moduleNames = (project.module_specs as {modules?: {name: string}[]})?.modules?.map((m) => m.name) ?? []
  const dashboardNames = (project.dashboard_plan as {dashboards?: {name: string}[]})?.dashboards?.map((d) => d.name) ?? []

  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Regenerate sprint plan for this MIS implementation.\n\nProgramme: ${project.description}\nTeam size: ${project.team_size}\nModules: ${JSON.stringify(moduleNames)}\nDashboards: ${JSON.stringify(dashboardNames)}\n\nReturn JSON with sprints array (5-7 sprints).` },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 3000,
  })

  const sprintPlan = JSON.parse(response.choices[0].message.content || '{}')
  const tokens = response.usage?.total_tokens ?? 0

  await supabase.from('projects').update({ sprint_plan: sprintPlan, updated_at: new Date().toISOString() }).eq('id', projectId)
  await recordTokenUsage(user.id, tokens)

  return NextResponse.json({ sprint_plan: sprintPlan, tokens_used: tokens })
}
