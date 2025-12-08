'use server';

import { prisma } from '@/lib/prisma';

export async function createTestUser() {
    try {
        const id = crypto.randomUUID();
        const email = `test.user.${id.substring(0, 8)}@example.com`;

        const user = await prisma.profile.create({
            data: {
                userId: id, // Fake Supabase ID
                email: email,
                name: 'Test Agent',
                role: 'USER',
                bio: 'I am a test user created for debugging.',
                avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`,
            }
        });

        return { success: true, user };
    } catch (error: any) {
        console.error('Failed to create test user:', error);
        return { success: false, error: error.message };
    }
}

export async function simulateInviteFromTestUser(testUserId: string, targetEmail: string, groupId: string) {
    try {
        const testUser = await prisma.profile.findUnique({
            where: { userId: testUserId }
        });

        if (!testUser) {
            return { success: false, error: 'Test user not found' };
        }

        const token = Math.random().toString(36).substring(2, 15);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await prisma.invitation.create({
            data: {
                email: targetEmail,
                groupId,
                inviterId: testUser.userId,
                token,
                expiresAt,
            }
        });

        return { success: true };
    } catch (error: any) {
        console.error('Failed to invite from test user:', error);
        return { success: false, error: error.message };
    }
}

export async function getTestUsers() {
    return await prisma.profile.findMany({
        where: {
            email: {
                startsWith: 'test.user.'
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
}
