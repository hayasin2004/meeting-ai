import { getUserGroups, createGroup } from '@/actions/groups';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { Plus, Users } from 'lucide-react';
import Link from 'next/link';

export default async function GroupsPage() {
    const groups = await getUserGroups();

    return (
        <div className="container mx-auto py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Groups</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your teams and collaborative spaces.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Group
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <form action={createGroup}>
                            <DialogHeader>
                                <DialogTitle>Create a New Group</DialogTitle>
                                <DialogDescription>
                                    Create a group to collaborate with your team members.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Group Name</Label>
                                    <Input id="name" name="name" placeholder="e.g. Design Team" required />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        placeholder="Brief description of the group..."
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Create Group</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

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
