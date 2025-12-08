'use client';

import { acceptInvitation } from '@/actions/groups';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail } from 'lucide-react';
import { useTransition } from 'react';

// Define filtered type based on what we return from getUserInvitations
type Invitation = {
    id: string;
    token: string;
    group: {
        name: string;
    };
    inviter: {
        name: string | null;
        email: string;
    };
    createdAt: Date;
};

export function PendingInvitations({ invitations }: { invitations: any[] }) {
    const [isPending, startTransition] = useTransition();

    if (invitations.length === 0) return null;

    const handleAccept = (token: string) => {
        startTransition(async () => {
            await acceptInvitation(token);
        });
    };

    return (
        <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
                <CardTitle className="flex items-center text-lg">
                    <Mail className="mr-2 h-5 w-5 text-primary" />
                    Pending Invitations
                </CardTitle>
                <CardDescription>
                    You have been invited to join the following groups.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {invitations.map((invite) => (
                        <div key={invite.id} className="flex items-center justify-between p-4 bg-background rounded-lg border">
                            <div className="flex-1">
                                <h4 className="font-semibold">{invite.group.name}</h4>
                                <p className="text-sm text-muted-foreground">
                                    Invited by {invite.inviter.name || invite.inviter.email}
                                </p>
                            </div>
                            <Button
                                onClick={() => handleAccept(invite.token)}
                                disabled={isPending}
                                size="sm"
                            >
                                {isPending ? 'Joining...' : 'Accept Invitation'}
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
