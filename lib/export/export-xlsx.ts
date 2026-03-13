import ExcelJS from 'exceljs'
import { Project } from '@/types/project'

const BRAND_BLUE = '1B4F72'
const BRAND_TEAL = '148F77'
const LIGHT_BLUE = 'D6EAF8'
const LIGHT_TEAL = 'D1F2EB'

function applyHeaderStyle(cell: ExcelJS.Cell, bgColor = BRAND_BLUE) {
  cell.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${bgColor}` } }
  cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
  cell.border = {
    top: { style: 'thin' },
    bottom: { style: 'thin' },
    left: { style: 'thin' },
    right: { style: 'thin' },
  }
}

function applyDataStyle(cell: ExcelJS.Cell, shade = false) {
  cell.font = { name: 'Arial', size: 10 }
  if (shade) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8F9FA' } } as ExcelJS.Fill
  cell.alignment = { vertical: 'top', wrapText: true }
  cell.border = {
    top: { style: 'hair' },
    bottom: { style: 'hair' },
    left: { style: 'thin' },
    right: { style: 'thin' },
  }
}

function addSheetHeader(sheet: ExcelJS.Worksheet, title: string, subtitle: string) {
  const titleRow = sheet.addRow([title])
  titleRow.getCell(1).font = { name: 'Arial', bold: true, size: 16, color: { argb: `FF${BRAND_BLUE}` } }
  titleRow.height = 30

  const subRow = sheet.addRow([subtitle])
  subRow.getCell(1).font = { name: 'Arial', size: 11, color: { argb: 'FF6C757D' } }
  subRow.height = 20

  sheet.addRow([]) // spacer
}

export async function generateXlsx(project: Project): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'ImpactOS'
  wb.created = new Date()
  wb.title = `${project.name} — MIS Blueprint`

  // ── Sheet 1: Theory of Change ───────────────────────────────────────────────
  const tocSheet = wb.addWorksheet('Theory of Change', { properties: { tabColor: { argb: `FF${BRAND_BLUE}` } } })
  tocSheet.columns = [
    { key: 'type', header: 'Type', width: 18 },
    { key: 'content', header: 'Content', width: 60 },
  ]
  addSheetHeader(tocSheet, 'Theory of Change', project.name)

  const toc = project.theory_of_change
  if (toc) {
    const categories = [
      { label: 'Activities', items: toc.activities ?? [] },
      { label: 'Outputs', items: toc.outputs ?? [] },
      { label: 'Outcomes', items: toc.outcomes ?? [] },
      { label: 'Impact', items: [toc.impact ?? ''] },
    ]

    for (const cat of categories) {
      for (const item of cat.items) {
        const row = tocSheet.addRow({ type: cat.label, content: item })
        applyDataStyle(row.getCell(1))
        applyDataStyle(row.getCell(2))
      }
    }

    if (toc.indicators?.length) {
      tocSheet.addRow([])
      const indHeader = tocSheet.addRow(['Level', 'Indicator', 'Data Points', 'Frequency'])
      ;['A', 'B', 'C', 'D'].forEach((col) => applyHeaderStyle(tocSheet.getCell(`${col}${indHeader.number}`), BRAND_TEAL))
      tocSheet.getColumn('C').width = 40
      tocSheet.getColumn('D').width = 18

      toc.indicators.forEach((ind, i) => {
        const row = tocSheet.addRow([ind.level, ind.indicator, ind.data_points?.join(', ') ?? '', ind.frequency])
        ;[1, 2, 3, 4].forEach((c) => applyDataStyle(row.getCell(c), i % 2 === 0))
      })
    }
  } else {
    tocSheet.addRow(['No Theory of Change generated yet.'])
  }

  // ── Sheet 2: Data Model ─────────────────────────────────────────────────────
  const dmSheet = wb.addWorksheet('Data Model', { properties: { tabColor: { argb: `FF${BRAND_TEAL}` } } })
  addSheetHeader(dmSheet, 'Data Model', project.name)
  const dmCols = ['Entity', 'Phase', 'Field Name', 'Field Type', 'Required', 'Description', 'Example', 'Related Entity']
  const dmHeaderRow = dmSheet.addRow(dmCols)
  dmSheet.columns = [
    { key: 'entity', width: 20 },
    { key: 'phase', width: 10 },
    { key: 'field_name', width: 22 },
    { key: 'field_type', width: 16 },
    { key: 'required', width: 12 },
    { key: 'description', width: 40 },
    { key: 'example', width: 20 },
    { key: 'related_entity', width: 20 },
  ]
  dmCols.forEach((_, idx) => applyHeaderStyle(dmHeaderRow.getCell(idx + 1)))

  const entities = project.data_model?.entities ?? []
  let rowIdx = 0
  for (const entity of entities) {
    for (const field of entity.fields ?? []) {
      const row = dmSheet.addRow([
        entity.name,
        `Phase ${entity.phase}`,
        field.name,
        field.type,
        field.required ? 'Yes' : 'No',
        field.description ?? '',
        field.example ?? '',
        field.related_entity ?? '',
      ])
      ;[1, 2, 3, 4, 5, 6, 7, 8].forEach((c) => applyDataStyle(row.getCell(c), rowIdx % 2 === 0))
      rowIdx++
    }
  }

  if (entities.length === 0) dmSheet.addRow(['No data model generated yet.'])

  // ── Sheet 3: Module Specs ───────────────────────────────────────────────────
  const modSheet = wb.addWorksheet('Module Specs', { properties: { tabColor: { argb: 'FF6F42C1' } } })
  addSheetHeader(modSheet, 'Module Specifications', project.name)
  const modCols = ['Module Name', 'Phase', 'Purpose', 'Primary Users', 'User Stories', 'Core Fields', 'Edge Cases']
  const modHeaderRow = modSheet.addRow(modCols)
  modSheet.columns = [
    { key: 'name', width: 22 },
    { key: 'phase', width: 10 },
    { key: 'purpose', width: 40 },
    { key: 'users', width: 25 },
    { key: 'stories', width: 50 },
    { key: 'fields', width: 40 },
    { key: 'edge', width: 40 },
  ]
  modCols.forEach((_, idx) => applyHeaderStyle(modHeaderRow.getCell(idx + 1)))

  const modules = project.module_specs?.modules ?? []
  modules.forEach((mod, i) => {
    const row = modSheet.addRow([
      mod.name,
      `Phase ${mod.phase}`,
      mod.purpose,
      mod.primary_users?.join(', ') ?? '',
      mod.user_stories?.join('\n') ?? '',
      mod.core_fields?.join(', ') ?? '',
      mod.edge_cases?.join('\n') ?? '',
    ])
    ;[1, 2, 3, 4, 5, 6, 7].forEach((c) => applyDataStyle(row.getCell(c), i % 2 === 0))
    row.height = Math.max(20, (mod.user_stories?.length ?? 1) * 15)
  })

  if (modules.length === 0) modSheet.addRow(['No module specs generated yet.'])

  // ── Sheet 4: Dashboard KPIs ─────────────────────────────────────────────────
  const dashSheet = wb.addWorksheet('Dashboard KPIs', { properties: { tabColor: { argb: 'FFE67E22' } } })
  addSheetHeader(dashSheet, 'Dashboard KPIs & Charts', project.name)
  const dashCols = ['Dashboard', 'Audience', 'Refresh', 'KPI Label', 'Formula', 'Format', 'Comparison']
  const dashHeaderRow = dashSheet.addRow(dashCols)
  dashSheet.columns = [
    { key: 'dashboard', width: 25 },
    { key: 'audience', width: 20 },
    { key: 'refresh', width: 14 },
    { key: 'label', width: 28 },
    { key: 'formula', width: 35 },
    { key: 'format', width: 14 },
    { key: 'comparison', width: 20 },
  ]
  dashCols.forEach((_, idx) => applyHeaderStyle(dashHeaderRow.getCell(idx + 1)))

  const dashboards = project.dashboard_plan?.dashboards ?? []
  let dashRowIdx = 0
  for (const dash of dashboards) {
    const kpis = dash.layout?.row_1_kpi_cards ?? []
    if (kpis.length === 0) {
      const row = dashSheet.addRow([dash.name, dash.audience, dash.refresh_frequency, '—', '—', '—', '—'])
      ;[1, 2, 3, 4, 5, 6, 7].forEach((c) => applyDataStyle(row.getCell(c), dashRowIdx % 2 === 0))
      dashRowIdx++
    } else {
      for (const kpi of kpis) {
        const row = dashSheet.addRow([
          dash.name,
          dash.audience,
          dash.refresh_frequency,
          kpi.label,
          kpi.formula,
          kpi.format,
          kpi.comparison?.replace(/_/g, ' ') ?? '—',
        ])
        ;[1, 2, 3, 4, 5, 6, 7].forEach((c) => applyDataStyle(row.getCell(c), dashRowIdx % 2 === 0))
        dashRowIdx++
      }
    }
  }

  if (dashboards.length === 0) dashSheet.addRow(['No dashboards generated yet.'])

  // ── Sheet 5: Sprint Plan ────────────────────────────────────────────────────
  const sprintSheet = wb.addWorksheet('Sprint Plan', { properties: { tabColor: { argb: 'FF27AE60' } } })
  addSheetHeader(sprintSheet, 'Sprint Plan', project.name)
  const sprintCols = ['Sprint #', 'Sprint Name', 'Duration (wks)', 'Goal', 'Task', 'Category', 'Est. Hours', 'Owner Role']
  const sprintHeaderRow = sprintSheet.addRow(sprintCols)
  sprintSheet.columns = [
    { key: 'number', width: 12 },
    { key: 'name', width: 22 },
    { key: 'duration', width: 15 },
    { key: 'goal', width: 35 },
    { key: 'task', width: 40 },
    { key: 'category', width: 16 },
    { key: 'hours', width: 14 },
    { key: 'owner', width: 20 },
  ]
  sprintCols.forEach((_, idx) => applyHeaderStyle(sprintHeaderRow.getCell(idx + 1), '27AE60'))

  const sprints = project.sprint_plan?.sprints ?? []
  let sprintRowIdx = 0
  for (const sprint of sprints) {
    const tasks = sprint.tasks ?? []
    if (tasks.length === 0) {
      const row = sprintSheet.addRow([sprint.number, sprint.name, sprint.duration_weeks, sprint.goal, '—', '—', '—', '—'])
      ;[1, 2, 3, 4, 5, 6, 7, 8].forEach((c) => applyDataStyle(row.getCell(c), sprintRowIdx % 2 === 0))
      sprintRowIdx++
    } else {
      for (const task of tasks) {
        const row = sprintSheet.addRow([
          sprint.number,
          sprint.name,
          sprint.duration_weeks,
          sprint.goal,
          task.task,
          task.category,
          task.estimated_hours,
          task.owner_role,
        ])
        ;[1, 2, 3, 4, 5, 6, 7, 8].forEach((c) => applyDataStyle(row.getCell(c), sprintRowIdx % 2 === 0))
        sprintRowIdx++
      }
    }
  }

  if (sprints.length === 0) sprintSheet.addRow(['No sprint plan generated yet.'])

  // ── Sheet 6: Checklists ─────────────────────────────────────────────────────
  const clSheet = wb.addWorksheet('Checklists', { properties: { tabColor: { argb: 'FFC0392B' } } })
  addSheetHeader(clSheet, 'Go-Live & Quality Checklists', project.name)
  const clCols = ['Checklist', 'Category', 'Item', 'Status', 'Notes']
  const clHeaderRow = clSheet.addRow(clCols)
  clSheet.columns = [
    { key: 'checklist', width: 22 },
    { key: 'category', width: 20 },
    { key: 'item', width: 50 },
    { key: 'status', width: 16 },
    { key: 'notes', width: 35 },
  ]
  clCols.forEach((_, idx) => applyHeaderStyle(clHeaderRow.getCell(idx + 1), 'C0392B'))

  const defaultGoLive = [
    { category: 'Data', item: 'All master data migrated and validated', status: 'pending', notes: '' },
    { category: 'Training', item: 'End-user training completed for all roles', status: 'pending', notes: '' },
    { category: 'Testing', item: 'User Acceptance Testing (UAT) sign-off', status: 'pending', notes: '' },
    { category: 'Access', item: 'User accounts created with correct permissions', status: 'pending', notes: '' },
    { category: 'Backup', item: 'Backup and recovery plan documented and tested', status: 'pending', notes: '' },
    { category: 'Support', item: 'Helpdesk / support process documented', status: 'pending', notes: '' },
    { category: 'Integration', item: 'All integrations tested end-to-end', status: 'pending', notes: '' },
    { category: 'Documentation', item: 'User manuals and SOPs finalised', status: 'pending', notes: '' },
  ]

  const allChecklists = [
    { name: 'Go-Live', items: project.checklists?.go_live ?? defaultGoLive },
    { name: 'Requirements', items: project.checklists?.requirements ?? [] },
    { name: 'Data Quality', items: project.checklists?.data_quality ?? [] },
  ]

  let clRowIdx = 0
  for (const cl of allChecklists) {
    for (const item of cl.items) {
      const row = clSheet.addRow([cl.name, item.category, item.item, item.status, item.notes ?? ''])
      ;[1, 2, 3, 4, 5].forEach((c) => applyDataStyle(row.getCell(c), clRowIdx % 2 === 0))
      clRowIdx++
    }
  }

  // Write to buffer
  const buf = await wb.xlsx.writeBuffer()
  return new Uint8Array(buf as ArrayBuffer)
}
