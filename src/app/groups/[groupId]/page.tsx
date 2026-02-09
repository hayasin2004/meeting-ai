import { getGroupDetails } from '@/actions/groups';
import { getMeetings } from '@/app/meetings/actions';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { GroupDetailView } from '@/components/group-detail-view';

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

    return <GroupDetailView group={group} meetings={meetings} user={user} />;
}
