'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function getCurrentUserForPresence() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return null
    }

    // Try to find profile or use email as fallback for name
    const profile = await prisma.profile.findUnique({
        where: { userId: user.id }
    })

    // Generate a consistent color based on user ID
    const colors = [
        'from-red-200 to-red-300',
        'from-orange-200 to-orange-300',
        'from-amber-200 to-amber-300',
        'from-yellow-200 to-yellow-300',
        'from-lime-200 to-lime-300',
        'from-green-200 to-green-300',
        'from-emerald-200 to-emerald-300',
        'from-teal-200 to-teal-300',
        'from-cyan-200 to-cyan-300',
        'from-sky-200 to-sky-300',
        'from-blue-200 to-blue-300',
        'from-indigo-200 to-indigo-300',
        'from-violet-200 to-violet-300',
        'from-purple-200 to-purple-300',
        'from-fuchsia-200 to-fuchsia-300',
        'from-pink-200 to-pink-300',
        'from-rose-200 to-rose-300',
    ]

    // Simple hash function for color selection
    const hash = user.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const color = colors[hash % colors.length]

    return {
        id: user.id,
        name: profile?.email.split('@')[0] || user.email?.split('@')[0] || 'Guest',
        color: color
    }
}
