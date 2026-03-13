import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai, AI_MODEL } from '@/lib/openai/client'
import { SYSTEM_PROMPT } from '@/lib/openai/system-prompt'
import { checkTokenBudget, recordTokenUsage, TokenLimitError } from '@/lib/openai/token-guard'
import { detectOutputType } from '@/lib/utils'

export const maxDuration = 60

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { messages, projectId } = await req.json()

  // Check token budget before calling OpenAI
  try {
    await checkTokenBudget(user.id, 2500)
  } catch (err) {
    if (err instanceof TokenLimitError) {
      return NextResponse.json({ error: err.message }, { status: 429 })
    }
    throw err
  }

  // Fetch project for context
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  // Build context-aware system prompt
  const contextPrompt = `${SYSTEM_PROMPT}

## CURRENT PROJECT CONTEXT
- Project name: ${project?.name ?? 'New Project'}
- Programme description: ${project?.description ?? 'Not yet provided'}
- Sector: ${project?.sector ?? 'Not specified'}
- Organisation type: ${project?.organisation_type ?? 'Not specified'}
- Country: ${project?.country ?? 'Not specified'}
- Team size: ${project?.team_size ?? 'Not specified'}

${project?.theory_of_change ? `## EXISTING THEORY OF CHANGE\n${JSON.stringify(project.theory_of_change).slice(0, 1000)}` : ''}
${project?.data_model ? `## EXISTING DATA MODEL (summary)\n${JSON.stringify((project.data_model as {entities?: unknown[]}).entities?.slice(0, 3)).slice(0, 800)}...` : ''}
${project?.module_specs ? `## EXISTING MODULE SPECS (first 2)\n${JSON.stringify((project.module_specs as {modules?: unknown[]}).modules?.slice(0, 2)).slice(0, 800)}...` : ''}
${project?.dashboard_plan ? `## EXISTING DASHBOARDS\n${JSON.stringify((project.dashboard_plan as {dashboards?: {name: string}[]}).dashboards?.map((d) => d.name))}` : ''}`

  // Save user message
  const lastUserMessage = messages[messages.length - 1]
  await supabase.from('chat_messages').insert({
    project_id: projectId,
    role: 'user',
    content: lastUserMessage.content,
  })

  // Create a ReadableStream for streaming response
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      let fullContent = ''

      try {
        const completion = await openai.chat.completions.create({
          model: AI_MODEL,
          stream: true,
          messages: [
            { role: 'system', content: contextPrompt },
            ...messages.slice(-10), // Keep last 10 messages for context
          ],
          temperature: 0.7,
          max_tokens: 2000,
        })

        for await (const chunk of completion) {
          const delta = chunk.choices[0]?.delta?.content ?? ''
          if (delta) {
            fullContent += delta
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: delta })}\n\n`))
          }

          // Check if done
          if (chunk.choices[0]?.finish_reason === 'stop') {
            // Try to detect and save structured JSON output
            const jsonMatch = fullContent.match(/```json\n([\s\S]*?)\n```/)
            if (jsonMatch) {
              try {
                const parsed = JSON.parse(jsonMatch[1])
                const updateField = detectOutputType(parsed)
                if (updateField) {
                  await supabase
                    .from('projects')
                    .update({ [updateField]: parsed, updated_at: new Date().toISOString() })
                    .eq('id', projectId)
                }
              } catch {
                // Not valid JSON, ignore
              }
            }

            // Save assistant message
            await supabase.from('chat_messages').insert({
              project_id: projectId,
              role: 'assistant',
              content: fullContent,
            })

            // Record approximate tokens (estimate: 4 chars ≈ 1 token)
            const estimatedTokens = Math.ceil((contextPrompt.length + fullContent.length) / 4)
            await recordTokenUsage(user.id, estimatedTokens)
          }
        }

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Stream error'
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}

export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')
  if (!projectId) return NextResponse.json({ error: 'projectId required' }, { status: 400 })

  const { data } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })
    .limit(100)

  return NextResponse.json(data ?? [])
}
