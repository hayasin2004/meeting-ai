import { Meeting } from '@/generated/client/client';
import { MeetingListRow } from '@/components/meeting-list-row';
import { Calendar } from 'lucide-react';
import styles from './dashboard.module.css'; // Reusing dashboard styles for consistency

interface GroupMeetingListProps {
    meetings: Meeting[];
}

export function GroupMeetingList({ meetings }: GroupMeetingListProps) {
    if (meetings.length === 0) {
        return (
            <div className={styles.emptyState}>
                <Calendar style={{ margin: '0 auto', width: '48px', height: '48px', opacity: 0.5, marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>ミーティングがありません</h3>
                <p>
                    新しいミーティングを作成して、AIと議論を始めましょう。
                </p>
            </div>
        );
    }

    // Cast meeting objects to match MeetingListRow expectations (mostly dates/types)
    return (
        <div className={styles.meetingList}>
            {meetings.map((meeting) => (
                <MeetingListRow
                    key={meeting.id}
                    meeting={{
                        ...meeting,
                        participants: (meeting as any).participants // Ensure participants are passed if available
                    }}
                />
            ))}
        </div>
    );
}
