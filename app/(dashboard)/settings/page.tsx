'use client'

import { useState, useEffect } from 'react'
import { createClient } from "@/lib/supabase/client"
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PLANS, PlanKey } from '@/lib/stripe'
import {
  CheckCircle,
  Zap,
  Crown,
  Building2,
  BarChart3,
  Loader2,
  ArrowUpRight,
} from 'lucide-react'

interface Profile {
  id: string
  full_name: string | null
  email: string | null
  plan: PlanKey
  daily_token_limit: number
}

const PLAN_ICONS: Record<PlanKey, typeof CheckCircle> = {
  free: CheckCircle,
  starter: Zap,
  pro: Crown,
  enterprise: Building2,
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [dailyUsage, setDailyUsage] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState<PlanKey | null>(null)

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('profiles').select('*').single(),
      supabase
        .from('token_usage')
        .select('tokens_used')
        .eq('date', new Date().toISOString().split('T')[0])
        .single(),
    ]).then(([profileRes, usageRes]) => {
      setProfile(profileRes.data)
      setDailyUsage(usageRes.data?.tokens_used ?? 0)
      setLoading(false)
    })
  }, [])

  async function handleUpgrade(plan: 'starter' | 'pro') {
    setUpgrading(plan)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error ?? 'Checkout failed')
      }
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setUpgrading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  const currentPlan = profile?.plan ?? 'free'
  const dailyLimit = profile?.daily_token_limit ?? 100000
  const usagePct = Math.min(100, Math.round((dailyUsage / dailyLimit) * 100))

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your account and subscription.</p>
      </div>

      {/* Account */}
      <section className="bg-white border border-gray-100 rounded-xl p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Account</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Name</span>
            <span className="text-gray-900 font-medium">{profile?.full_name ?? '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Email</span>
            <span className="text-gray-900">{profile?.email ?? '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Plan</span>
            <Badge variant={currentPlan === 'pro' ? 'success' : currentPlan === 'starter' ? 'info' : 'secondary'} className="capitalize">
              {PLANS[currentPlan].name}
            </Badge>
          </div>
        </div>
      </section>

      {/* AI Usage */}
      <section className="bg-white border border-gray-100 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">AI Usage Today</h2>
          <BarChart3 className="w-4 h-4 text-gray-400" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tokens used</span>
            <span className="font-medium text-gray-900">
              {dailyUsage.toLocaleString()} / {dailyLimit.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                usagePct > 90 ? 'bg-red-500' : usagePct > 70 ? 'bg-amber-500' : 'bg-brand-teal'
              }`}
              style={{ width: `${usagePct}%` }}
            />
          </div>
          <p className="text-xs text-gray-400">Resets at midnight UTC · {usagePct}% used</p>
        </div>
      </section>

      {/* Plans */}
      <section>
        <h2 className="font-semibold text-gray-900 mb-4">Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.entries(PLANS) as [PlanKey, typeof PLANS[PlanKey]][]).map(([key, plan]) => {
            const Icon = PLAN_ICONS[key]
            const isCurrent = currentPlan === key
            const isEnterprise = key === 'enterprise'

            return (
              <div
                key={key}
                className={`bg-white border rounded-xl p-5 flex flex-col gap-3 ${
                  isCurrent ? 'border-brand-blue ring-1 ring-brand-blue' : 'border-gray-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-brand-blue" />
                    <span className="font-semibold text-gray-900">{plan.name}</span>
                  </div>
                  {isCurrent && <Badge variant="info" className="text-xs">Current</Badge>}
                </div>

                <div className="text-2xl font-bold text-gray-900">
                  {isEnterprise ? (
                    <span className="text-lg text-gray-500">Custom pricing</span>
                  ) : plan.price === 0 ? (
                    'Free'
                  ) : (
                    <>${plan.price}<span className="text-sm font-normal text-gray-500">/mo</span></>
                  )}
                </div>

                <ul className="space-y-1.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="text-xs text-gray-600 flex gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                {!isCurrent && (
                  <>
                    {isEnterprise ? (
                      <Button variant="outline" className="w-full gap-2" asChild>
                        <a href="mailto:hello@impactos.io?subject=Enterprise enquiry" target="_blank" rel="noreferrer">
                          Contact us <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </Button>
                    ) : key === 'free' ? null : (
                      <Button
                        onClick={() => handleUpgrade(key as 'starter' | 'pro')}
                        disabled={upgrading === key}
                        className="w-full"
                        variant={key === 'pro' ? 'default' : 'outline'}
                      >
                        {upgrading === key ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Redirecting…</>
                        ) : (
                          `Upgrade to ${plan.name}`
                        )}
                      </Button>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>

        <p className="text-xs text-gray-400 mt-3 text-center">
          Stripe integration is configured. Add STRIPE_STARTER_PRICE_ID and STRIPE_PRO_PRICE_ID to enable checkout.
        </p>
      </section>
    </div>
  )
}
