'use client'

import { useState, useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, User, MoreVertical, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/auth-context'

interface Message {
  id: string
  text: string
  sender: string
  isMe: boolean
  timestamp: string
}

export default function ChatPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || !user) return

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: user.username,
      isMe: true,
      timestamp: format(new Date(), 'h:mm a')
    }

    setMessages([...messages, newMessage])
    setInputValue('')
  }

  const handleDeleteMessage = (id: string) => {
    setMessages(messages.filter(msg => msg.id !== id))
  }

  // Helper for formatting time if needed
  function format(date: Date, formatStr: string) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-100">
      <header className="bg-white border-b p-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-blue-900">
            <User size={24} />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Homies Group Chat</h2>
            <p className="text-xs text-blue-900 font-medium">Group messaging only</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <Button variant="ghost" size="icon"><MoreVertical size={20} /></Button>
        </div>
      </header>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User size={32} className="text-slate-300" />
              </div>
              <h3 className="text-slate-400 font-bold text-lg">No messages yet</h3>
              <p className="text-slate-300 text-sm mt-2">Start the conversation!</p>
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col max-w-[80%] space-y-1 group",
                msg.isMe ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              {!msg.isMe && <span className="text-xs font-bold text-slate-500 ml-2">{msg.sender}</span>}
              <div className="relative">
                <div
                  className={cn(
                    "px-4 py-2 rounded-2xl shadow-sm text-sm",
                    msg.isMe 
                      ? "bg-orange-500 text-white rounded-tr-none" 
                      : "bg-white text-slate-800 rounded-tl-none border border-slate-200"
                  )}
                >
                  {msg.text}
                </div>
                {msg.isMe && (
                  <button
                    onClick={() => handleDeleteMessage(msg.id)}
                    className="absolute -right-10 top-1/2 -translate-y-1/2 p-1.5 bg-red-50 hover:bg-red-100 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <span className="text-[10px] text-slate-400 px-1">{msg.timestamp}</span>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <footer className="bg-white border-t p-4 sticky bottom-0">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-2">
          <Input
            placeholder="Type a message like WhatsApp..."
            className="flex-1 rounded-full bg-slate-50 border-none focus-visible:ring-emerald-500"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <Button type="submit" size="icon" className="rounded-full bg-emerald-600 hover:bg-emerald-700 h-10 w-10 shrink-0">
            <Send size={18} />
          </Button>
        </form>
      </footer>
    </div>
  )
}
