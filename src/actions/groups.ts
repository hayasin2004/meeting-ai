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
        // Generate a simple token (mock)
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

        revalidatePath(`/groups/${groupId}`);
        return { success: true };
    } catch (error) {
        console.error('Failed to invite user:', error);
        return { success: false, error: 'Failed to invite user' };
    }
}
