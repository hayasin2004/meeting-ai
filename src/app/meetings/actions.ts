'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { generateDiscussion, verifyDiscussion, generateDiagramCode, generateImagePrompt, generateSlides } from '@/lib/gemini'
import { runMultiModelDiscussion } from '@/lib/multi-model'

import { generateImage } from '@/lib/openai'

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

    // Check Role - REMOVED to allow all users to create meetings
    // const profile = await prisma.profile.findUnique({
    //     where: { id: profileId },
    //     select: { role: true }
    // })
    // if (!profile || !['PRESIDENT', 'MANAGER'].includes(profile.role)) {
    //     throw new Error('Unauthorized: Only PRESIDENT or MANAGER can create meetings.')
    // }

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const format = formData.get('format') as string
    const groupId = formData.get('groupId') as string | null

    const meeting = await prisma.meeting.create({
        data: {
            title,
            description,
            format,
            profileId,
            groupId: groupId || undefined,
        },
    })

    if (groupId) {
        revalidatePath(`/groups/${groupId}`)
    }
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

export async function getMeetings(groupId?: string) {
    const profileId = await getProfileId()

    if (groupId) {
        // Verify group membership
        const member = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId: (await createClient().then(c => c.auth.getUser())).data.user!.id,
                    groupId
                }
            }
        });

        if (!member) {
            return [] // Or throw error? For now returning empty list is safer for UI
        }

        return await prisma.meeting.findMany({
            where: { groupId },
            orderBy: { createdAt: 'desc' },
            include: {
                participants: true,
                results: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        })
    }

    return await prisma.meeting.findMany({
        where: { profileId, groupId: null }, // Only show personal meetings if no group specified
        orderBy: { createdAt: 'desc' },
        include: {
            participants: true,
            results: {
                orderBy: { createdAt: 'desc' }
            }
        }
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

    if (!meeting) {
        throw new Error('Meeting not found')
    }

    try {
        const result = await generateDiscussion(
            meeting.title,
            meeting.format,
            meeting.agendaItems,
            meeting.participants
        )

        const verificationRaw = await verifyDiscussion(
            meeting.agendaItems,
            meeting.participants,
            result
        )

        let verificationJson
        try {
            verificationJson = JSON.parse(verificationRaw)
        } catch (e) {
            console.error('Failed to parse verification JSON', e)
            verificationJson = { score: 'Unknown', issues: [] }
        }

        await prisma.discussionResult.create({
            data: {
                content: result,
                meetingId: meeting.id,
                verification: verificationJson,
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

export async function generateVisuals(meetingId: string, resultId: string) {
    const profileId = await getProfileId()

    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: { results: true },
    })

    if (!meeting) {
        throw new Error('Meeting not found')
    }

    const result = await prisma.discussionResult.findUnique({
        where: { id: resultId },
    })

    if (!result) {
        throw new Error('Result not found')
    }

    try {
        // 1. Generate Mermaid Code (using Gemini)
        const mermaidCode = await generateDiagramCode(result.content)

        // 2. Generate Image Prompt (using Gemini)
        const imagePrompt = await generateImagePrompt(result.content)

        // 3. Generate Image (using OpenAI DALL-E) - Optional if API key missing
        let imageUrl = null
        if (process.env.OPENAI_API_KEY) {
            imageUrl = await generateImage(imagePrompt)
        }

        // 4. Save to DB
        await prisma.discussionResult.update({
            where: { id: resultId },
            data: {
                visuals: {
                    mermaidCode,
                    imagePrompt,
                    imageUrl: imageUrl || '',
                },
            },
        })

        revalidatePath(`/meetings/${meetingId}`)
    } catch (error) {
        console.error('Error generating visuals:', error)
        throw new Error('Failed to generate visuals')
    }
}

export async function generatePresentation(meetingId: string, resultId: string) {
    const profileId = await getProfileId()

    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: { results: true },
    })

    if (!meeting) {
        throw new Error('Meeting not found')
    }

    const result = await prisma.discussionResult.findUnique({
        where: { id: resultId },
    })

    if (!result) {
        throw new Error('Result not found')
    }

    try {
        const slidesRaw = await generateSlides(result.content)

        let slidesJson
        try {
            slidesJson = JSON.parse(slidesRaw)
        } catch (e) {
            console.error('Failed to parse slides JSON', e)
            // Fallback or retry logic could go here
            throw new Error('Failed to parse slides')
        }

        await prisma.discussionResult.update({
            where: { id: resultId },
            data: {
                presentation: slidesJson,
            },
        })

        revalidatePath(`/meetings/${meetingId}`)
    } catch (error) {
        console.error('Error generating presentation:', error)
        throw new Error('Failed to generate presentation')
    }
}

export async function generateConsensus(meetingId: string, resultId: string) {
    const profileId = await getProfileId()

    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
            agendaItems: true,
            participants: true,
            results: true
        },
    })

    if (!meeting) {
        throw new Error('Meeting not found')
    }

    // Verify result exists
    const result = await prisma.discussionResult.findUnique({
        where: { id: resultId },
    })

    if (!result) {
        throw new Error('Result not found')
    }

    try {
        const modelsResults = await runMultiModelDiscussion({
            title: meeting.title,
            format: meeting.format,
            agendaItems: meeting.agendaItems,
            participants: meeting.participants,
        })

        await prisma.discussionResult.update({
            where: { id: resultId },
            data: {
                multiModelResults: { results: modelsResults } as any,
            },
        })

        revalidatePath(`/meetings/${meetingId}`)
    } catch (error) {
        console.error('Error generating consensus:', error)
        throw new Error('Failed to generate consensus')
    }
}

export async function saveDiscussionResult(meetingId: string, content: string) {
    const profileId = await getProfileId()

    const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: { agendaItems: true, participants: true }
    })

    if (!meeting) {
        throw new Error('Meeting not found')
    }

    try {
        console.log('saveDiscussionResult called. MeetingId:', meetingId, 'Content length:', content?.length);
        // Run verification on the full content
        const verificationRaw = await verifyDiscussion(
            meeting.agendaItems,
            meeting.participants,
            content
        )

        console.log('Verification Raw:', verificationRaw);

        let verificationJson
        try {
            verificationJson = JSON.parse(verificationRaw)
        } catch (e) {
            console.error('Failed to parse verification JSON', e)
            verificationJson = { score: 'Unknown', issues: [] }
        }

        await prisma.discussionResult.create({
            data: {
                content: content,
                meetingId: meeting.id,
                verification: verificationJson
            },
        })

        revalidatePath(`/meetings/${meetingId}`)
    } catch (error) {
        console.error('Error saving discussion result:', error)
        throw new Error('議論結果の保存に失敗しました')
    }
}
