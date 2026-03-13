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

  const dmSummary = JSON.stringify(project.data_model).slice(0, 2000)

  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Regenerate module specifications for this MIS.\n\nProgramme: ${project.description}\nData Model: ${dmSummary}\n\nReturn JSON with modules array.` },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 3000,
  })

  const moduleSpecs = JSON.parse(response.choices[0].message.content || '{}')
  const tokens = response.usage?.total_tokens ?? 0

  await supabase.from('projects').update({ module_specs: moduleSpecs, updated_at: new Date().toISOString() }).eq('id', projectId)
  await recordTokenUsage(user.id, tokens)

  return NextResponse.json({ module_specs: moduleSpecs, tokens_used: tokens })
}
