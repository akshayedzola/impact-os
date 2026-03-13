import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, BarChart3, Database, FileText, Zap } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IO</span>
            </div>
            <span className="font-bold text-xl text-brand-blue">ImpactOS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button variant="brand">Get started free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-light text-brand-blue px-3 py-1.5 rounded-full text-sm font-medium mb-6">
          <Zap className="w-4 h-4" />
          Powered by AI · Built for nonprofits
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          MIS blueprint in{' '}
          <span className="text-brand-blue">30 minutes</span>
          <br />
          not 3 months
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Describe your programme. Get a complete, AI-generated Management Information System design —
          data model, dashboards, sprint plan, and implementation checklist — tailored to your organisation.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/signup">
            <Button variant="brand" size="lg" className="gap-2">
              Start your MIS blueprint <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">Sign in</Button>
          </Link>
        </div>
        <p className="text-sm text-gray-500 mt-4">Free plan available · No credit card required</p>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Everything you need to design your MIS</h2>
          <p className="text-center text-gray-600 mb-12 max-w-xl mx-auto">
            Based on the ImpactOS methodology — battle-tested across 60+ nonprofit implementations.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Database,
                title: 'Data Model',
                desc: 'Complete entity-relationship model with fields, types, and validation rules.',
                color: 'bg-blue-50 text-blue-600',
              },
              {
                icon: FileText,
                title: 'Module Specs',
                desc: 'User stories, workflows, permissions, and edge cases for every module.',
                color: 'bg-teal-50 text-teal-600',
              },
              {
                icon: BarChart3,
                title: 'Dashboard Plan',
                desc: 'KPIs, chart types, and wireframes for 5 role-based dashboards.',
                color: 'bg-purple-50 text-purple-600',
              },
              {
                icon: Zap,
                title: 'Sprint Plan',
                desc: '6-sprint implementation roadmap with tasks, hours, and review checkpoints.',
                color: 'bg-amber-50 text-amber-600',
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className={`w-10 h-10 rounded-lg ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-blue">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to design your MIS?</h2>
          <p className="text-blue-200 mb-8 text-lg">
            Join nonprofit teams across livelihoods, education, health, and beyond.
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-brand-blue hover:bg-gray-100 gap-2">
              Get started free <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} ImpactOS by EdZola Technologies. Built for nonprofits.</p>
        </div>
      </footer>
    </div>
  )
}
