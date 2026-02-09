'use client'

import { useEffect, useState } from 'react'
import { getRecentMeetingTitles } from '@/actions/meeting-actions'
import styles from './MeetingTicker.module.css'
import { MessageSquare } from 'lucide-react'

export default function MeetingTicker() {
    const [titles, setTitles] = useState<string[]>([])
    const [visibleStartIndex, setVisibleStartIndex] = useState(0)
    const [isAnimating, setIsAnimating] = useState(false)

    useEffect(() => {
        getRecentMeetingTitles().then(setTitles)
    }, [])

    useEffect(() => {
        if (titles.length === 0) return

        const interval = setInterval(() => {
            setIsAnimating(true)

            // アニメーション完了後にデータを更新
            setTimeout(() => {
                setVisibleStartIndex((prev) => (prev + 3) % titles.length)
                setIsAnimating(false)
            }, 500) // アニメーション時間に合わせて調整

        }, 3000)

        return () => clearInterval(interval)
    }, [titles])

    if (titles.length === 0) {
        return null
    }

    // 表示する3つのアイテムを取得（配列をループさせる）
    const visibleItems = []
    for (let i = 0; i < 3; i++) {
        const index = (visibleStartIndex + i) % titles.length
        visibleItems.push({
            title: titles[index],
            originalIndex: index
        })
    }

    return (
        <section className={styles.tickerSection}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <MessageSquare size={32} color="var(--accent-cyan)" />
                    <h2 className={styles.sectionTitle}>
                        みんな、こんな会議をしています
                    </h2>
                </div>
                <p className={styles.sectionSubtitle}>
                    他のユーザーがどんなテーマで議論しているか覗いてみよう
                </p>
            </div>

            <div className={`${styles.tickerGrid} ${isAnimating ? styles.animating : ''}`}>
                {visibleItems.map((item, index) => (
                    <div
                        key={`${visibleStartIndex}-${index}`} // keyを変更して再レンダリングを強制
                        className={styles.tickerItem}
                        style={{
                            animationDelay: `${index * 0.1}s`
                        }}
                    >
                        <div className={styles.itemNumber}>#{item.originalIndex + 1}</div>
                        <div className={styles.itemTitle}>{item.title}</div>
                        <div className={styles.itemIcon}>💬</div>
                    </div>
                ))}
            </div>
        </section>
    )
}
