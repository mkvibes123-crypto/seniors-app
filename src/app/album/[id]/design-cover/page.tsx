'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { ChevronLeft, Type, Image as ImageIcon, Circle, Square, Save, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { openDB } from 'idb'
import { cn } from '@/lib/utils'

const DB_NAME = 'seniors-albums-db'
const STORE_NAME = 'albums'

interface PhotoOverlay {
  id: string
  photoId: number
  shape: 'circle' | 'square'
  x: number
  y: number
  size: number
  isDragging?: boolean
}

export default function DesignCoverPage() {
  const params = useParams()
  const router = useRouter()
  const canvasRef = useRef<HTMLDivElement>(null)
  
  const [photos, setPhotos] = useState<any[]>([])
  const [backgroundId, setBackgroundId] = useState<number | null>(null)
  const [textOverlays, setTextOverlays] = useState({
    title: '',
    subtitle: '',
    date: ''
  })
  const [photoOverlays, setPhotoOverlays] = useState<PhotoOverlay[]>([])
  const [selectedOverlay, setSelectedOverlay] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState<{x: number, y: number} | null>(null)

  const initDB = async () => {
    return openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      },
    })
  }

  useEffect(() => {
    const loadPhotos = async () => {
      try {
        const db = await initDB()
        const data: any = await db.get(STORE_NAME, params.id as string)
        if (data && data.items) {
          const photoItems = data.items.filter((i: any) => i.type === 'photo')
          setPhotos(photoItems)
          if (photoItems.length > 0) {
            setBackgroundId(photoItems[0].id)
          }
        }
      } catch (e) {
        console.error('Failed to load photos', e)
      }
    }
    loadPhotos()
  }, [params.id])

  const addPhotoOverlay = (shape: 'circle' | 'square') => {
    if (photos.length === 0) return
    const newOverlay: PhotoOverlay = {
      id: Date.now().toString(),
      photoId: photos[0].id,
      shape,
      x: 50,
      y: 50,
      size: 100
    }
    setPhotoOverlays([...photoOverlays, newOverlay])
  }

  const removeOverlay = (id: string) => {
    setPhotoOverlays(photoOverlays.filter(o => o.id !== id))
    if (selectedOverlay === id) setSelectedOverlay(null)
  }

  const updateOverlay = (id: string, updates: Partial<PhotoOverlay>) => {
    setPhotoOverlays(photoOverlays.map(o => 
      o.id === id ? { ...o, ...updates } : o
    ))
  }

  const handleMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedOverlay(id)
    setDragStart({ x: e.clientX, y: e.clientY })
    updateOverlay(id, { isDragging: true })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!selectedOverlay || !dragStart || !canvasRef.current) return
    
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const overlay = photoOverlays.find(o => o.id === selectedOverlay)
    if (!overlay) return

    const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100
    const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100

    const newX = Math.max(5, Math.min(95, overlay.x + deltaX))
    const newY = Math.max(5, Math.min(95, overlay.y + deltaY))

    updateOverlay(selectedOverlay, { x: newX, y: newY })
    setDragStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseUp = () => {
    if (selectedOverlay) {
      updateOverlay(selectedOverlay, { isDragging: false })
    }
    setDragStart(null)
  }

  const handleSizeChange = (id: string, size: number) => {
    updateOverlay(id, { size: Math.max(50, Math.min(300, size)) })
  }

  const handlePhotoChange = (id: string, photoId: number) => {
    updateOverlay(id, { photoId })
  }

  const handleSaveCover = async () => {
    try {
      const db = await initDB()
      const data: any = await db.get(STORE_NAME, params.id as string)
      if (data) {
        data.coverDesign = {
          backgroundId,
          textOverlays,
          photoOverlays
        }
        data.coverImageId = backgroundId
        await db.put(STORE_NAME, data, params.id as string)
        toast.success('Cover design saved!')
        router.push('/album')
      }
    } catch (e) {
      console.error('Failed to save cover', e)
      toast.error('Failed to save cover.')
    }
  }

  const backgroundPhoto = photos.find(p => p.id === backgroundId)

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <header className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ChevronLeft size={24} />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Design Album Cover</h1>
          <p className="text-slate-500">Create a custom cover with background, text, and photo shapes</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Preview Canvas */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div 
              ref={canvasRef}
              className="relative aspect-square bg-slate-900 rounded-2xl overflow-hidden select-none"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Background Photo */}
              {backgroundPhoto && (
                <img 
                  src={URL.createObjectURL(backgroundPhoto.file)} 
                  alt="Background" 
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}

              {/* Photo Overlays */}
              {photoOverlays.map(overlay => {
                const photo = photos.find(p => p.id === overlay.photoId)
                if (!photo) return null
                return (
                  <div
                    key={overlay.id}
                    onMouseDown={(e) => handleMouseDown(overlay.id, e)}
                    className={cn(
                      "absolute cursor-move overflow-hidden border-4 transition-all",
                      selectedOverlay === overlay.id ? "border-orange-500 scale-105 z-10" : "border-white/50",
                      overlay.shape === 'circle' ? "rounded-full" : "rounded-xl"
                    )}
                    style={{
                      left: `${overlay.x}%`,
                      top: `${overlay.y}%`,
                      width: `${overlay.size}px`,
                      height: `${overlay.size}px`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <img 
                      src={URL.createObjectURL(photo.file)} 
                      alt="Overlay" 
                      className="w-full h-full object-cover pointer-events-none"
                      draggable={false}
                    />
                  </div>
                )
              })}

              {/* Text Overlays */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-8">
                {textOverlays.title && (
                  <h2 className="text-4xl md:text-6xl font-black text-white drop-shadow-2xl mb-4 text-center">
                    {textOverlays.title}
                  </h2>
                )}
                {textOverlays.subtitle && (
                  <p className="text-xl md:text-2xl text-white/90 drop-shadow-lg text-center">
                    {textOverlays.subtitle}
                  </p>
                )}
                {textOverlays.date && (
                  <p className="text-sm md:text-base text-white/80 drop-shadow-md mt-4 uppercase tracking-wider font-bold">
                    {textOverlays.date}
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Controls */}
        <div className="space-y-6">
          {/* Background Selection */}
          <Card className="p-4">
            <Label className="text-sm font-bold mb-3 block">Background Photo</Label>
            <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {photos.map(photo => (
                <button
                  key={photo.id}
                  onClick={() => setBackgroundId(photo.id)}
                  className={cn(
                    "aspect-square rounded-lg overflow-hidden border-2 transition-all",
                    backgroundId === photo.id ? "border-orange-500 ring-2 ring-orange-200" : "border-slate-200 hover:border-orange-300"
                  )}
                >
                  <img src={URL.createObjectURL(photo.file)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </Card>

          {/* Text Overlays */}
          <Card className="p-4 space-y-4">
            <Label className="text-sm font-bold flex items-center gap-2">
              <Type size={16} />
              Text Overlays
            </Label>
            <div className="space-y-3">
              <Input 
                placeholder="Album Title" 
                value={textOverlays.title}
                onChange={(e) => setTextOverlays({...textOverlays, title: e.target.value})}
                className="h-10"
              />
              <Input 
                placeholder="Subtitle" 
                value={textOverlays.subtitle}
                onChange={(e) => setTextOverlays({...textOverlays, subtitle: e.target.value})}
                className="h-10"
              />
              <Input 
                placeholder="Date (e.g., Sep 2023)" 
                value={textOverlays.date}
                onChange={(e) => setTextOverlays({...textOverlays, date: e.target.value})}
                className="h-10"
              />
            </div>
          </Card>

          {/* Photo Shapes */}
          <Card className="p-4 space-y-4">
            <Label className="text-sm font-bold flex items-center gap-2">
              <ImageIcon size={16} />
              Photo Shapes
            </Label>
            <div className="flex gap-2">
              <Button onClick={() => addPhotoOverlay('circle')} variant="outline" className="flex-1">
                <Circle size={16} className="mr-2" />
                Circle
              </Button>
              <Button onClick={() => addPhotoOverlay('square')} variant="outline" className="flex-1">
                <Square size={16} className="mr-2" />
                Square
              </Button>
            </div>
            
            {photoOverlays.length > 0 && (
              <div className="space-y-3 mt-4">
                <Label className="text-xs text-slate-500">Added Shapes (Click to Select)</Label>
                {photoOverlays.map(overlay => {
                  const isSelected = selectedOverlay === overlay.id
                  return (
                    <div 
                      key={overlay.id} 
                      onClick={() => setSelectedOverlay(overlay.id)}
                      className={cn(
                        "p-3 rounded-lg cursor-pointer transition-all border-2",
                        isSelected ? "bg-orange-50 border-orange-500" : "bg-slate-50 border-transparent hover:border-orange-200"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex-1 text-xs font-bold capitalize">{overlay.shape} Shape</div>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={(e) => {
                            e.stopPropagation()
                            removeOverlay(overlay.id)
                          }}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={12} />
                        </Button>
                      </div>
                      
                      {isSelected && (
                        <div className="space-y-3 mt-3 pt-3 border-t">
                          <div className="space-y-1.5">
                            <Label className="text-[10px] text-slate-600">Size: {overlay.size}px</Label>
                            <input
                              type="range"
                              min="50"
                              max="300"
                              value={overlay.size}
                              onChange={(e) => handleSizeChange(overlay.id, parseInt(e.target.value))}
                              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                            />
                          </div>
                          
                          <div className="space-y-1.5">
                            <Label className="text-[10px] text-slate-600">Select Photo</Label>
                            <div className="grid grid-cols-4 gap-1">
                              {photos.map(photo => (
                                <button
                                  key={photo.id}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handlePhotoChange(overlay.id, photo.id)
                                  }}
                                  className={cn(
                                    "aspect-square rounded overflow-hidden border-2 transition-all",
                                    overlay.photoId === photo.id ? "border-orange-500 ring-1 ring-orange-200" : "border-slate-200 hover:border-orange-300"
                                  )}
                                >
                                  <img src={URL.createObjectURL(photo.file)} alt="" className="w-full h-full object-cover" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Save Button */}
          <Button 
            onClick={handleSaveCover} 
            className="w-full bg-orange-500 hover:bg-orange-600 h-12 text-base font-bold"
          >
            <Save size={18} className="mr-2" />
            Save Cover Design
          </Button>
        </div>
      </div>
    </div>
  )
}
