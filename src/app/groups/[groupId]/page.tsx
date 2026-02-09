import { getGroupDetails } from '@/actions/groups';
import { getMeetings } from '@/app/meetings/actions';
import { GroupChat } from '@/components/group-chat';
import { DevTools } from '@/components/debug-user-tools';
import { InviteMemberDialog } from '@/components/invite-member-dialog';
import { CreateMeetingDialog } from '@/components/create-meeting-dialog';
import { GroupMeetingList } from '@/components/group-meeting-list';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from '@/lib/supabase/server';
import { Mail, Settings, Users } from 'lucide-react';
import { notFound } from 'next/navigation';

export default async function GroupDetailPage(props: { params: Promise<{ groupId: string }> }) {
    const params = await props.params;
    const [group, meetings] = await Promise.all([
        getGroupDetails(params.groupId),
        getMeetings(params.groupId)
    ]);
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!group || !user) {
        notFound();
    }

    return (
        <div className="container mx-auto py-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-bold">{group.name}</h1>
                    <p className="text-muted-foreground mt-2">
                        {group.description || '説明なし'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                        <Settings className="mr-2 h-4 w-4" />
                        設定
                    </Button>
                    <InviteMemberDialog groupId={group.id} />
                </div>
            </div>

            <Tabs defaultValue="members" className="w-full">
                <TabsList>
                    <TabsTrigger value="members">メンバー</TabsTrigger>
                    <TabsTrigger value="chat">チャット</TabsTrigger>
                    <TabsTrigger value="meetings">ミーティング</TabsTrigger>
                </TabsList>

                <TabsContent value="members" className="mt-6">
                    <div className="grid gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    アクティブメンバー ({group.members.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {group.members.map((member) => (
                                        <div key={member.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                                    {member.profile?.name?.[0] || '?'}
                                                </div>
                                                <div>
                                                    <p className="font-medium">{member.profile?.name || '不明なユーザー'}</p>
                                                    <p className="text-sm text-muted-foreground">{member.profile?.email || 'メールアドレスなし'}</p>
                                                </div>
                                            </div>
                                            <div className="text-sm capitalize px-2 py-1 bg-muted rounded">
                                                {member.role === 'ADMIN' ? '管理者' :
                                                    member.role === 'MEMBER' ? 'メンバー' :
                                                        member.role}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {group.invitations.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-muted-foreground">
                                        <Mail className="h-5 w-5" />
                                        保留中の招待 ({group.invitations.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {group.invitations.map((invitation) => (
                                            <div key={invitation.id} className="flex items-center justify-between p-2 text-sm text-muted-foreground">
                                                <span>{invitation.email}</span>
                                                <span>
                                                    {invitation.status === 'PENDING' ? '保留中' :
                                                        invitation.status === 'ACCEPTED' ? '承認済み' :
                                                            invitation.status === 'REJECTED' ? '拒否済み' :
                                                                invitation.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="chat">
                    <GroupChat groupId={group.id} currentUserId={user.id} />
                </TabsContent>

                <TabsContent value="meetings" className="mt-6">
                    <div className="flex justify-end mb-4">
                        <CreateMeetingDialog groupId={group.id} />
                    </div>
                    <GroupMeetingList meetings={meetings} />
                </TabsContent>
            </Tabs>


            <DevTools groupId={group.id} currentUserId={user.id} currentUserEmail={user.email!} />
        </div>
    );
}
