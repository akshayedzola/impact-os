import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai, AI_MODEL } from '@/lib/openai/client'
import { SYSTEM_PROMPT } from '@/lib/openai/system-prompt'
import { checkTokenBudget, recordTokenUsage } from '@/lib/openai/token-guard'

export const maxDuration = 300 // 5 min timeout for full generation

async function callAI(prompt: string, systemPrompt: string, maxTokens = 2000) {
  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: maxTokens,
  })
  return {
    content: JSON.parse(response.choices[0].message.content || '{}'),
    tokens: response.usage?.total_tokens ?? 0,
  }
}

function truncateJSON(obj: unknown, maxChars = 3000): string {
  const str = JSON.stringify(obj)
  return str.length > maxChars ? str.slice(0, maxChars) + '...(truncated)' : str
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { projectId, scope = ['data_model', 'module_specs', 'dashboard_plan', 'sprint_plan'] } = await req.json()

  // Fetch project
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (projectError || !project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

  // Estimated tokens: ~2000 per step × up to 5 steps
  await checkTokenBudget(user.id, 12000)

  // Mark as generating
  await supabase.from('projects').update({ generation_status: 'generating', status: 'in_progress' }).eq('id', projectId)

  const context = `Programme: ${project.description || 'Not provided'}
Sector: ${project.sector || 'Not specified'}
Organisation type: ${project.organisation_type || 'Not specified'}
Country: ${project.country || 'Not specified'}
Team size: ${project.team_size || 'Not specified'}
Current data method: ${project.current_data_method || 'Not specified'}
Funder reporting: ${project.funder_reporting || 'Not specified'}`

  let totalTokens = 0
  const updates: Record<string, unknown> = {}

  try {
    // Step 1: Theory of Change
    const tocResult = await callAI(
      `Generate a Theory of Change for this nonprofit programme.

${context}

Return JSON with exactly this structure:
{
  "activities": ["string array of key programme activities"],
  "outputs": ["string array of direct outputs"],
  "outcomes": ["string array of medium-term outcomes"],
  "impact": "string - the long-term impact goal",
  "indicators": [
    {
      "level": "output|outcome|impact",
      "indicator": "indicator name",
      "data_points": ["what data to collect"],
      "frequency": "how often to measure"
    }
  ]
}`,
      SYSTEM_PROMPT,
      1500
    )
    updates.theory_of_change = tocResult.content
    totalTokens += tocResult.tokens

    // Step 2: Data Model
    if (scope.includes('data_model')) {
      const dmResult = await callAI(
        `Generate a complete data model for this nonprofit MIS.

${context}
Theory of Change: ${truncateJSON(tocResult.content, 1500)}

Return JSON with this structure:
{
  "entities": [
    {
      "name": "EntityName",
      "description": "What this entity represents",
      "phase": 1,
      "fields": [
        {
          "name": "Field Name",
          "type": "Text|Number|Date|Dropdown|Email|Phone|Checkbox|File|Lookup|Formula|Auto-number",
          "required": true,
          "validation": "validation rule or null",
          "related_entity": "related entity name or null",
          "relationship_type": "One-to-Many|Many-to-Many|Lookup|null",
          "description": "what this field captures",
          "example": "example value"
        }
      ],
      "relationships": [
        {
          "related_entity": "EntityName",
          "type": "One-to-Many|Many-to-Many|Lookup",
          "description": "relationship description"
        }
      ]
    }
  ],
  "hierarchy": "Description of main entity hierarchy",
  "notes": ["implementation notes array"]
}

Rules: 8-12 entities, always include standard fields (ID, Status, Created Date), use programme's own terminology.`,
        SYSTEM_PROMPT,
        2500
      )
      updates.data_model = dmResult.content
      totalTokens += dmResult.tokens
    }

    // Step 3: Module Specs
    if (scope.includes('module_specs')) {
      const moduleResult = await callAI(
        `Generate module specifications for this nonprofit MIS.

${context}
Data Model (summary): ${truncateJSON(updates.data_model, 1200)}

Return JSON:
{
  "modules": [
    {
      "name": "Module Name",
      "purpose": "1-2 sentence purpose",
      "primary_users": ["roles"],
      "phase": 1,
      "user_stories": ["As a [role], I want to [action] so that [benefit]"],
      "core_fields": ["field names"],
      "workflows": [{"name": "string", "trigger": "string", "actions": ["step"], "conditions": null}],
      "automations": [{"name": "string", "type": "notification|calculation|status_update|assignment", "description": "string"}],
      "permissions": {"view": ["roles"], "create": ["roles"], "edit": ["roles"], "delete": ["roles"]},
      "edge_cases": ["edge case descriptions"],
      "dependencies": ["dependent module names"]
    }
  ]
}

Include 1 module per core entity from the data model. 3-5 user stories each.`,
        SYSTEM_PROMPT,
        2500
      )
      updates.module_specs = moduleResult.content
      totalTokens += moduleResult.tokens
    }

    // Step 4: Dashboard Plan
    if (scope.includes('dashboard_plan')) {
      const dashResult = await callAI(
        `Generate a dashboard plan for this nonprofit MIS.

${context}
Data Model entities: ${truncateJSON((updates.data_model as { entities?: unknown[] })?.entities?.map((e: unknown) => (e as { name?: string }).name) ?? [], 500)}

Return JSON:
{
  "dashboards": [
    {
      "name": "Dashboard Name",
      "audience": "Who uses this",
      "purpose": "What it answers",
      "key_questions": ["question 1", "question 2"],
      "layout": {
        "row_1_kpi_cards": [{"label": "KPI Name", "formula": "COUNT(...)", "format": "number|percentage|currency", "comparison": "vs_target|vs_previous_period|none"}],
        "row_2_charts": [{"title": "Chart Title", "chart_type": "horizontal_bar|vertical_bar|line|donut|gauge|funnel|stacked_bar", "data_source": "what data", "dimensions": "group by", "measures": "metric"}],
        "row_3_charts": [{"title": "string", "chart_type": "string", "data_source": "string"}],
        "row_4_table": {"title": "string", "columns": ["col1"], "default_sort": "field", "row_limit": 20}
      },
      "filters": ["filter options"],
      "refresh_frequency": "real-time|daily|weekly",
      "rag_indicators": [{"metric": "string", "green": "condition", "amber": "condition", "red": "condition"}]
    }
  ]
}

Generate 4-5 dashboards: Admin/Overview, Programme, Partner/Beneficiary, Volunteer/Activity, Impact/Outcomes.`,
        SYSTEM_PROMPT,
        2500
      )
      updates.dashboard_plan = dashResult.content
      totalTokens += dashResult.tokens
    }

    // Step 5: Sprint Plan
    if (scope.includes('sprint_plan')) {
      const sprintResult = await callAI(
        `Generate a sprint plan for implementing this nonprofit MIS.

${context}
Modules to build: ${truncateJSON((updates.module_specs as { modules?: unknown[] })?.modules?.map((m: unknown) => (m as { name?: string }).name) ?? [], 500)}
Dashboards: ${truncateJSON((updates.dashboard_plan as { dashboards?: unknown[] })?.dashboards?.map((d: unknown) => (d as { name?: string }).name) ?? [], 300)}

Return JSON:
{
  "sprints": [
    {
      "number": 1,
      "name": "Sprint Name",
      "duration_weeks": 2,
      "goal": "Sprint goal",
      "modules": ["module names"],
      "tasks": [{"task": "task description", "category": "configuration|development|testing|training|migration", "estimated_hours": 8, "owner_role": "role"}],
      "deliverables": ["deliverable 1"],
      "testing_criteria": ["test 1"],
      "review_checkpoint": "What to demo",
      "dependencies": ["sprint numbers or none"],
      "risks": ["risk description"]
    }
  ],
  "total_duration_weeks": 12,
  "team_requirements": [{"role": "string", "allocation": "percentage", "sprints": "all or sprint numbers"}],
  "milestones": [{"name": "string", "sprint": 1, "description": "string"}]
}

5-7 sprints. Sprint 1 = data model setup. Last sprint = go-live + hyper-care.`,
        SYSTEM_PROMPT,
        2500
      )
      updates.sprint_plan = sprintResult.content
      totalTokens += sprintResult.tokens
    }

    // Save all generated content
    await supabase.from('projects').update({
      ...updates,
      generation_status: 'done',
      status: 'completed',
      updated_at: new Date().toISOString(),
    }).eq('id', projectId)

    // Record token usage
    await recordTokenUsage(user.id, totalTokens)

    return NextResponse.json({ success: true, tokens_used: totalTokens, ...updates })

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Generation failed'
    await supabase.from('projects').update({
      generation_status: 'error',
      generation_error: msg,
    }).eq('id', projectId)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
