'use client'

import { usePresence } from '@/hooks/use-presence'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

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
    // If a user has multiple tabs, they might show up multiple times. 
    // We can group by user_id to show "2 tabs" or just show unique avatars.

    // Simple unique filter
    const uniqueUsers = Array.from(new Map(onlineUsers.map(user => [user.user_id, user])).values())

    return (
        <div className="flex items-center -space-x-2 overflow-hidden py-1 px-2 bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-full border border-gray-100 dark:border-gray-800">
            <TooltipProvider delayDuration={100}>
                {uniqueUsers.map((user) => (
                    <Tooltip key={user.online_at + user.user_id}>
                        <TooltipTrigger asChild>
                            <div className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border-2 border-white dark:border-gray-900 ring-1 ring-gray-100 dark:ring-gray-800 transition-transform hover:scale-110 hover:z-10 bg-gradient-to-br ${user.color || 'from-gray-100 to-gray-200'} cursor-help`}>
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                    {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                                </span>
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full"></span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{user.name} {user.user_id === currentUser.id && '(あなた)'}</p>
                            <p className="text-xs text-gray-400">視聴中</p>
                        </TooltipContent>
                    </Tooltip>
                ))}
            </TooltipProvider>

            {uniqueUsers.length === 0 && (
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-white dark:border-gray-900">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></span>
                </div>
            )}

            <div className="ml-4 text-xs text-gray-500 dark:text-gray-400 font-medium">
                {uniqueUsers.length}人が閲覧中
            </div>
        </div>
    )
}
