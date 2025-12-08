'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createGroup(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    const name = formData.get('name') as string;
    const description = formData.get('description') as string;

    if (!name) {
        throw new Error('Group name is required');
    }

    try {
        const group = await prisma.group.create({
            data: {
                name,
                description,
                members: {
                    create: {
                        userId: user.id,
                        role: 'admin',
                    },
                },
            },
        });

        revalidatePath('/groups');
        return { success: true, groupId: group.id };
    } catch (error) {
        console.error('Failed to create group:', error);
        return { success: false, error: 'Failed to create group' };
    }
}

export async function getUserGroups() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return [];
    }

    const groups = await prisma.group.findMany({
        where: {
            members: {
                some: {
                    userId: user.id,
                },
            },
        },
        include: {
            _count: {
                select: { members: true },
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
    });

    return groups;
}

export async function getGroupDetails(groupId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const group = await prisma.group.findUnique({
        where: {
            id: groupId,
            // Ensure the user is a member of the group
            members: {
                some: {
                    userId: user.id,
                },
            },
        },
        include: {
            members: {
                include: {
                    profile: true,
                },
            },
            invitations: true, // Only show invitations if admin? For now show all.
            _count: {
                select: { members: true },
            },
        },
    });

    return group;
}

export async function inviteUser(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'Unauthorized' };
    }

    const email = formData.get('email') as string;
    const groupId = formData.get('groupId') as string;

    if (!email || !groupId) {
        return { success: false, error: 'Email and Group ID are required' };
    }

    try {
        // Check if current user is admin of the group (Optional for now, but good practice)
        // ... logic or skip for mvp

        // Create invitation
        const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

        await prisma.invitation.create({
            data: {
                email,
                groupId,
                inviterId: user.id,
                token,
                expiresAt,
            },
        });

        // In a real app, send email here.
        // For now, return the link so the inviter can share it manually.
        const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${token}`;

        revalidatePath(`/groups/${groupId}`);
        return { success: true, inviteUrl };
    } catch (error) {
        console.error('Failed to invite user:', error);
        return { success: false, error: 'Failed to invite user' };
    }
}

export async function getInvitationDetails(token: string) {
    const invitation = await prisma.invitation.findUnique({
        where: { token },
        include: {
            group: true,
            inviter: true,
        },
    });

    if (!invitation) return null;
    if (invitation.expiresAt < new Date()) return null; // Expired
    if (invitation.status !== 'pending') return null; // Already used

    return invitation;
}

export async function acceptInvitation(token: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect(`/login?next=/invite/${token}`);
    }

    const invitation = await prisma.invitation.findUnique({
        where: { token },
    });

    if (!invitation || invitation.status !== 'pending' || invitation.expiresAt < new Date()) {
        return { success: false, error: 'Invalid or expired invitation' };
    }

    try {
        // Add user to group
        await prisma.groupMember.create({
            data: {
                userId: user.id,
                groupId: invitation.groupId,
                role: invitation.role,
            },
        });

        // Update invitation status
        await prisma.invitation.update({
            where: { id: invitation.id },
            data: { status: 'accepted' },
        });

        revalidatePath('/groups');
        return { success: true, groupId: invitation.groupId };
    } catch (error) {
        console.error('Failed to accept invitation:', error);
        // Check if already a member
        if ((error as any).code === 'P2002') {
            return { success: false, error: 'You are already a member of this group' };
        }
        return { success: false, error: 'Failed to join group' };
    }
}

export async function getUserInvitations() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || !user.email) {
        return [];
    }

    const invitations = await prisma.invitation.findMany({
        where: {
            email: user.email,
            status: 'pending',
            expiresAt: {
                gt: new Date(),
            },
        },
        include: {
            group: true,
            inviter: true,
        },
        orderBy: {
            createdAt: 'desc',
        },
    });

    return invitations;
}
