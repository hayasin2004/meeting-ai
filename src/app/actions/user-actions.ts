'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function hasRole(requiredRoles: string[]) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return false

    const profile = await prisma.profile.findUnique({
        where: { userId: user.id },
    })

    if (!profile) return false

    return requiredRoles.includes(profile.role)
}

export async function getProfile(userId?: string) {
    const supabase = await createClient()

    // If userId is not provided, get current user's profile
    if (!userId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return null
        userId = user.id
    }

    // Try to find by Profile ID (UUID) or Supabase User ID
    // Since argument is just "userId", let's assume it could be either.
    // However, existing logic mostly uses userId.
    // Let's stick strictly to userId (Supabase ID) for now if possible,
    // but the `userId` arg here might be the Profile ID in some contexts.
    // Let's assume it's the Supabase UUID (userId field in Profile).

    // Wait, the requester might pass profile.id (which is UUID) or auth.user.id (which is UUID).
    // Our schema has userId (unique) and id (pk).

    // Ideally we assume the arg is the Supabase User ID if we want "Get Profile for User X".

    const profile = await prisma.profile.findFirst({
        where: {
            OR: [
                { userId: userId },
                { id: userId } // Allow fetching by Profile ID too
            ]
        }
    })

    return profile
}

export async function getCurrentUserProfile() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    console.log('getCurrentUserProfile:')
    console.log('- Supabase User:', user ? user.id : 'NULL')

    if (!user) return null

    return await prisma.profile.findUnique({
        where: { userId: user.id },
    })
}

export async function updateProfile(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('User not authenticated')
    }

    const bio = formData.get('bio') as string
    const statusMessage = formData.get('statusMessage') as string
    const avatarUrl = formData.get('avatarUrl') as string
    const name = formData.get('name') as string
    const role = formData.get('role') as string

    // Update using userId
    await prisma.profile.update({
        where: { userId: user.id },
        data: {
            bio,
            statusMessage,
            avatarUrl,
            name,
            role,
        },
    })

    revalidatePath('/dashboard')
    revalidatePath('/profile')
}

export async function getAllUsers() {
    // For DM list population.
    // TODO: Pagination?
    // TODO: Security? Users can likely see all other users in an internal tool context.

    return await prisma.profile.findMany({
        orderBy: { name: 'asc' },
    })
}
