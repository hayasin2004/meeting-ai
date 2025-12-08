'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function sendMessage(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'Unauthorized' };
    }

    const content = formData.get('content') as string;
    const groupId = formData.get('groupId') as string;

    if (!content || !groupId) {
        return { success: false, error: 'Content and Group ID are required' };
    }

    try {
        const message = await prisma.message.create({
            data: {
                content,
                groupId,
                userId: user.id,
            },
            include: {
                sender: true,
            }
        });

        // Note: Revalidate path might not be enough for realtime, 
        // but it helps initially load the page. 
        // Realtime updates handled by Supabase subscription on client.
        return { success: true, message };
    } catch (error) {
        console.error('Failed to send message:', error);
        return { success: false, error: 'Failed to send message' };
    }
}

export async function getGroupMessages(groupId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return [];
    }

    // Verify group membership? (Optional for now)

    const messages = await prisma.message.findMany({
        where: {
            groupId,
        },
        include: {
            sender: true,
        },
        orderBy: {
            createdAt: 'asc',
        },
        take: 50, // Limit initial load
    });

    return messages;
}
