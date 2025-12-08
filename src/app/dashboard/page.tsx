import { getMeetings } from '@/app/meetings/actions'
import { getCurrentUserProfile, getAllUsers } from '@/app/actions/user-actions'
import { getRecentConversations } from '@/app/actions/chat-actions'
import { DashboardView } from '@/components/dashboard-view'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
    // Parallel data fetching
    const [meetings, currentProfile, users, recentConversations] = await Promise.all([
        getMeetings(),
        getCurrentUserProfile(),
        getAllUsers(),
        getRecentConversations()
    ])

    console.log('Dashboard Data Check:')
    console.log('- Current Profile:', currentProfile ? 'Found' : 'NULL')
    console.log('- Meetings:', meetings.length)

    if (!currentProfile) {
        console.error('Dashboard redirecting to login because currentProfile is null')
        // Handle edge case where profile creation failed or auth issue
        // Ideally should redirect to login or setup
        redirect('/login')
    }

    return (
        <DashboardView
            meetings={meetings}
            currentProfile={currentProfile}
            users={users}
            recentConversations={recentConversations}
        />
    )
}
