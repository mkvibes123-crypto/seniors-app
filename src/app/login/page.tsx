'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, Lock, User, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { motion } from 'framer-motion'

const VALID_USERS = [
  { username: 'Ak31805', password: 'ajithkumar' },
  { username: 'Rk201202', password: 'rishikesan' },
  { username: 'Jv24904', password: 'jeevitha' },
  { username: 'Sr81204', password: 'surya' },
  { username: 'Rl26204', password: 'rachel' },
  { username: 'Kk8604', password: 'karthick' },
  { username: 'Mm1000', password: 'manimala' },
  { username: 'Mk141105', password: 'manikandan' },
]

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Check credentials
    const foundUser = VALID_USERS.find(
      u => u.username === username && u.password === password
    )

    setTimeout(() => {
      if (foundUser) {
        toast.success(`Welcome back, ${foundUser.username}!`)
        login(foundUser.username)
      } else {
        toast.error('Invalid username or password.')
        setIsLoading(false)
      }
    }, 800)
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-6">
          <img 
            src="/homies-logo.png" 
            alt="Homies Logo" 
            className="w-24 h-24 object-contain mx-auto mb-4" 
          />
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Homies Login</h1>
          <p className="text-slate-500 mt-2 font-medium">Enter your credentials to access the app</p>
        </div>

        <Card className="border-none shadow-2xl bg-white ring-1 ring-slate-100 overflow-hidden rounded-[32px]">
          <CardHeader className="bg-slate-50/50 border-b p-8 pb-6">
            <CardTitle className="text-xl font-bold text-slate-800">Secure Access</CardTitle>
            <CardDescription>Built-in profiles only</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-slate-700 font-bold ml-1">Username</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <Input 
                    id="username" 
                    placeholder="Enter your username" 
                    className="pl-12 h-14 bg-slate-50 border-none rounded-2xl focus-visible:ring-blue-900 font-medium"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-700 font-bold ml-1">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <Input 
                    id="password" 
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password" 
                    className="pl-12 pr-12 h-14 bg-slate-50 border-none rounded-2xl focus-visible:ring-blue-900 font-medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-900 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-orange-500 hover:bg-orange-600 h-14 rounded-2xl shadow-lg shadow-orange-200 font-bold text-lg mt-4"
              >
                {isLoading ? 'Verifying...' : 'Login Now'}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p className="text-center mt-8 text-slate-400 text-xs uppercase tracking-[0.2em] font-bold">
          International Level Protection
        </p>
      </motion.div>
    </div>
  )
}
