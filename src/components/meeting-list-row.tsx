'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Calendar, Users, ChevronRight, ChevronDown, Clock } from 'lucide-react'
import styles from './meeting-list-row.module.css'

interface DiscussionResult {
    id: string
    content: string
    createdAt: Date | string
}

interface MeetingListRowProps {
    meeting: {
        id: string
        title: string
        format: string
        createdAt: Date | string
        status?: string // 'scheduled' | 'live' | 'completed'
        participants?: { name: string, avatar?: string }[]
        results?: DiscussionResult[]
    }
}

export function MeetingListRow({ meeting }: MeetingListRowProps) {
    const [isExpanded, setIsExpanded] = useState(false)

    // Determine status style
    const isLive = meeting.status === 'live' || meeting.status === 'in_progress'
    const hasResults = meeting.results && meeting.results.length > 0

    // Format date
    const formatDate = (date: Date | string) => {
        const d = new Date(date)
        return d.toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }


    return (
        <div className={styles.rowContainer}>
            <div className={styles.row} onClick={() => hasResults && setIsExpanded(!isExpanded)}>
                {/* Date Column */}
                <div className={styles.dateCol}>
                    <div className={styles.dateBox}>
                        <span className={styles.month}>{new Date(meeting.createdAt).getMonth() + 1}月</span>
                        <span className={styles.day}>{new Date(meeting.createdAt).getDate()}</span>
                    </div>
                </div>

                {/* Info Column */}
                <div className={styles.infoCol}>
                    <div className={styles.titleRow}>
                        <h3 className={styles.title}>{meeting.title}</h3>
                        {hasResults && (
                            <span className={styles.historyCount}>
                                履歴: {meeting.results!.length}件
                            </span>
                        )}
                    </div>
                    <div className={styles.metaRow}>
                        <span className={styles.participants}>
                            参加者: {meeting.participants?.map(p => p.name).join(', ') || 'AIモデル'}
                        </span>
                    </div>
                </div>

                {/* Status/Action Column */}
                <div className={styles.statusCol}>
                    {isLive ? (
                        <div className={styles.liveBadge}>
                            <div className={styles.liveDot}></div>
                            開催中
                        </div>
                    ) : (
                        <div className={styles.doneBadge}>
                            完了
                        </div>
                    )}
                    {hasResults && (
                        <div className={styles.expandIcon}>
                            {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                        </div>
                    )}
                </div>
            </div>

            {/* History List (Expanded) */}
            {isExpanded && hasResults && (
                <div className={styles.historyList}>
                    {meeting.results!.map((result, index) => (
                        <Link
                            key={result.id}
                            href={`/meetings/${meeting.id}`}
                            className={styles.historyItem}
                        >
                            <div className={styles.historyHeader}>
                                <div className={styles.historyIndex}>
                                    #{meeting.results!.length - index}
                                </div>
                                <div className={styles.historyDate}>
                                    <Clock size={14} />
                                    {formatDate(result.createdAt)}
                                </div>
                            </div>
                            <div className={styles.historyPreview}>
                                {meeting.title}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
