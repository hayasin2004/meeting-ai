import { Meeting } from '@/generated/client/client';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users } from 'lucide-react';
import Link from 'next/link';

interface GroupMeetingListProps {
    meetings: Meeting[];
}

export function GroupMeetingList({ meetings }: GroupMeetingListProps) {
    if (meetings.length === 0) {
        return (
            <div className="text-center py-12 bg-muted/30 rounded-lg border border-dashed">
                <Calendar className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">ミーティングがありません</h3>
                <p className="text-muted-foreground">
                    新しいミーティングを作成して、AIと議論を始めましょう。
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {meetings.map((meeting) => (
                <Link href={`/meetings/${meeting.id}`} key={meeting.id} className="block group">
                    <Card className="h-full transition-colors hover:border-primary/50">
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <CardTitle className="line-clamp-1">{meeting.title}</CardTitle>
                                <span className={`text-xs px-2 py-1 rounded-full border ${meeting.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                    meeting.status === 'in_progress' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                        'bg-muted text-muted-foreground border-muted-foreground/20'
                                    }`}>
                                    {meeting.status}
                                </span>
                            </div>
                            <CardDescription className="line-clamp-2 mt-2">
                                {meeting.description || '説明なし'}
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="text-xs text-muted-foreground flex gap-4">
                            <div className="flex items-center">
                                <Calendar className="mr-1 h-3 w-3" />
                                {new Date(meeting.createdAt).toLocaleDateString()}
                            </div>
                            <div className="flex items-center capitalize">
                                <Users className="mr-1 h-3 w-3" />
                                {meeting.format}
                            </div>
                        </CardFooter>
                    </Card>
                </Link>
            ))}
        </div>
    );
}
