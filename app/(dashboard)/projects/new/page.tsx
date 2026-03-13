'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { SECTORS, ORG_TYPES, TEAM_SIZES, COUNTRIES } from '@/lib/utils'
import { WizardFormData } from '@/types/project'
import toast from 'react-hot-toast'
import {
  ChevronRight, ChevronLeft, Sparkles, Database, FileText,
  BarChart3, Zap, CheckCircle2, Loader2,
} from 'lucide-react'

const STEPS = ['Programme', 'Organisation', 'Scope', 'Generate']

const EXAMPLE_DESCRIPTION = `We run a youth livelihoods programme in Maharashtra, India. We work with 30 partner NGOs who deliver vocational training to unemployed youth aged 18-30. Each partner runs 3-5 training batches per year with 30-50 participants each. We track attendance, skill assessments (baseline and endline), job placements with employers, and 6-month follow-ups. We report quarterly to our funder on number of youth trained, placed, and still employed after 6 months.`

const SCOPE_OPTIONS = [
  { value: 'data_model', label: 'Data Model', icon: Database, desc: 'Entities, fields, relationships' },
  { value: 'module_specs', label: 'Module Specs', icon: FileText, desc: 'User stories, workflows, permissions' },
  { value: 'dashboard_plan', label: 'Dashboard Plan', icon: BarChart3, desc: 'KPIs, charts, wireframes' },
  { value: 'sprint_plan', label: 'Sprint Plan', icon: Zap, desc: 'Implementation roadmap' },
] as const

const DATA_METHODS = [
  'Paper forms', 'Spreadsheets (Excel/Google Sheets)', 'Google Forms',
  'Existing software/database', 'Nothing formal', 'Other',
]

export default function NewProjectPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<WizardFormData>({
    name: '',
    description: '',
    sector: '',
    country: '',
    organisation_type: '',
    team_size: '',
    current_data_method: '',
    funder_reporting: '',
    scope: ['data_model', 'module_specs', 'dashboard_plan', 'sprint_plan'],
    detail_level: 'detailed',
  })

  function update(field: keyof WizardFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleScope(value: typeof SCOPE_OPTIONS[number]['value']) {
    setForm((prev) => ({
      ...prev,
      scope: prev.scope.includes(value)
        ? prev.scope.filter((s) => s !== value)
        : [...prev.scope, value],
    }))
  }

  function canProceed() {
    if (step === 1) return form.name.trim().length > 0 && form.description.trim().length > 20
    if (step === 2) return form.organisation_type !== '' && form.team_size !== ''
    if (step === 3) return form.scope.length > 0
    return true
  }

  async function handleGenerate() {
    setSubmitting(true)
    try {
      // 1. Create the project
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create project')
      }
      const project = await res.json()

      // 2. Kick off generation (non-blocking — redirect and let it run)
      toast.success('Project created! Generating your blueprint...')

      // Fire generation in background
      fetch('/api/generate/full-blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id, scope: form.scope, detail_level: form.detail_level }),
      }).catch(() => {/* handled on project page */})

      router.push(`/dashboard/projects/${project.id}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(msg)
      setSubmitting(false)
    }
  }

  const progress = ((step - 1) / (STEPS.length - 1)) * 100

  return (
    <div className="min-h-full bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">New MIS Project</h1>
          <p className="text-gray-500 mt-1">Tell us about your programme and we&apos;ll design your MIS</p>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center">
              <div className={`flex items-center gap-2 ${i + 1 === step ? 'text-brand-blue' : i + 1 < step ? 'text-brand-teal' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors ${
                  i + 1 < step ? 'bg-brand-teal border-brand-teal text-white' :
                  i + 1 === step ? 'border-brand-blue text-brand-blue bg-white' :
                  'border-gray-200 text-gray-400 bg-white'
                }`}>
                  {i + 1 < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <span className="text-sm font-medium hidden sm:block">{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-px w-12 sm:w-20 mx-2 ${i + 1 < step ? 'bg-brand-teal' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <Progress value={progress} className="mb-8 h-1" />

        {/* Form card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          {/* Step 1: Programme */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Describe your programme</h2>
                <p className="text-sm text-gray-500">The more detail you give, the better your MIS design will be.</p>
              </div>

              <div>
                <Label htmlFor="name">Project name *</Label>
                <Input
                  id="name"
                  placeholder="e.g. Youth Livelihoods MIS 2025"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="description">Programme description *</Label>
                  <button
                    type="button"
                    onClick={() => update('description', EXAMPLE_DESCRIPTION)}
                    className="text-xs text-brand-blue hover:underline"
                  >
                    Use example
                  </button>
                </div>
                <Textarea
                  id="description"
                  placeholder="Describe your programme: What does your organisation do? Who do you serve? What activities do you run? What do you report to funders?"
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  rows={6}
                  className="mt-1"
                />
                <p className="text-xs text-gray-400 mt-1">{form.description.length} characters — aim for 200+</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Sector</Label>
                  <Select value={form.sector} onValueChange={(v) => update('sector', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select sector" />
                    </SelectTrigger>
                    <SelectContent>
                      {SECTORS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Country</Label>
                  <Select value={form.country} onValueChange={(v) => update('country', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Organisation */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Your organisation</h2>
                <p className="text-sm text-gray-500">This helps us tailor the MIS design to your context.</p>
              </div>

              <div>
                <Label>Organisation type *</Label>
                <Select value={form.organisation_type} onValueChange={(v) => update('organisation_type', v)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ORG_TYPES.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Team size *</Label>
                <div className="grid grid-cols-3 gap-3 mt-1">
                  {TEAM_SIZES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => update('team_size', t.value)}
                      className={`border-2 rounded-lg p-3 text-sm font-medium transition-colors text-left ${
                        form.team_size === t.value
                          ? 'border-brand-blue bg-brand-light text-brand-blue'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Current data collection method</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {DATA_METHODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => update('current_data_method', m)}
                      className={`border rounded-lg px-3 py-2 text-sm text-left transition-colors ${
                        form.current_data_method === m
                          ? 'border-brand-blue bg-brand-light text-brand-blue'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="funder">What do you report to funders?</Label>
                <Textarea
                  id="funder"
                  placeholder="e.g. Number of youth trained, placed in jobs, and still employed after 6 months. Quarterly narrative report + data dashboard."
                  value={form.funder_reporting}
                  onChange={(e) => update('funder_reporting', e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>
            </div>
          )}

          {/* Step 3: Scope */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">What would you like to generate?</h2>
                <p className="text-sm text-gray-500">Select all that apply. You can always regenerate individual sections later.</p>
              </div>

              <div className="space-y-3">
                {SCOPE_OPTIONS.map((opt) => {
                  const selected = form.scope.includes(opt.value)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleScope(opt.value)}
                      className={`w-full flex items-center gap-4 border-2 rounded-xl p-4 text-left transition-colors ${
                        selected ? 'border-brand-blue bg-brand-light' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        selected ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-400'
                      }`}>
                        <opt.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium text-sm ${selected ? 'text-brand-blue' : 'text-gray-700'}`}>
                          {opt.label}
                        </p>
                        <p className="text-xs text-gray-500">{opt.desc}</p>
                      </div>
                      {selected && <CheckCircle2 className="w-5 h-5 text-brand-blue shrink-0" />}
                    </button>
                  )
                })}
              </div>

              <div>
                <Label>Detail level</Label>
                <div className="grid grid-cols-3 gap-3 mt-1">
                  {[
                    { value: 'quick', label: 'Quick overview', desc: '~5 min' },
                    { value: 'detailed', label: 'Detailed', desc: '~15 min ★' },
                    { value: 'comprehensive', label: 'Comprehensive', desc: '~30 min' },
                  ].map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => update('detail_level', d.value)}
                      className={`border-2 rounded-lg p-3 text-left transition-colors ${
                        form.detail_level === d.value
                          ? 'border-brand-blue bg-brand-light'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <p className={`text-sm font-medium ${form.detail_level === d.value ? 'text-brand-blue' : 'text-gray-700'}`}>
                        {d.label}
                      </p>
                      <p className="text-xs text-gray-400">{d.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Generate */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center pb-2">
                <div className="w-16 h-16 bg-brand-light rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-8 h-8 text-brand-blue" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Ready to generate your MIS blueprint</h2>
                <p className="text-sm text-gray-500 mt-1">Review your inputs, then hit Generate.</p>
              </div>

              <div className="space-y-3 bg-gray-50 rounded-xl p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Project</span>
                  <span className="font-medium text-gray-900">{form.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Sector</span>
                  <span className="text-gray-700">{form.sector || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Country</span>
                  <span className="text-gray-700">{form.country || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Org type</span>
                  <span className="text-gray-700">{form.organisation_type || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Team size</span>
                  <span className="text-gray-700">{TEAM_SIZES.find((t) => t.value === form.team_size)?.label || '—'}</span>
                </div>
                <div className="flex gap-2 flex-wrap pt-1">
                  {form.scope.map((s) => (
                    <Badge key={s} variant="info" className="capitalize">{s.replace('_', ' ')}</Badge>
                  ))}
                </div>
              </div>

              <div className="border border-amber-200 bg-amber-50 rounded-xl p-4 text-sm">
                <p className="font-medium text-amber-800 mb-1">⏱ Generation time</p>
                <p className="text-amber-700">
                  {form.detail_level === 'quick' ? '~2-3 minutes' :
                   form.detail_level === 'detailed' ? '~4-6 minutes' : '~8-10 minutes'} ·
                  Uses AI tokens from your daily budget (100,000/day)
                </p>
              </div>

              <Button
                variant="brand"
                size="lg"
                className="w-full gap-2"
                onClick={handleGenerate}
                disabled={submitting}
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Creating project...</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Generate My MIS Blueprint</>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Navigation */}
        {step < 4 && (
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
            <Button
              variant="brand"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed()}
              className="gap-1"
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
