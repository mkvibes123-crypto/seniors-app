'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Save, Edit2, Trash2, BookOpen, User } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface Memory {
  id: string
  personName: string
  notes: string
  date: string
}

export default function MemoryBookPage() {
  const [memories, setMemories] = useState<Memory[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  // Form state
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('seniors-memories')
    if (saved) {
      try {
        setMemories(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to parse memories', e)
      }
    }
  }, [])

  // Save to local storage
  const saveToLocalStorage = (data: Memory[]) => {
    localStorage.setItem('seniors-memories', JSON.stringify(data))
  }

  const handleSave = () => {
    if (!name.trim() || !notes.trim()) {
      toast.error('Please fill in both name and notes.')
      return
    }

    let newMemories: Memory[]
    if (editingId) {
      newMemories = memories.map(m => 
        m.id === editingId ? { ...m, personName: name, notes: notes } : m
      )
      toast.success('Memory updated!')
    } else {
      const newMemory: Memory = {
        id: Date.now().toString(),
        personName: name,
        notes: notes,
        date: new Date().toLocaleDateString()
      }
      newMemories = [newMemory, ...memories]
      toast.success('Memory saved!')
    }

    setMemories(newMemories)
    saveToLocalStorage(newMemories)
    resetForm()
  }

  const resetForm = () => {
    setName('')
    setNotes('')
    setIsCreating(false)
    setEditingId(null)
  }

  const handleEdit = (memory: Memory) => {
    setName(memory.personName)
    setNotes(memory.notes)
    setEditingId(memory.id)
    setIsCreating(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = (id: string) => {
    const newMemories = memories.filter(m => m.id !== id)
    setMemories(newMemories)
    saveToLocalStorage(newMemories)
    toast.success('Memory deleted.')
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Memory Book</h1>
          <p className="text-slate-500 font-medium">Capture and preserve precious moments with people.</p>
        </div>
        {!isCreating && (
          <Button 
            onClick={() => setIsCreating(true)} 
            className="bg-orange-500 hover:bg-orange-600 h-12 px-8 rounded-full shadow-lg shadow-orange-200"
          >
            <Plus size={20} className="mr-2" />
            Create Memory
          </Button>
        )}
      </header>

      <AnimatePresence mode="wait">
        {isCreating ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto"
          >
            <Card className="border-none shadow-xl bg-white ring-1 ring-slate-100 overflow-hidden rounded-[32px]">
              <CardHeader className="bg-slate-50/50 border-b p-8">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                    <BookOpen size={20} />
                  </div>
                  {editingId ? 'Edit Memory' : 'New Memory'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="person-name" className="text-slate-700 font-bold">Person Name</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <Input 
                      id="person-name" 
                      placeholder="Who is this memory about?" 
                      className="pl-12 h-14 bg-slate-50 border-none rounded-2xl focus-visible:ring-blue-900"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-slate-700 font-bold">Your Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Write down the precious moment..."
                    className="min-h-[250px] bg-slate-50 border-none rounded-2xl focus-visible:ring-blue-900 p-6 resize-none leading-relaxed"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    onClick={handleSave} 
                    className="flex-1 bg-orange-500 hover:bg-orange-600 h-14 rounded-2xl shadow-lg shadow-orange-200 font-bold text-lg"
                  >
                    <Save size={20} className="mr-2" />
                    {editingId ? 'Update Memory' : 'Save Memory'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={resetForm} 
                    className="h-14 px-8 rounded-2xl font-bold text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {memories.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {memories.map((memory) => (
                  <Card key={memory.id} className="group border-none shadow-sm hover:shadow-xl transition-all bg-white overflow-hidden rounded-2xl ring-1 ring-slate-100">
                    <CardHeader className="bg-gradient-to-br from-orange-50 to-slate-50 border-b p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-900">
                          <User size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm font-bold truncate">{memory.personName}</CardTitle>
                          <CardDescription className="text-[10px] uppercase tracking-wider">{memory.date}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      <p className="text-slate-600 text-xs leading-relaxed line-clamp-6">
                        {memory.notes}
                      </p>
                      <div className="flex gap-2 pt-2 border-t opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleEdit(memory)} 
                          className="flex-1 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-8"
                        >
                          <Edit2 size={14} className="mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(memory.id)} 
                          className="flex-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 h-8"
                        >
                          <Trash2 size={14} className="mr-1" />
                          Delete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="py-40 text-center bg-white rounded-[40px] border-2 border-dashed border-slate-100">
                <div className="mx-auto w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                  <BookOpen className="text-slate-200" size={48} />
                </div>
                <h3 className="text-slate-800 text-xl font-bold">Your Memory Book is empty</h3>
                <p className="text-slate-400 mt-2">Start by creating your first memory with a special person.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
