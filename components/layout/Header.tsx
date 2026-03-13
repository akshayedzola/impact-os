'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LogOut, User } from 'lucide-react'
import toast from 'react-hot-toast'

interface HeaderProps {
  userEmail?: string
  userPlan?: string
  userName?: string
}

export function Header({ userEmail, userPlan = 'free', userName }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    toast.success('Signed out')
    router.push('/login')
    router.refresh()
  }

  const initials = userName
    ? userName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : userEmail?.slice(0, 2).toUpperCase() ?? 'U'

  const planBadgeVariant = {
    free: 'secondary' as const,
    starter: 'info' as const,
    pro: 'success' as const,
    enterprise: 'warning' as const,
  }[userPlan] ?? 'secondary'

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        {/* Breadcrumbs rendered by individual pages */}
      </div>
      <div className="flex items-center gap-3">
        <Badge variant={planBadgeVariant} className="capitalize">
          {userPlan} plan
        </Badge>
        <div className="flex items-center gap-2">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-brand-blue text-white text-xs font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm text-gray-700 hidden md:block">
            {userName || userEmail}
          </span>
        </div>
        <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign out">
          <LogOut className="w-4 h-4 text-gray-500" />
        </Button>
      </div>
    </header>
  )
}
