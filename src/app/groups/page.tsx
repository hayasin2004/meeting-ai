import { getUserGroups, getUserInvitations } from '@/actions/groups';
import { CreateGroupDialog } from '@/components/create-group-dialog';
import { PendingInvitations } from '@/components/pending-invitations';
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Users } from 'lucide-react';
import Link from 'next/link';

export default async function GroupsPage() {
    const [groups, invitations] = await Promise.all([
        getUserGroups(),
        getUserInvitations(),
    ]);

    return (
        <div className="container mx-auto py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Groups</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your teams and collaborative spaces.
                    </p>
                </div>

                <CreateGroupDialog />
            </div>

            <PendingInvitations invitations={invitations} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map((group) => (
                    <Link href={`/groups/${group.id}`} key={group.id} className="block group">
                        <Card className="h-full transition-colors hover:border-primary/50">
                            <CardHeader>
                                <CardTitle>{group.name}</CardTitle>
                                <CardDescription className="line-clamp-2">
                                    {group.description || 'No description provided.'}
                                </CardDescription>
                            </CardHeader>
                            <CardFooter className="text-sm text-muted-foreground">
                                <div className="flex items-center">
                                    <Users className="mr-2 h-4 w-4" />
                                    {group._count.members} Members
                                </div>
                            </CardFooter>
                        </Card>
                    </Link>
                ))}

                {groups.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-muted/30 rounded-lg border border-dashed">
                        <Users className="mx-auto h-12 w-12 text-muted-foreground/50" />
                        <h3 className="mt-4 text-lg font-semibold">No groups yet</h3>
                        <p className="text-muted-foreground">
                            Create your first group to start collaborating.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
