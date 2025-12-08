'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function sendDirectMessage(receiverProfileId: string, content: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('User not authenticated')
    }

    const senderProfile = await prisma.profile.findUnique({
        where: { userId: user.id },
    })

    if (!senderProfile) {
        throw new Error('Sender profile not found')
    }

    await prisma.directMessage.create({
        data: {
            content,
            senderId: senderProfile.id,
            receiverId: receiverProfileId,
        },
    })

    // We could trigger a realtime event here if using Supabase Realtime separately,
    // but for now relying on server action return or polling/revalidation.

    revalidatePath('/dashboard')
}

export async function getDirectMessages(otherProfileId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('User not authenticated')
    }

    const myProfile = await prisma.profile.findUnique({
        where: { userId: user.id },
    })

    if (!myProfile) {
        throw new Error('Profile not found')
    }

    // Fetch messages where (sender is me AND receiver is them) OR (sender is them AND receiver is me)
    return await prisma.directMessage.findMany({
        where: {
            OR: [
                {
                    senderId: myProfile.id,
                    receiverId: otherProfileId,
                },
                {
                    senderId: otherProfileId,
                    receiverId: myProfile.id,
                },
            ],
        },
        orderBy: {
            createdAt: 'asc',
        },
        include: {
            sender: true,
            receiver: true,
        },
    })
}

export async function getRecentConversations() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return []
    }

    const myProfile = await prisma.profile.findUnique({
        where: { userId: user.id }
    })

    if (!myProfile) return []

    // This is a bit complex in Prisma without raw SQL for strict "distinct conversations".
    // For MVP, we can fetch all messages involving the user and process in JS,
    // or better, fetch distinct senderIds and receiverIds from my messages.

    // Let's fetch the messages involving me, ordered by date desc.
    const messages = await prisma.directMessage.findMany({
        where: {
            OR: [
                { senderId: myProfile.id },
                { receiverId: myProfile.id }
            ]
        },
        orderBy: { createdAt: 'desc' },
        include: {
            sender: true,
            receiver: true
        },
        take: 50 // Limitation for performance
    })

    // Extract unique other participants
    const conversationPartners = new Map<string, any>()

    for (const msg of messages) {
        const otherId = msg.senderId === myProfile.id ? msg.receiverId : msg.senderId
        const otherProfile = msg.senderId === myProfile.id ? msg.receiver : msg.sender

        if (!conversationPartners.has(otherId)) {
            conversationPartners.set(otherId, {
                profile: otherProfile,
                lastMessage: msg
            })
        }
    }

    return Array.from(conversationPartners.values())
}
