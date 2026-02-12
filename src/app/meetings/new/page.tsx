import { createMeeting } from '@/app/meetings/actions'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import Link from 'next/link'
import { BackgroundDecorations } from '@/components/neo/BackgroundDecorations'
import { NeoTape } from '@/components/neo/NeoTape'
import { MarkerHighlight } from '@/components/neo/MarkerHighlight'
import styles from '../meetings.module.css'

export default function NewMeetingPage() {
    return (
        <div className={styles.createContainer}>
            {/* Background Decorations */}
            <BackgroundDecorations />

            <div style={{ position: 'relative', zIndex: 1 }}>
                <NeoCard style={{ position: 'relative' }}>
                    <NeoTape position="top-right" color="var(--accent-lime)" />

                    <div style={{ marginBottom: '2rem' }}>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                            <MarkerHighlight color="var(--accent-yellow)">
                                新規ミーティング作成
                            </MarkerHighlight>
                        </h1>
                        <p style={{ color: '#666' }}>AI駆動ミーティングの基本設定を行います。</p>
                    </div>
                    <form action={createMeeting}>
                        <div className={styles.formGroup}>
                            <label htmlFor="title" className={styles.label}>
                                ミーティングタイトル
                            </label>
                            <input id="title" name="title" placeholder="例: 第4四半期マーケティング戦略" required className={styles.input} />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="description" className={styles.label}>説明</label>
                            <textarea id="description" name="description" placeholder="このミーティングの目的を簡単に記述してください..." className={styles.textarea} />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="format" className={styles.label}>ミーティング形式</label>
                            <select name="format" required defaultValue="brainstorming" className={styles.select}>
                                <option value="brainstorming">ブレインストーミング</option>
                                <option value="debate">ディベート</option>
                                <option value="interview">インタビュー</option>
                                <option value="feedback">フィードバックセッション</option>
                            </select>
                        </div>

                        <div className={styles.formFooter}>
                            <Link href="/dashboard">
                                <span style={{ marginRight: '1rem', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.875rem' }}>キャンセル</span>
                            </Link>
                            <NeoButton type="submit" size="lg">作成する</NeoButton>
                        </div>
                    </form>
                </NeoCard>
            </div>
        </div>
    )
}
