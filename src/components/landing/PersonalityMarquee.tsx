'use client'

import styles from './PersonalityMarquee.module.css'

const AI_PERSONALITIES = [
    { name: '楽観的な営業', description: '大丈夫、売れますよ...' },
    { name: '厳格な法務担当', description: 'それは規約違反です...' },
    { name: 'クリエイティブなデザイナー', description: 'もっと尖らせよう...' },
    { name: '慎重な経理', description: 'コスト削減が必要です...' },
    { name: '情熱的なマーケター', description: 'バズらせましょう！...' },
    { name: '冷静な分析家', description: '数字が語っています...' },
    { name: '革新的なエンジニア', description: '技術で解決しよう...' },
    { name: '親しみやすいカスタマーサポート', description: 'ご安心くださいね...' },
    { name: '戦略的なコンサルタント', description: '勝てる立地を探す...' },
    { name: '柔軟なプロジェクトマネージャー', description: 'リスケしましょう...' },
]

export default function PersonalityMarquee() {
    return (
        <section className={styles.marqueeSection}>
            <div className={styles.container}>
                <h2 className={styles.sectionTitle}>
                    <span className={styles.titleAccent}>あなたの理想のチームメンバー</span>を選べる
                </h2>
                <p className={styles.sectionSubtitle}>
                    AIの性格を自由にカスタマイズ。必要な視点を持つメンバーを集めて、多角的な議論を。
                </p>
            </div>

            <div className={styles.marqueeWrapper}>
                <div className={styles.marqueeTrack}>
                    {/* 2セット表示して無限ループを実現 */}
                    {[...AI_PERSONALITIES, ...AI_PERSONALITIES].map((personality, index) => (
                        <div key={index} className={styles.personalityCard}>
                            <div className={styles.cardIcon}>🤖</div>
                            <div className={styles.cardText}>{personality.name}</div>
                            <div className={styles.tooltip}>{personality.description}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
