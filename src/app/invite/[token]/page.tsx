import { acceptInvitation, getInvitationDetails } from '@/actions/groups';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';

export default async function InvitePage({ params }: { params: { token: string } }) {
    const invitation = await getInvitationDetails(params.token);

    if (!invitation) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-destructive">Invalid Invitation</CardTitle>
                        <CardDescription>
                            This invitation is invalid, expired, or has already been used.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button asChild variant="outline" className="w-full">
                            <a href="/dashboard">Go to Dashboard</a>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    async function handleAccept() {
        'use server';
        const result = await acceptInvitation(params.token);
        if (result.success && result.groupId) {
            redirect(`/groups/${result.groupId}`);
        } else {
            // In a real app we might want to show a toast or error message.
            // For a server action in a server component, we'd typically need a client component wrapper 
            // to show dynamic errors, strictly speaking.
            // But if it fails, it might be auth or already member.
            // We can redirect to dashboard with error param or just redirect if "already member".

            // If error is "already member", we can just go to group.
            if (result.error && result.error.includes('already a member')) {
                const details = await getInvitationDetails(params.token);
                if (details) {
                    redirect(`/groups/${details.groupId}`);
                }
            }

            // Fallback error handling
            throw new Error(result.error);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4 bg-muted/50">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center">
                    <CardTitle>Group Invitation</CardTitle>
                    <CardDescription>
                        You have been invited to join a group.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                    <div className="space-y-2">
                        <h3 className="font-semibold text-xl">{invitation.group.name}</h3>
                        {invitation.group.description && (
                            <p className="text-muted-foreground">{invitation.group.description}</p>
                        )}
                    </div>

                    <div className="text-sm text-muted-foreground pt-4 border-t">
                        Invited by <span className="font-medium text-foreground">{invitation.inviter.name || invitation.inviter.email}</span>
                    </div>
                </CardContent>
                <CardFooter>
                    <form action={handleAccept} className="w-full">
                        <Button className="w-full" size="lg">
                            Join Group
                        </Button>
                    </form>
                </CardFooter>
            </Card>
        </div>
    );
}
