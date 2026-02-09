import { createMeeting } from '@/app/meetings/actions'
import NeoButton from '@/components/neo/NeoButton'
import NeoCard from '@/components/neo/NeoCard'
import Link from 'next/link'
import styles from '../meetings.module.css'

export default function NewMeetingPage() {
    return (
        <div className={styles.createContainer}>
            <NeoCard>
                <div style={{ marginBottom: '1.5rem' }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>新規ミーティング作成</h1>
                    <p style={{ color: '#666' }}>AI駆動ミーティングの基本設定を行います。</p>
                </div>
                <form action={createMeeting}>
                    <div className={styles.formGroup}>
                        <label htmlFor="title" className={styles.label}>ミーティングタイトル</label>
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
                            <NeoButton variant="ghost">キャンセル</NeoButton>
                        </Link>
                        <NeoButton type="submit">作成</NeoButton>
                    </div>
                </form>
            </NeoCard>
        </div>
    )
}
