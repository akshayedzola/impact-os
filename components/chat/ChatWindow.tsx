'use client'

import { useState, useEffect, useRef } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { StreamMessage } from '@/types/chat'
import toast from 'react-hot-toast'
import { Bot } from 'lucide-react'

interface ChatWindowProps {
  projectId: string
}

interface Message {
  role: 'user' | 'assistant'
  content: string
  id?: string
}

const QUICK_ACTIONS = [
  { label: 'Refine data model', prompt: 'Can you review and improve the data model? Suggest any missing entities or fields.' },
  { label: 'Add a module', prompt: 'What additional module would be most valuable to add to this MIS?' },
  { label: 'Explain the sprint plan', prompt: 'Walk me through the sprint plan and explain what happens in each sprint.' },
  { label: 'Dashboard KPIs', prompt: 'What are the most important KPIs I should track and how should I calculate them?' },
]

export function ChatWindow({ projectId }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadHistory()
  }, [projectId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function loadHistory() {
    try {
      const res = await fetch(`/api/chat?projectId=${projectId}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data.filter((m: { role: string }) => m.role !== 'system'))
      }
    } catch {
      // ignore
    } finally {
      setInitialLoading(false)
    }
  }

  async function sendMessage(content: string) {
    if (!content.trim() || loading) return

    const userMsg: Message = { role: 'user', content }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    const allMessages: StreamMessage[] = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }))

    // Add streaming assistant message
    const assistantMsg: Message = { role: 'assistant', content: '' }
    setMessages((prev) => [...prev, assistantMsg])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: allMessages, projectId }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Chat failed')
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No response body')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const lines = decoder.decode(value).split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              if (parsed.error) throw new Error(parsed.error)
              if (parsed.content) {
                setMessages((prev) => {
                  const updated = [...prev]
                  updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    content: updated[updated.length - 1].content + parsed.content,
                  }
                  return updated
                })
              }
            } catch (e) {
              if (e instanceof Error && e.message !== 'Unexpected end of JSON input') {
                throw e
              }
            }
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(msg)
      // Remove the empty assistant message
      setMessages((prev) => prev.filter((_, i) => i !== prev.length - 1))
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="animate-pulse">Loading conversation...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 bg-brand-light rounded-2xl flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-brand-blue" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Chat with ImpactOS AI</h3>
            <p className="text-gray-500 text-sm max-w-sm mb-6">
              Ask me to refine your data model, explain design decisions, add modules, or adjust the sprint plan.
            </p>
            <div className="grid grid-cols-2 gap-2 w-full max-w-md">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => sendMessage(action.prompt)}
                  className="text-left px-3 py-2 text-xs border border-gray-200 rounded-lg hover:border-brand-blue hover:text-brand-blue transition-colors text-gray-600"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}
            {loading && messages[messages.length - 1]?.content === '' && (
              <div className="flex gap-2 items-center text-gray-400 text-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                ImpactOS AI is thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Quick actions (when there are messages) */}
      {messages.length > 0 && (
        <div className="px-6 pb-2 flex gap-2 flex-wrap">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              onClick={() => sendMessage(action.prompt)}
              disabled={loading}
              className="text-xs px-2.5 py-1 border border-gray-200 rounded-full hover:border-brand-blue hover:text-brand-blue transition-colors text-gray-500 disabled:opacity-50"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <ChatInput onSend={sendMessage} loading={loading} />
    </div>
  )
}
