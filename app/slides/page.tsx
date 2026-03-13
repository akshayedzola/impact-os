'use client'

import { DEMO_PROJECT } from '@/lib/demo-project'

const CORAL = '#D4604A'
const TEAL = '#3AA8AE'

export default function SlidesPage() {
  const toc = DEMO_PROJECT.theory_of_change as {
    activities: string[]
    outputs: string[]
    outcomes: string[]
    impact: string
    indicators: { level: string; indicator: string; data_points: string[]; frequency: string }[]
  }
  const dm = DEMO_PROJECT.data_model as {
    hierarchy: string
    entities: {
      name: string
      description: string
      phase: number
      fields: { name: string; type: string }[]
      relationships: { related_entity: string; type: string; description: string }[]
    }[]
  }
  const ms = DEMO_PROJECT.module_specs as {
    modules: {
      name: string
      purpose: string
      primary_users: string[]
      phase: number
      user_stories: string[]
      workflows: { name: string; trigger: string; actions: string[]; conditions: string | null }[]
    }[]
  }

  return (
    <div style={{ background: '#E8E3DC', minHeight: '100vh', padding: '48px 32px', fontFamily: 'system-ui, sans-serif' }}>
      <p style={{ textAlign: 'center', fontSize: 13, color: '#888', marginBottom: 32 }}>
        Scroll to each section → screenshot the card
      </p>

      {/* ── SCREENSHOT 1: MODEL ── */}
      <div style={{ marginBottom: 48 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: CORAL, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, textAlign: 'center' }}>
          Screenshot 1 — for the Model slide
        </p>
        <div id="model-screenshot" style={{
          background: '#FAF6F1',
          borderRadius: 16,
          padding: '40px 44px',
          maxWidth: 1060,
          margin: '0 auto',
          boxShadow: '0 4px 32px rgba(0,0,0,0.10)',
        }}>
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: CORAL, textTransform: 'uppercase', letterSpacing: 3, marginBottom: 4 }}>
              Youth Livelihoods MIS — Kenya
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A1A', margin: 0 }}>
                Model: Theory of Change &amp; Data Architecture
              </h1>
              <div style={{ height: 3, width: 48, background: CORAL, borderRadius: 2, flexShrink: 0 }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 32 }}>
            {/* LEFT: Theory of Change */}
            <div>
              <SectionLabel color={CORAL}>Theory of Change</SectionLabel>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {([
                  { label: 'Activities', items: toc.activities, color: '#D4604A' },
                  { label: 'Outputs', items: toc.outputs, color: '#E0925A' },
                  { label: 'Outcomes', items: toc.outcomes, color: TEAL },
                ] as { label: string; items: string[]; color: string }[]).map(({ label, items, color }) => (
                  <div key={label} style={{ borderLeft: `3px solid ${color}`, paddingLeft: 12 }}>
                    <div style={{ fontSize: 9, fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 }}>
                      {label}
                    </div>
                    {items.slice(0, 3).map((item, i) => (
                      <div key={i} style={{ fontSize: 10.5, color: '#444', lineHeight: 1.5, marginBottom: 2 }}>
                        · {item}
                      </div>
                    ))}
                    {items.length > 3 && (
                      <div style={{ fontSize: 9.5, color: '#aaa', marginTop: 1 }}>+{items.length - 3} more</div>
                    )}
                  </div>
                ))}
                <div style={{ background: '#1A1A1A', borderRadius: 10, padding: '10px 14px', color: '#fff' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#888', marginBottom: 4 }}>Impact</div>
                  <div style={{ fontSize: 10.5, lineHeight: 1.55 }}>{toc.impact}</div>
                </div>
              </div>

            </div>

            {/* RIGHT: Data Model */}
            <div>
              <SectionLabel color={CORAL}>Data Model — Entities &amp; Relationships</SectionLabel>
              <div style={{ fontSize: 10, color: '#888', marginTop: 6, marginBottom: 14, fontStyle: 'italic' }}>
                {dm.hierarchy}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                {dm.entities.map((entity) => (
                  <div key={entity.name} style={{
                    background: '#fff',
                    border: `1.5px solid ${entity.phase === 1 ? '#FBDDD6' : '#C8E8EA'}`,
                    borderRadius: 10,
                    padding: '10px 11px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#1A1A1A' }}>{entity.name}</div>
                      <div style={{
                        fontSize: 9,
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: 99,
                        background: entity.phase === 1 ? '#FFF0EC' : '#E8F7F8',
                        color: entity.phase === 1 ? CORAL : TEAL,
                        flexShrink: 0,
                      }}>
                        P{entity.phase}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 7 }}>
                      {entity.fields.slice(0, 3).map((f) => (
                        <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span style={{
                            fontSize: 8,
                            fontFamily: 'monospace',
                            background: '#F3F0EC',
                            color: '#777',
                            padding: '1px 5px',
                            borderRadius: 4,
                            flexShrink: 0,
                          }}>
                            {f.type}
                          </span>
                          <span style={{ fontSize: 9.5, color: '#333' }}>{f.name}</span>
                        </div>
                      ))}
                      {entity.fields.length > 3 && (
                        <div style={{ fontSize: 9, color: '#bbb' }}>+{entity.fields.length - 3} more fields</div>
                      )}
                    </div>
                    {entity.relationships.length > 0 && (
                      <div style={{ borderTop: '1px solid #F0EDE8', paddingTop: 6 }}>
                        {entity.relationships.map((r) => (
                          <div key={r.related_entity} style={{ fontSize: 9, color: TEAL, marginBottom: 1 }}>
                            → {r.related_entity}<span style={{ color: '#bbb' }}> · {r.type}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {/* Key Indicators */}
              <div style={{ marginTop: 10 }}>
                <SectionLabel color={CORAL}>Key Indicators</SectionLabel>
                <div style={{ marginTop: 7, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                  {toc.indicators.map((ind, i) => (
                    <div key={i} style={{
                      background: '#fff',
                      border: '1px solid #EDE8E2',
                      borderRadius: 8,
                      padding: '7px 9px',
                    }}>
                      <div style={{
                        fontSize: 8,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: ind.level === 'impact' ? '#9B59B6' : ind.level === 'outcome' ? TEAL : CORAL,
                        marginBottom: 3,
                      }}>
                        {ind.level} · {ind.frequency}
                      </div>
                      <div style={{ fontSize: 9.5, fontWeight: 600, color: '#222', lineHeight: 1.35 }}>{ind.indicator}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SCREENSHOT 2: ALIGN ── */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, textAlign: 'center' }}>
          Screenshot 2 — for the Align slide
        </p>
        <div id="align-screenshot" style={{
          background: '#F2F9F9',
          borderRadius: 16,
          padding: '40px 44px',
          maxWidth: 1060,
          margin: '0 auto',
          boxShadow: '0 4px 32px rgba(0,0,0,0.10)',
        }}>
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: 3, marginBottom: 4 }}>
              Youth Livelihoods MIS — Kenya
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A1A', margin: 0 }}>
                Align: System Requirements · Modules &amp; Workflows
              </h1>
              <div style={{ height: 3, width: 48, background: TEAL, borderRadius: 2, flexShrink: 0 }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 32 }}>
            {/* LEFT: Modules + User Stories */}
            <div>
              <SectionLabel color={TEAL}>Modules &amp; User Requirements</SectionLabel>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ms.modules.map((mod) => (
                  <div key={mod.name} style={{
                    background: '#fff',
                    border: '1.5px solid #C5E8EA',
                    borderRadius: 12,
                    padding: '12px 14px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#1A1A1A' }}>{mod.name}</div>
                      <div style={{
                        fontSize: 9,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 99,
                        background: '#E5F5F6',
                        color: TEAL,
                      }}>
                        Phase {mod.phase}
                      </div>
                    </div>
                    <div style={{ fontSize: 9.5, color: '#888', marginBottom: 5 }}>
                      Users: <span style={{ color: '#555' }}>{mod.primary_users.join(', ')}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {mod.user_stories.slice(0, 2).map((story, i) => (
                        <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                          <span style={{ color: TEAL, fontSize: 12, lineHeight: 1.3, flexShrink: 0 }}>›</span>
                          <p style={{ fontSize: 10, color: '#555', lineHeight: 1.5, fontStyle: 'italic', margin: 0 }}>
                            {story}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: Workflows */}
            <div>
              <SectionLabel color={TEAL}>Key Workflows</SectionLabel>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {ms.modules.slice(0, 3).flatMap((mod) =>
                  mod.workflows.map((wf) => (
                    <div key={`${mod.name}-${wf.name}`} style={{
                      background: '#fff',
                      border: '1.5px solid #C5E8EA',
                      borderRadius: 12,
                      padding: '14px 15px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: TEAL, flexShrink: 0 }} />
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#1A1A1A' }}>{wf.name}</div>
                        <div style={{ fontSize: 9.5, color: '#aaa' }}>— {mod.name}</div>
                      </div>
                      <div style={{ fontSize: 9.5, color: '#888', marginBottom: 8 }}>
                        Trigger: <span style={{ color: '#444' }}>{wf.trigger}</span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
                        {wf.actions.map((action, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            {i > 0 && <span style={{ color: '#C5E8EA', fontSize: 11, fontWeight: 700 }}>→</span>}
                            <span style={{
                              fontSize: 9.5,
                              background: '#E8F7F8',
                              color: '#2A8A90',
                              border: '1px solid #C5E8EA',
                              padding: '3px 8px',
                              borderRadius: 99,
                            }}>
                              {action}
                            </span>
                          </div>
                        ))}
                      </div>
                      {wf.conditions && (
                        <div style={{
                          marginTop: 8,
                          fontSize: 9,
                          color: '#9B7A1A',
                          background: '#FEF9EC',
                          border: '1px solid #F0E0A0',
                          padding: '4px 10px',
                          borderRadius: 6,
                        }}>
                          ⚠ {wf.conditions}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SCREENSHOT 3: POWER WITH AI ── */}
      <div style={{ marginTop: 48 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: '#7B6FCF', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, textAlign: 'center' }}>
          Screenshot 3 — for the Power with AI slide
        </p>
        <div id="ai-screenshot" style={{
          background: '#F5F3F0',
          borderRadius: 16,
          padding: '40px 44px',
          maxWidth: 1060,
          margin: '0 auto',
          boxShadow: '0 4px 32px rgba(0,0,0,0.10)',
        }}>
          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#7B6FCF', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 4 }}>
              Youth Livelihoods MIS — Kenya · AI Features
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A1A', margin: 0 }}>
                Power with AI: What ImpactOS can do when AI is enabled
              </h1>
              <div style={{ height: 3, width: 48, background: '#7B6FCF', borderRadius: 2, flexShrink: 0 }} />
            </div>
          </div>

          {/* 3 AI Feature Mockups */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>

            {/* ── FEATURE 1: Smart Alert ── */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1.5px solid #F0EDE8', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* card header */}
              <div style={{ background: '#FFF7F5', borderBottom: '1px solid #FBDDD6', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#E05A3A' }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: '#E05A3A', textTransform: 'uppercase', letterSpacing: 1 }}>AI Alert</span>
                <span style={{ marginLeft: 'auto', fontSize: 9, color: '#bbb' }}>just now</span>
              </div>
              <div style={{ padding: '14px', flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#1A1A1A', marginBottom: 4 }}>Attendance Risk Detected</div>
                <div style={{ fontSize: 10, color: '#888', marginBottom: 12 }}>Batch BAT-2024-031 · ICT · Nairobi Technical Institute</div>
                {/* youth rows */}
                {[
                  { name: 'Amina Wanjiku', pct: 72, delta: '-8%' },
                  { name: 'John Otieno', pct: 74, delta: '-6%' },
                  { name: 'Faith Njeri Kamau', pct: 76, delta: '-4%' },
                ].map((y) => (
                  <div key={y.name} style={{ marginBottom: 9 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontSize: 10, color: '#333', fontWeight: 600 }}>{y.name}</span>
                      <span style={{ fontSize: 10, color: '#E05A3A', fontWeight: 700 }}>{y.pct}% <span style={{ fontSize: 9, color: '#bbb' }}>{y.delta}</span></span>
                    </div>
                    <div style={{ height: 5, background: '#F3F0EC', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${y.pct}%`, background: y.pct < 75 ? '#E05A3A' : '#F0A070', borderRadius: 99 }} />
                    </div>
                  </div>
                ))}
                <div style={{ fontSize: 9.5, color: '#888', fontStyle: 'italic', marginBottom: 12 }}>
                  Threshold: 80% attendance required for certification
                </div>
                {/* actions */}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button style={{ flex: 1, fontSize: 9.5, fontWeight: 700, background: '#E05A3A', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 0', cursor: 'pointer' }}>
                    Notify M&amp;E Officer
                  </button>
                  <button style={{ flex: 1, fontSize: 9.5, fontWeight: 600, background: '#F3F0EC', color: '#555', border: 'none', borderRadius: 6, padding: '6px 0', cursor: 'pointer' }}>
                    View Log
                  </button>
                </div>
              </div>
            </div>

            {/* ── FEATURE 2: AI Chat with Data ── */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1.5px solid #F0EDE8', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* card header */}
              <div style={{ background: '#F3FAF9', borderBottom: '1px solid #C5E8EA', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: TEAL }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: 1 }}>Ask your Data</span>
              </div>
              <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* user message */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ background: '#1A1A1A', color: '#fff', fontSize: 10.5, padding: '8px 11px', borderRadius: '10px 10px 2px 10px', maxWidth: '85%', lineHeight: 1.5 }}>
                    Which county has the lowest placement rate this quarter?
                  </div>
                </div>
                {/* AI response */}
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11, color: '#fff' }}>✦</div>
                  <div style={{ background: '#F3FAF9', border: '1px solid #C5E8EA', fontSize: 10.5, padding: '9px 11px', borderRadius: '2px 10px 10px 10px', lineHeight: 1.6, color: '#1A1A1A' }}>
                    <strong>Kisumu</strong> has the lowest placement rate at <strong style={{ color: '#E05A3A' }}>58%</strong> — 17 points below the 75% target.
                    <div style={{ marginTop: 7, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {[
                        ['Enrolled & completed', '124 youth'],
                        ['Placed this quarter', '72 (58%)'],
                        ['Pending placement', '52 youth'],
                        ['Biggest gap', 'ICT · 31 unplaced'],
                      ].map(([label, val]) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                          <span style={{ color: '#888' }}>{label}</span>
                          <span style={{ fontWeight: 700, color: '#333' }}>{val}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 10, color: TEAL, fontWeight: 600 }}>
                      💡 3 Kisumu employers have unfilled capacity — run a matching session?
                    </div>
                  </div>
                </div>
                {/* input bar */}
                <div style={{ marginTop: 'auto', display: 'flex', gap: 6, border: '1px solid #E0E0E0', borderRadius: 8, padding: '6px 10px', alignItems: 'center' }}>
                  <span style={{ fontSize: 10, color: '#bbb', flex: 1 }}>Ask another question…</span>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#fff' }}>↑</div>
                </div>
              </div>
            </div>

            {/* ── FEATURE 3: Auto-Draft Report ── */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1.5px solid #F0EDE8', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* card header */}
              <div style={{ background: '#F3F0FB', borderBottom: '1px solid #D4CFEE', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#7B6FCF' }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: '#7B6FCF', textTransform: 'uppercase', letterSpacing: 1 }}>Auto-Draft</span>
                <span style={{ marginLeft: 'auto', fontSize: 9, background: '#E8E4F8', color: '#7B6FCF', padding: '2px 7px', borderRadius: 99, fontWeight: 700 }}>Ready to review</span>
              </div>
              <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#1A1A1A', marginBottom: 2 }}>Q2 Funder Progress Report</div>
                <div style={{ fontSize: 9.5, color: '#aaa', marginBottom: 12 }}>Generated from live dashboard · April–June 2024</div>
                {/* doc preview */}
                <div style={{ background: '#FAFAFA', border: '1px solid #EBEBEB', borderRadius: 8, padding: '10px 12px', fontSize: 10, color: '#444', lineHeight: 1.65, marginBottom: 12, flex: 1 }}>
                  <p style={{ margin: '0 0 8px 0' }}>
                    This quarter, the Youth Livelihoods programme enrolled <strong>1,247 youth</strong> across Nairobi, Mombasa, and Kisumu — reaching <strong style={{ color: TEAL }}>83% of the Q2 target</strong>.
                  </p>
                  <p style={{ margin: '0 0 8px 0' }}>
                    Training completion stands at <strong>84%</strong> (1,047 graduates certified). Employment at 3 months post-placement is <strong style={{ color: TEAL }}>71%</strong>, exceeding the 70% grant target.
                  </p>
                  <div style={{ borderTop: '1px solid #EBEBEB', paddingTop: 8, marginTop: 4 }}>
                    {[
                      ['Female participants', '58%', '↑ vs. 50% target'],
                      ['Avg. income at 6m', 'KES 22,400', '↑ 12% vs. Q1'],
                      ['Employers engaged', '120', 'On track'],
                    ].map(([label, val, note]) => (
                      <div key={label as string} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, alignItems: 'center' }}>
                        <span style={{ color: '#888', fontSize: 9.5 }}>{label}</span>
                        <span style={{ fontWeight: 700, color: '#222', fontSize: 10 }}>{val} <span style={{ fontSize: 9, color: TEAL, fontWeight: 600 }}>{note}</span></span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* actions */}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button style={{ flex: 2, fontSize: 9.5, fontWeight: 700, background: '#7B6FCF', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 0', cursor: 'pointer' }}>
                    Review &amp; Edit
                  </button>
                  <button style={{ flex: 1, fontSize: 9.5, fontWeight: 600, background: '#F3F0EC', color: '#555', border: 'none', borderRadius: 6, padding: '6px 0', cursor: 'pointer' }}>
                    Regenerate
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

function SectionLabel({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, color }}>
      {children}
    </div>
  )
}
