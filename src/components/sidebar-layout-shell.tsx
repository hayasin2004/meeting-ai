'use client'

import { usePathname } from 'next/navigation'
import { Sidebar } from './sidebar'
export function SidebarLayoutShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    // Hide sidebar on landing page, login, signup
    // Also likely on auth routes
    const isPublic = pathname === '/' || pathname.startsWith('/login') || pathname.startsWith('/signup') || pathname.startsWith('/auth')

    if (isPublic) {
        return <>{children}</>
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f4f0' }}>
            <Sidebar />
            <main style={{ flex: 1, overflowY: 'auto', maxHeight: '100vh', position: 'relative' }}>
                {children}
            </main>
        </div>
    )
}
