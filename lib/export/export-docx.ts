import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  PageBreak,
  PageNumberElement,
  Header,
  Footer,
} from 'docx'
import { Project } from '@/types/project'

const BRAND_BLUE = '1B4F72'
const BRAND_TEAL = '148F77'
const LIGHT_GRAY = 'F8F9FA'
const MID_GRAY = 'DEE2E6'

function heading1(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    run: { color: BRAND_BLUE, font: 'Arial', size: 32 },
  })
}

function heading2(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
    run: { color: BRAND_TEAL, font: 'Arial', size: 26 },
  })
}

function body(text: string, bold = false): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, font: 'Arial', size: 22, bold })],
    spacing: { after: 100 },
  })
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, font: 'Arial', size: 22 })],
    bullet: { level: 0 },
    spacing: { after: 80 },
  })
}

function pageBreak(): Paragraph {
  return new Paragraph({ children: [new PageBreak()] })
}

function tableCell(text: string, isHeader = false, shade = false): TableCell {
  return new TableCell({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            font: 'Arial',
            size: 18,
            bold: isHeader,
            color: isHeader ? 'FFFFFF' : '212529',
          }),
        ],
        spacing: { after: 60 },
      }),
    ],
    shading: isHeader
      ? { type: ShadingType.SOLID, color: BRAND_BLUE }
      : shade
      ? { type: ShadingType.SOLID, color: LIGHT_GRAY }
      : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: MID_GRAY },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: MID_GRAY },
      left: { style: BorderStyle.SINGLE, size: 1, color: MID_GRAY },
      right: { style: BorderStyle.SINGLE, size: 1, color: MID_GRAY },
    },
  })
}

export async function generateDocx(project: Project): Promise<Uint8Array> {
  const sections: (Paragraph | Table)[] = []

  // ── Cover Page ──────────────────────────────────────────────────────────────
  sections.push(
    new Paragraph({
      children: [
        new TextRun({ text: project.name, font: 'Arial', size: 56, bold: true, color: BRAND_BLUE }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { before: 2400, after: 400 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'MIS Design Blueprint', font: 'Arial', size: 36, color: BRAND_TEAL })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [new TextRun({ text: project.description ?? '', font: 'Arial', size: 22, color: '495057' })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated: ${new Date(project.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`,
          font: 'Arial',
          size: 20,
          color: '6C757D',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    pageBreak(),
  )

  // ── Executive Summary ───────────────────────────────────────────────────────
  sections.push(heading1('Executive Summary'))
  sections.push(body(`This document presents the Management Information System (MIS) design blueprint for ${project.name}.`))
  if (project.sector) sections.push(body(`Sector: ${project.sector}`, true))
  if (project.country) sections.push(body(`Country: ${project.country}`, true))
  if (project.organisation_type) sections.push(body(`Organisation Type: ${project.organisation_type.replace(/_/g, ' ')}`, true))

  const stats: string[] = []
  if (project.data_model?.entities) stats.push(`${project.data_model.entities.length} data entities`)
  if (project.module_specs?.modules) stats.push(`${project.module_specs.modules.length} modules`)
  if (project.dashboard_plan?.dashboards) stats.push(`${project.dashboard_plan.dashboards.length} dashboards`)
  if (project.sprint_plan?.sprints) stats.push(`${project.sprint_plan.sprints.length} sprints`)
  if (stats.length > 0) {
    sections.push(new Paragraph({ spacing: { before: 200, after: 80 } }))
    sections.push(body('This blueprint includes:', true))
    for (const s of stats) sections.push(bullet(s))
  }
  sections.push(pageBreak())

  // ── Theory of Change ────────────────────────────────────────────────────────
  if (project.theory_of_change) {
    const toc = project.theory_of_change
    sections.push(heading1('Theory of Change'))

    const rows: TableRow[] = [
      new TableRow({
        children: ['Activities', 'Outputs', 'Outcomes', 'Impact'].map((h) => tableCell(h, true)),
      }),
      new TableRow({
        tableHeader: false,
        children: [
          tableCell(toc.activities?.join('\n') ?? '—', false, true),
          tableCell(toc.outputs?.join('\n') ?? '—', false, true),
          tableCell(toc.outcomes?.join('\n') ?? '—', false, true),
          tableCell(toc.impact ?? '—', false, true),
        ],
      }),
    ]
    sections.push(new Table({ rows, width: { size: 9000, type: WidthType.DXA } }))

    if (toc.indicators?.length) {
      sections.push(heading2('Indicators'))
      const indRows: TableRow[] = [
        new TableRow({ children: ['Level', 'Indicator', 'Data Points', 'Frequency'].map((h) => tableCell(h, true)) }),
        ...toc.indicators.map((ind, i) =>
          new TableRow({
            children: [
              tableCell(ind.level, false, i % 2 === 0),
              tableCell(ind.indicator, false, i % 2 === 0),
              tableCell(ind.data_points?.join(', ') ?? '—', false, i % 2 === 0),
              tableCell(ind.frequency, false, i % 2 === 0),
            ],
          }),
        ),
      ]
      sections.push(new Table({ rows: indRows, width: { size: 9000, type: WidthType.DXA } }))
    }
    sections.push(pageBreak())
  }

  // ── Data Model ──────────────────────────────────────────────────────────────
  if (project.data_model) {
    const dm = project.data_model
    sections.push(heading1('Data Model'))
    if (dm.hierarchy) sections.push(body(dm.hierarchy))

    for (const entity of dm.entities ?? []) {
      sections.push(heading2(`${entity.name} (Phase ${entity.phase})`))
      if (entity.description) sections.push(body(entity.description))

      if (entity.fields?.length) {
        const fieldRows: TableRow[] = [
          new TableRow({ children: ['Field Name', 'Type', 'Required', 'Description', 'Example'].map((h) => tableCell(h, true)) }),
          ...entity.fields.map((f, i) =>
            new TableRow({
              children: [
                tableCell(f.name, false, i % 2 === 0),
                tableCell(f.type, false, i % 2 === 0),
                tableCell(f.required ? 'Yes' : 'No', false, i % 2 === 0),
                tableCell(f.description ?? '', false, i % 2 === 0),
                tableCell(f.example ?? '—', false, i % 2 === 0),
              ],
            }),
          ),
        ]
        sections.push(new Table({ rows: fieldRows, width: { size: 9000, type: WidthType.DXA } }))
      }
      sections.push(new Paragraph({ spacing: { after: 200 } }))
    }

    if (dm.notes?.length) {
      sections.push(heading2('Implementation Notes'))
      for (const n of dm.notes) sections.push(bullet(n))
    }
    sections.push(pageBreak())
  }

  // ── Module Specifications ───────────────────────────────────────────────────
  if (project.module_specs) {
    sections.push(heading1('Module Specifications'))

    for (const mod of project.module_specs.modules ?? []) {
      sections.push(heading2(`${mod.name} — Phase ${mod.phase}`))
      sections.push(body(mod.purpose))
      if (mod.primary_users?.length) sections.push(body(`Primary users: ${mod.primary_users.join(', ')}`, true))

      if (mod.user_stories?.length) {
        sections.push(body('User Stories:', true))
        for (const s of mod.user_stories) sections.push(bullet(s))
      }
      if (mod.core_fields?.length) {
        sections.push(body(`Core fields: ${mod.core_fields.join(', ')}`))
      }
      if (mod.edge_cases?.length) {
        sections.push(body('Edge Cases:', true))
        for (const ec of mod.edge_cases) sections.push(bullet(ec))
      }
      sections.push(new Paragraph({ spacing: { after: 200 } }))
    }
    sections.push(pageBreak())
  }

  // ── Dashboard Plan ──────────────────────────────────────────────────────────
  if (project.dashboard_plan) {
    sections.push(heading1('Dashboard Plan'))

    for (const dash of project.dashboard_plan.dashboards ?? []) {
      sections.push(heading2(dash.name))
      sections.push(body(`Audience: ${dash.audience} · Refresh: ${dash.refresh_frequency}`, true))
      sections.push(body(dash.purpose))

      const kpis = dash.layout?.row_1_kpi_cards ?? []
      if (kpis.length) {
        sections.push(body('KPI Cards:', true))
        const kpiRows: TableRow[] = [
          new TableRow({ children: ['KPI Label', 'Formula', 'Format', 'Comparison'].map((h) => tableCell(h, true)) }),
          ...kpis.map((k, i) =>
            new TableRow({
              children: [
                tableCell(k.label, false, i % 2 === 0),
                tableCell(k.formula, false, i % 2 === 0),
                tableCell(k.format, false, i % 2 === 0),
                tableCell(k.comparison?.replace('_', ' ') ?? '—', false, i % 2 === 0),
              ],
            }),
          ),
        ]
        sections.push(new Table({ rows: kpiRows, width: { size: 9000, type: WidthType.DXA } }))
      }

      if (dash.filters?.length) {
        sections.push(new Paragraph({ spacing: { before: 150 } }))
        sections.push(body(`Filters: ${dash.filters.join(', ')}`))
      }
      sections.push(new Paragraph({ spacing: { after: 200 } }))
    }
    sections.push(pageBreak())
  }

  // ── Sprint Plan ─────────────────────────────────────────────────────────────
  if (project.sprint_plan) {
    const sp = project.sprint_plan
    sections.push(heading1('Sprint Plan'))
    sections.push(body(`Total duration: ${sp.total_duration_weeks} weeks · ${sp.sprints?.length ?? 0} sprints`))

    const sprintRows: TableRow[] = [
      new TableRow({
        children: ['Sprint', 'Name', 'Duration', 'Goal', 'Modules', 'Checkpoint'].map((h) => tableCell(h, true)),
      }),
      ...(sp.sprints ?? []).map((s, i) =>
        new TableRow({
          children: [
            tableCell(String(s.number), false, i % 2 === 0),
            tableCell(s.name, false, i % 2 === 0),
            tableCell(`${s.duration_weeks}w`, false, i % 2 === 0),
            tableCell(s.goal, false, i % 2 === 0),
            tableCell(s.modules?.join(', ') ?? '—', false, i % 2 === 0),
            tableCell(s.review_checkpoint ?? '—', false, i % 2 === 0),
          ],
        }),
      ),
    ]
    sections.push(new Table({ rows: sprintRows, width: { size: 9000, type: WidthType.DXA } }))

    if (sp.milestones?.length) {
      sections.push(heading2('Key Milestones'))
      for (const m of sp.milestones) {
        sections.push(body(`Sprint ${m.sprint}: ${m.name}`, true))
        if (m.description) sections.push(body(m.description))
      }
    }

    if (sp.team_requirements?.length) {
      sections.push(heading2('Team Requirements'))
      const teamRows: TableRow[] = [
        new TableRow({ children: ['Role', 'Allocation', 'Sprints'].map((h) => tableCell(h, true)) }),
        ...sp.team_requirements.map((r, i) =>
          new TableRow({
            children: [
              tableCell(r.role, false, i % 2 === 0),
              tableCell(r.allocation, false, i % 2 === 0),
              tableCell(r.sprints, false, i % 2 === 0),
            ],
          }),
        ),
      ]
      sections.push(new Table({ rows: teamRows, width: { size: 6000, type: WidthType.DXA } }))
    }
    sections.push(pageBreak())
  }

  // ── Go-Live Checklist ───────────────────────────────────────────────────────
  sections.push(heading1('Go-Live Checklist'))
  const checklistItems = project.checklists?.go_live ?? [
    { category: 'Data', item: 'All master data migrated and validated', status: 'pending', notes: '' },
    { category: 'Training', item: 'End-user training completed', status: 'pending', notes: '' },
    { category: 'Testing', item: 'UAT sign-off obtained', status: 'pending', notes: '' },
    { category: 'Access', item: 'User accounts created with correct permissions', status: 'pending', notes: '' },
    { category: 'Backup', item: 'Backup and recovery plan in place', status: 'pending', notes: '' },
    { category: 'Support', item: 'Helpdesk/support process documented', status: 'pending', notes: '' },
  ]
  const clRows: TableRow[] = [
    new TableRow({ children: ['Category', 'Checklist Item', 'Status', 'Notes'].map((h) => tableCell(h, true)) }),
    ...checklistItems.map((cl, i) =>
      new TableRow({
        children: [
          tableCell(cl.category, false, i % 2 === 0),
          tableCell(cl.item, false, i % 2 === 0),
          tableCell(cl.status, false, i % 2 === 0),
          tableCell(cl.notes ?? '', false, i % 2 === 0),
        ],
      }),
    ),
  ]
  sections.push(new Table({ rows: clRows, width: { size: 9000, type: WidthType.DXA } }))

  // ── Build document ──────────────────────────────────────────────────────────
  const doc = new Document({
    creator: 'ImpactOS',
    title: `${project.name} — MIS Blueprint`,
    description: project.description ?? '',
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: `${project.name} — MIS Blueprint`, font: 'Arial', size: 16, color: '6C757D' }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: 'Page ', font: 'Arial', size: 16, color: '6C757D' }),
                  new PageNumberElement(),
                ],
              }),
            ],
          }),
        },
        children: sections,
      },
    ],
  })

  return new Uint8Array(await Packer.toBuffer(doc))
}
