import { prisma } from '@/lib/prisma';
import { getGroupDetails } from '@/actions/groups';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const groupId = searchParams.get('groupId');

    if (!groupId) {
        return NextResponse.json({ error: 'GroupId is required' }, { status: 400 });
    }

    try {
        console.log('Debugging Group ID:', groupId);
        // Note: We bypass auth here to just check if the group exists and its structure.
        const group = await prisma.group.findUnique({
            where: { id: groupId },
            include: {
                members: {
                    include: {
                        profile: true,
                    },
                },
                invitations: true,
            },
        });
        return NextResponse.json({ group });
    } catch (error: any) {
        console.error('Debug Error:', error);
        return NextResponse.json({
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
