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
