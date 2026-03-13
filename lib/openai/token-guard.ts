import { createClient } from '@/lib/supabase/server'

const DAILY_LIMIT = parseInt(process.env.DAILY_TOKEN_LIMIT || '100000')

export class TokenLimitError extends Error {
  constructor() {
    super("You've reached today's AI usage limit (100,000 tokens). It resets at midnight UTC. This limit ensures fair usage for all users.")
    this.name = 'TokenLimitError'
  }
}

export async function getDailyUsage(userId: string): Promise<number> {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const { data } = await supabase
    .from('token_usage')
    .select('tokens_used')
    .eq('user_id', userId)
    .eq('date', today)
    .single()

  return data?.tokens_used ?? 0
}

export async function checkTokenBudget(userId: string, estimatedTokens: number): Promise<void> {
  const used = await getDailyUsage(userId)
  if (used + estimatedTokens > DAILY_LIMIT) {
    throw new TokenLimitError()
  }
}

export async function recordTokenUsage(userId: string, tokensUsed: number): Promise<void> {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  await supabase.rpc('increment_token_usage', {
    p_user_id: userId,
    p_date: today,
    p_tokens: tokensUsed,
  })
}

export function getTokensRemaining(used: number): number {
  return Math.max(0, DAILY_LIMIT - used)
}
