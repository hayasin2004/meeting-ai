'use client'

import { usePresence } from '@/hooks/use-presence'

interface PresenceIndicatorProps {
    meetingId: string
    currentUser: {
        id: string
        name: string
        color?: string
    }
}

export function PresenceIndicator({ meetingId, currentUser }: PresenceIndicatorProps) {
    const onlineUsers = usePresence(`meeting-${meetingId}`, currentUser)

    // Deduplicate users by ID if needed, though presence state usually handles it per client connection.
    const uniqueUsers = Array.from(new Map(onlineUsers.map(user => [user.user_id, user])).values())

    return (
        <div style={{ display: 'flex', alignItems: 'center', padding: '0.25rem 0.5rem', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--ink)', borderRadius: '20px' }}>
            <div style={{ display: 'flex', marginRight: '0.5rem' }}>
                {uniqueUsers.map((user, index) => (
                    <div
                        key={user.online_at + user.user_id}
                        title={`${user.name} ${user.user_id === currentUser.id ? '(あなた)' : ''} - 視聴中`}
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: user.color ? `var(--${user.color})` : '#eee', // Fallback
                            border: '2px solid var(--ink)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            marginLeft: index > 0 ? '-10px' : '0',
                            position: 'relative',
                            zIndex: uniqueUsers.length - index,
                            cursor: 'help'
                        }}
                    >
                        {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                        <span style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: '8px',
                            height: '8px',
                            backgroundColor: '#22c55e', // Green
                            border: '1px solid var(--ink)',
                            borderRadius: '50%'
                        }}></span>
                    </div>
                ))}
            </div>

            {uniqueUsers.length === 0 && (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ width: '8px', height: '8px', backgroundColor: '#999', borderRadius: '50%' }}></span>
                </div>
            )}

            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#666' }}>
                {uniqueUsers.length}人が閲覧中
            </div>
        </div>
    )
}
