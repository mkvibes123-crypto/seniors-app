'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Library, MessageSquare, Sticker, BookOpen, LogOut, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/auth-context'

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/album', icon: Library, label: 'Album' },
  { href: '/chat', icon: MessageSquare, label: 'Chat' },
  { href: '/sticker', icon: Sticker, label: 'Sticker' },
  { href: '/memory-book', icon: BookOpen, label: 'Memory Book' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout, isLoading } = useAuth()

  if (isLoading || !user || pathname === '/login') return null

  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-white h-screen sticky top-0">
      <div className="p-4">
        <div className="flex items-center gap-3">
          <img src="/homies-logo.png" alt="Homies Logo" className="w-12 h-12 object-contain" />
        </div>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <span
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                pathname === item.href
                  ? "bg-orange-500 text-white font-bold shadow-lg shadow-orange-200"
                  : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
              )}
            >
              <item.icon size={20} />
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
      <div className="p-4 mt-auto border-t space-y-4">
        <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
            <User size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{user.username}</p>
            <p className="text-[10px] text-slate-500 uppercase font-black">{user.isAdmin ? 'Admin' : 'Member'}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-bold text-sm"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}

export function MobileNav() {
  const pathname = usePathname()
  const { user, isLoading } = useAuth()

  if (isLoading || !user || pathname === '/login') return null

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-white flex justify-around p-2 z-50">
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <span
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
              pathname === item.href
                ? "text-orange-500"
                : "text-slate-500"
            )}
          >
            <item.icon size={20} />
            <span className="text-[10px] uppercase font-bold tracking-tighter">{item.label}</span>
          </span>
        </Link>
      ))}
    </nav>
  )
}
