export interface ChatMessage {
  id: string
  project_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  metadata?: Record<string, unknown>
  created_at: string
}

export interface StreamMessage {
  role: 'user' | 'assistant'
  content: string
}
