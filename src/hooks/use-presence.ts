'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

interface PresenceState {
    [key: string]: any
}

export function usePresence(channelId: string, userInfo: { id: string; name?: string; color?: string }) {
    const [onlineUsers, setOnlineUsers] = useState<any[]>([])
    const supabase = createClient()

    useEffect(() => {
        const channel = supabase.channel(channelId)

        channel
            .on('presence', { event: 'sync' }, () => {
                const newState = channel.presenceState()
                const users = []
                for (const id in newState) {
                    const presence = newState[id] as any[]
                    // presence is an array of objects for that key (user)
                    // We just take the first one or map them
                    users.push(...presence)
                }
                setOnlineUsers(users)
            })
            .on('presence', { event: 'join' }, ({ key, newPresences }) => {
                console.log('join', key, newPresences)
            })
            .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
                console.log('leave', key, leftPresences)
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await channel.track({
                        user_id: userInfo.id,
                        online_at: new Date().toISOString(),
                        ...userInfo
                    })
                }
            })

        return () => {
            channel.unsubscribe()
        }
    }, [channelId, userInfo.id, supabase])

    return onlineUsers
}
