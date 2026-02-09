'use client'

import React from 'react'
import Link from 'next/link'
import { Calendar, Users, ChevronRight } from 'lucide-react'
import styles from './meeting-list-row.module.css'

interface MeetingListRowProps {
    meeting: {
        id: string
        title: string
        format: string
        createdAt: Date | string
        status?: string // 'scheduled' | 'live' | 'completed'
        participants?: { name: string, avatar?: string }[]
    }
}

export function MeetingListRow({ meeting }: MeetingListRowProps) {
    // Determine status style
    const isLive = meeting.status === 'live' || meeting.status === 'in_progress' // Assuming 'in_progress' maps to live
    const isCompleted = meeting.status === 'completed'

    // Format date
    const dateStr = new Date(meeting.createdAt).toLocaleDateString('ja-JP', {
        month: 'short',
        day: 'numeric',
    })

    return (
        <Link href={`/meetings/${meeting.id}`} className={styles.rowLink}>
            <div className={styles.row}>
                {/* Date Column */}
                <div className={styles.dateCol}>
                    <div className={styles.dateBox}>
                        <span className={styles.month}>{new Date(meeting.createdAt).toLocaleString('en-US', { month: 'short' }).toUpperCase()}</span>
                        <span className={styles.day}>{new Date(meeting.createdAt).getDate()}</span>
                    </div>
                </div>

                {/* Info Column */}
                <div className={styles.infoCol}>
                    <div className={styles.titleRow}>
                        <h3 className={styles.title}>{meeting.title}</h3>
                    </div>
                    <div className={styles.metaRow}>
                        <span className={styles.participants}>
                            Participants: {meeting.participants?.map(p => p.name).join(', ') || 'AI Models'}
                        </span>
                    </div>
                </div>

                {/* Status/Action Column */}
                <div className={styles.statusCol}>
                    {isLive ? (
                        <div className={styles.liveBadge}>
                            <div className={styles.liveDot}></div>
                            LIVE
                        </div>
                    ) : (
                        <div className={styles.doneBadge}>
                            DONE
                        </div>
                    )}
                </div>
            </div>
        </Link>
    )
}
