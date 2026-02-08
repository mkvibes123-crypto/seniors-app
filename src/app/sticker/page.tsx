'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, Download, Type, Move, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function StickerPage() {
  const [image, setImage] = useState<string | null>(null)
  const [stickerText, setStickerText] = useState('Awesome!')
  const [textPosition, setTextPosition] = useState({ x: 50, y: 50 })
  const [textColor, setTextColor] = useState('#ffffff')
  const stickerRef = useRef<HTMLDivElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(URL.createObjectURL(file))
      toast.success('Photo uploaded! Now add your text.')
    }
  }

  const handleCreateSticker = () => {
    if (!image) return
    toast.success('Sticker created! (Download simulation)')
    // In a real app, we'd use html2canvas or similar to export this div as an image
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <header className="mb-8 text-center sm:text-left">
        <h1 className="text-3xl font-bold text-slate-900">Sticker Creator</h1>
        <p className="text-slate-500">Transform your photos into professional stickers.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardContent className="p-0 flex items-center justify-center bg-slate-100 min-h-[400px] sm:min-h-[500px] relative">
              {image ? (
                <div ref={stickerRef} className="relative w-full max-w-sm aspect-square bg-white shadow-2xl rounded-3xl overflow-hidden border-4 border-white m-4">
                  <img src={image} alt="Sticker Base" className="w-full h-full object-cover" />
                  <div 
                    className="absolute cursor-move select-none p-2 rounded"
                    style={{ 
                      left: `${textPosition.x}%`, 
                      top: `${textPosition.y}%`,
                      transform: 'translate(-50%, -50%)',
                      color: textColor,
                      textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                      fontSize: '2rem',
                      fontWeight: 'bold',
                      fontFamily: 'system-ui'
                    }}
                    onMouseDown={(e) => {
                      // Simple drag simulation logic could go here
                    }}
                  >
                    {stickerText}
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center cursor-pointer p-12">
                  <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mb-4 text-orange-600">
                    <Plus size={40} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-700">Upload your photo</h3>
                  <p className="text-slate-400 text-sm">Select a photo to start making a sticker</p>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg">Customization</CardTitle>
              <CardDescription>Edit text and colors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="text">Sticker Text</Label>
                <div className="relative">
                  <Type className="absolute left-3 top-3 text-slate-400" size={18} />
                  <Input 
                    id="text" 
                    value={stickerText}
                    onChange={(e) => setStickerText(e.target.value)}
                    className="pl-10"
                    placeholder="Enter sticker text..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Text Color</Label>
                <div className="flex gap-2">
                  {['#ffffff', '#000000', '#10b981', '#ef4444', '#3b82f6', '#f59e0b'].map(color => (
                    <button
                      key={color}
                      className={cn(
                        "w-8 h-8 rounded-full border-2",
                        textColor === color ? "border-slate-800" : "border-transparent"
                      )}
                      style={{ backgroundColor: color }}
                      onClick={() => setTextColor(color)}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Text Position</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Horizontal</span>
                    <Input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={textPosition.x}
                      onChange={(e) => setTextPosition({ ...textPosition, x: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Vertical</span>
                    <Input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={textPosition.y}
                      onChange={(e) => setTextPosition({ ...textPosition, y: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t space-y-3">
                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  disabled={!image}
                  onClick={handleCreateSticker}
                >
                  <Download size={18} className="mr-2" />
                  Create Sticker
                </Button>
                <Button variant="outline" className="w-full" onClick={() => setImage(null)} disabled={!image}>
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-orange-500 text-white">
            <CardContent className="p-6">
              <h4 className="font-bold flex items-center gap-2 mb-2">
                <Move size={18} />
                Pro Tip
              </h4>
              <p className="text-orange-50 text-xs leading-relaxed">
                Use high-quality portraits for the best results. You can drag the text position using the sliders.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
