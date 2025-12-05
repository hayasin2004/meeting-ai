'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { generateDiscussion } from '@/lib/gemini'

async function getProfileId() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('User not authenticated')
    }

    // Find or create profile
    let profile = await prisma.profile.findUnique({
        where: { userId: user.id },
    })

    if (!profile) {
        profile = await prisma.profile.create({
            data: {
                userId: user.id,
                email: user.email!,
            },
        })
    }

    return profile.id
}

export async function createMeeting(formData: FormData) {
    const profileId = await getProfileId()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const format = formData.get('format') as string

    const meeting = await prisma.meeting.create({
        data: {
            title,
            description,
            format,
            profileId,
        },
    })

    revalidatePath('/dashboard')
    redirect(`/meetings/${meeting.id}`)
}

export async function updateMeeting(id: string, formData: FormData) {
    const profileId = await getProfileId()

    // Verify ownership
    const meeting = await prisma.meeting.findUnique({
        where: { id },
    })

    if (!meeting || meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const format = formData.get('format') as string

    await prisma.meeting.update({
        where: { id },
        data: {
            title,
            description,
            format,
        },
    })

    revalidatePath(`/meetings/${id}`)
    revalidatePath('/dashboard')
}

export async function deleteMeeting(id: string) {
    const profileId = await getProfileId()

    // Verify ownership
    const meeting = await prisma.meeting.findUnique({
        where: { id },
    })

    if (!meeting || meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    await prisma.meeting.delete({
        where: { id },
    })

    revalidatePath('/dashboard')
    redirect('/dashboard')
}

export async function getMeetings() {
    const profileId = await getProfileId()

    return await prisma.meeting.findMany({
        where: { profileId },
        orderBy: { createdAt: 'desc' },
    })
}

export async function getMeeting(id: string) {
    const profileId = await getProfileId()

    const meeting = await prisma.meeting.findUnique({
        where: { id },
        include: {
            agendaItems: true,
            participants: true,
            results: true,
        },
    })

    if (!meeting || meeting.profileId !== profileId) {
        return null
    }

    return meeting
}

export async function addAgendaItem(meetingId: string, formData: FormData) {
    const profileId = await getProfileId()

    // Verify ownership
    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
    })

    if (!meeting || meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    const content = formData.get('content') as string

    await prisma.agendaItem.create({
        data: {
            content,
            meetingId,
        },
    })

    revalidatePath(`/meetings/${meetingId}`)
}

export async function deleteAgendaItem(itemId: string, meetingId: string) {
    const profileId = await getProfileId()

    // Verify ownership through meeting
    const item = await prisma.agendaItem.findUnique({
        where: { id: itemId },
        include: { meeting: true },
    })

    if (!item || item.meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    await prisma.agendaItem.delete({
        where: { id: itemId },
    })

    revalidatePath(`/meetings/${meetingId}`)
}

export async function addParticipant(meetingId: string, formData: FormData) {
    const profileId = await getProfileId()

    // Verify ownership
    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
    })

    if (!meeting || meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    const name = formData.get('name') as string
    const role = formData.get('role') as string
    const personality = formData.get('personality') as string

    await prisma.aIParticipant.create({
        data: {
            name,
            role,
            personality,
            meetingId,
        },
    })

    revalidatePath(`/meetings/${meetingId}`)
}

export async function deleteParticipant(participantId: string, meetingId: string) {
    const profileId = await getProfileId()

    // Verify ownership through meeting
    const participant = await prisma.aIParticipant.findUnique({
        where: { id: participantId },
        include: { meeting: true },
    })

    if (!participant || participant.meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    await prisma.aIParticipant.delete({
        where: { id: participantId },
    })

    revalidatePath(`/meetings/${meetingId}`)
}

export async function startDiscussion(meetingId: string) {
    const profileId = await getProfileId()

    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
            agendaItems: true,
            participants: true,
        },
    })

    if (!meeting || meeting.profileId !== profileId) {
        throw new Error('Unauthorized')
    }

    try {
        const result = await generateDiscussion(
            meeting.title,
            meeting.format,
            meeting.agendaItems,
            meeting.participants
        )

        await prisma.discussionResult.create({
            data: {
                content: result,
                meetingId: meeting.id,
            },
        })

        revalidatePath(`/meetings/${meetingId}`)
    } catch (error) {
        console.error('Error generating discussion:', error)
        if (error instanceof Error) {
            throw new Error(`Failed to generate discussion: ${error.message}`)
        }
        throw new Error('Failed to generate discussion: Unknown error')
    }
}
