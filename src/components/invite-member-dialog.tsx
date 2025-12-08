'use client';

import { inviteUser } from '@/actions/groups';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus } from 'lucide-react';
import { useState, useTransition } from 'react';

export function InviteMemberDialog({ groupId }: { groupId: string }) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [inviteUrl, setInviteUrl] = useState<string | null>(null);

    async function onSubmit(formData: FormData) {
        startTransition(async () => {
            const result = await inviteUser(formData);
            if (result.success && result.inviteUrl) {
                setInviteUrl(result.inviteUrl);
                // alert('Invitation sent successfully!');
            } else {
                alert('Failed to invite user: ' + result.error);
            }
        });
    }

    const handleCopy = () => {
        if (inviteUrl) {
            navigator.clipboard.writeText(inviteUrl);
            alert('Copied to clipboard!');
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
        if (!newOpen) {
            setInviteUrl(null); // Reset on close
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Invite Member
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite Member</DialogTitle>
                    <DialogDescription>
                        Send an invitation to join this group via email.
                    </DialogDescription>
                </DialogHeader>

                {inviteUrl ? (
                    <div className="grid gap-4 py-4">
                        <div className="flex items-center gap-2 p-4 bg-muted rounded-lg break-all">
                            <p className="text-sm font-mono">{inviteUrl}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Share this link with the user to let them join the group.
                        </p>
                        <Button onClick={handleCopy} variant="secondary" className="w-full">
                            Copy Link
                        </Button>
                    </div>
                ) : (
                    <form action={onSubmit}>
                        <input type="hidden" name="groupId" value={groupId} />
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" name="email" type="email" placeholder="colleague@example.com" required />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={isPending}>
                                {isPending ? 'Generating Link...' : 'Generate Invite Link'}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
