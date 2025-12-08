'use client';

import { createTestUser, getTestUsers, simulateInviteFromTestUser } from '@/actions/debug-test';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';

export function DevTools({ groupId, currentUserId, currentUserEmail }: { groupId: string, currentUserId: string, currentUserEmail: string }) {
    const [testUsers, setTestUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        loadTestUsers();
    }, []);

    async function loadTestUsers() {
        const users = await getTestUsers();
        setTestUsers(users);
    }

    async function handleCreateTestUser() {
        startTransition(async () => {
            await createTestUser();
            await loadTestUsers();
        });
    }

    async function handleInviteMe(testUserId: string) {
        startTransition(async () => {
            const result = await simulateInviteFromTestUser(testUserId, currentUserEmail, groupId);
            if (result.success) {
                alert('Test User invited you! Check "Pending Invitations".');
                // You might need to refresh the page to see the invitation
            } else {
                alert('Failed to invite: ' + result.error);
            }
        });
    }

    // Only show if localhost or specific condition, but for now always show as requested
    return (
        <Card className="mt-8 border-yellow-400 bg-yellow-50/50">
            <CardHeader>
                <CardTitle className="text-yellow-700 text-lg flex items-center gap-2">
                    🛠️ Developer Tools (Test Users)
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Button onClick={handleCreateTestUser} disabled={isPending} variant="secondary">
                            {isPending ? <Loader2 className="animate-spin mr-2" /> : null}
                            Create New Test User
                        </Button>
                        <span className="text-sm text-muted-foreground">{testUsers.length} test users found</span>
                    </div>

                    <div className="grid gap-2 max-h-[200px] overflow-y-auto">
                        {testUsers.map(user => (
                            <div key={user.id} className="flex items-center justify-between p-2 bg-white rounded border">
                                <div className="text-sm">
                                    <p className="font-bold">{user.email}</p>
                                    <p className="text-xs text-muted-foreground">ID: {user.userId}</p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleInviteMe(user.userId)}
                                    disabled={isPending}
                                >
                                    Invite Me to this Group
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
